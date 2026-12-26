import { execFileSync, spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  RUN_MODE_ORIGINS,
  assertNoOwnedProcesses,
  assertOutsideRepository,
  assertTargetIdentity,
  awaitProcessExit,
  buildDevExitReport,
  buildNativeExitReport,
  expectedOriginForMode,
  isTcpPortOpen,
  normalizePort,
  resolveRunOutputPaths,
  selectDebugPort,
  selectOwnedAppWindow,
  waitForDebugTarget,
  waitForOwnedCheapAppPid,
  writeJsonReport,
} from "./native-smoke-lib.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const windowHelper = path.join(repoRoot, "tests", "native-window.ps1");
const vitePort = 1420;
const applicationIdentifier = "dev.cheapapp.desktop";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function parseArgs(argv) {
  const options = {
    mode: "built",
    port: null,
    outDir: path.join(os.tmpdir(), "cheapapp-native-smoke"),
    exe: null,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--mode") {
      options.mode = argv[index + 1] ?? "built";
      index += 1;
    } else if (arg === "--port") {
      options.port = normalizePort(argv[index + 1] ?? "");
      index += 1;
    } else if (arg === "--out") {
      options.outDir = path.resolve(repoRoot, argv[index + 1] ?? "");
      index += 1;
    } else if (arg === "--exe") {
      options.exe = path.resolve(repoRoot, argv[index + 1] ?? "");
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (!Object.prototype.hasOwnProperty.call(RUN_MODE_ORIGINS, options.mode)) {
    throw new Error(`Unsupported mode: ${options.mode}`);
  }
  return options;
}

function requireWindows(label) {
  if (process.platform !== "win32") {
    throw new Error(
      `${label} automated native smoke is only implemented for Windows WebView2; follow tests/native/README.md on this host.`,
    );
  }
}

function invokeWindowHelper(processId, action, options = {}) {
  const args = [
    "-NoProfile",
    "-NonInteractive",
    "-ExecutionPolicy",
    "Bypass",
    "-File",
    windowHelper,
    "-ProcessId",
    String(processId),
    "-Action",
    action,
  ];
  if (options.width !== undefined) {
    args.push("-Width", String(options.width));
  }
  if (options.height !== undefined) {
    args.push("-Height", String(options.height));
  }
  if (options.expectedHandle !== undefined) {
    args.push("-ExpectedHandle", String(options.expectedHandle));
  }
  const output = execFileSync("powershell.exe", args, {
    encoding: "utf8",
    timeout: 30000,
    windowsHide: true,
  }).trim();
  return JSON.parse(output);
}

function createWindowSelectionError(selection) {
  const error = new Error(
    `Window selection failed (${selection.code}): ${selection.message}`,
  );
  error.windowSelectionCode = selection.code;
  error.windowSelection = selection;
  return error;
}

function selectCurrentWindow(processId, expectedHandle) {
  const raw = invokeWindowHelper(processId, "info");
  const selection = selectOwnedAppWindow(raw.windows, processId, expectedHandle);
  if (!selection.ok) {
    throw createWindowSelectionError(selection);
  }
  return {
    ...selection.window,
    helperWindowCount: selection.helpers.length,
    windowDiagnostics: selection.diagnostics,
  };
}

function runWindowAction(processId, action, expectedHandle, width, height) {
  const before = selectCurrentWindow(processId, expectedHandle);
  const result = invokeWindowHelper(processId, action, {
    width,
    height,
    expectedHandle: before.handle,
  });
  if (action === "close") {
    if (result.closeRequested !== true || result.handle !== before.handle) {
      throw new Error(
        `Close request did not confirm the expected CheapApp window handle ${before.handle}.`,
      );
    }
    return { ...before, closeRequested: true };
  }
  return selectCurrentWindow(processId, before.handle);
}

function listOwnedCheapAppPids(rootPid) {
  if (!Number.isInteger(rootPid) || rootPid <= 0) {
    throw new Error(`Invalid owned process root id: ${String(rootPid)}`);
  }
  const script = `
$root = ${rootPid}
$procs = @(Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId, Name)
$seen = New-Object 'System.Collections.Generic.HashSet[int]'
$queue = New-Object 'System.Collections.Generic.Queue[int]'
[void]$seen.Add($root)
$queue.Enqueue($root)
while ($queue.Count -gt 0) {
  $parent = $queue.Dequeue()
  foreach ($proc in $procs) {
    if ([int]$proc.ParentProcessId -eq $parent) {
      $id = [int]$proc.ProcessId
      if ($seen.Add($id)) {
        $queue.Enqueue($id)
      }
    }
  }
}
@($procs | Where-Object { $seen.Contains([int]$_.ProcessId) -and $_.Name -ieq 'cheapapp.exe' } | ForEach-Object { [int]$_.ProcessId }) -join ','
`;
  const output = execFileSync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-Command", script],
    { encoding: "utf8", timeout: 30000, windowsHide: true },
  ).trim();
  if (output === "") {
    return [];
  }
  return output
    .split(",")
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isInteger(value));
}

async function waitForNoOwnedCheapAppPids(rootPid, timeoutMs, label) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const last = listOwnedCheapAppPids(rootPid);
    if (last.length === 0) {
      return;
    }
    if (Date.now() >= deadline) {
      assertNoOwnedProcesses(last, label);
      return;
    }
    await sleep(250);
  }
}

async function waitForPortClosed(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    if (!(await isTcpPortOpen(port))) {
      return;
    }
    if (Date.now() >= deadline) {
      break;
    }
    await sleep(300);
  }
  throw new Error(`Port ${port} is still accepting connections after cleanup`);
}

function listTreeEntries(root) {
  if (!existsSync(root)) {
    return [];
  }
  const entries = [];
  const walk = (directory) => {
    const children = readdirSync(directory, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entry of children) {
      const fullPath = path.join(directory, entry.name);
      const relativePath = path.relative(root, fullPath);
      if (entry.isDirectory()) {
        entries.push(`d:${relativePath}`);
        walk(fullPath);
      } else if (entry.isFile()) {
        entries.push(`f:${relativePath}`);
      } else {
        entries.push(`o:${relativePath}`);
      }
    }
  };
  walk(root);
  return entries;
}

function snapshotAppState(dirs) {
  return {
    appData: listTreeEntries(dirs.appData),
    localAppData: listTreeEntries(dirs.localAppData),
    config: listTreeEntries(dirs.config),
    data: listTreeEntries(dirs.data),
    cache: listTreeEntries(dirs.cache),
  };
}

function assertAppStateUnchanged(before, after, stage) {
  const differences = [];
  for (const key of Object.keys(before)) {
    const previous = JSON.stringify(before[key]);
    const current = JSON.stringify(after[key]);
    if (previous !== current) {
      differences.push(`${key} changed`);
    }
  }
  if (differences.length > 0) {
    throw new Error(
      `${stage}: isolated CheapApp application state changed unexpectedly: ${differences.join(", ")}`,
    );
  }
}

function realAppDataPresence() {
  const probes = [];
  for (const [label, variable] of [
    ["roamingAppData", "APPDATA"],
    ["localAppData", "LOCALAPPDATA"],
  ]) {
    const base = process.env[variable];
    if (typeof base === "string" && base.trim() !== "") {
      probes.push({
        label,
        exists: existsSync(path.join(base, applicationIdentifier)),
      });
    }
  }
  return probes;
}

function assertNoNewRealAppData(probes, before) {
  for (const probe of probes) {
    const previous = before.find((item) => item.label === probe.label);
    if (previous !== undefined && !previous.exists && probe.exists) {
      throw new Error(
        `CheapApp created real ${probe.label} application data during an isolated smoke run.`,
      );
    }
  }
}

function createIsolatedEnvironment() {
  const root = mkdtempSync(path.join(os.tmpdir(), "cheapapp-native-smoke-"));
  const dirs = {
    appData: path.join(root, "appdata"),
    localAppData: path.join(root, "localappdata"),
    config: path.join(root, "config"),
    data: path.join(root, "data"),
    cache: path.join(root, "cache"),
    webview2: path.join(root, "webview2"),
    temp: path.join(root, "tmp"),
    npmCache: path.join(root, "tooling", "npm-cache"),
  };
  for (const directory of Object.values(dirs)) {
    mkdirSync(directory, { recursive: true });
  }
  return {
    root,
    dirs,
    env: {
      ...process.env,
      APPDATA: dirs.appData,
      LOCALAPPDATA: dirs.localAppData,
      XDG_CONFIG_HOME: dirs.config,
      XDG_DATA_HOME: dirs.data,
      XDG_CACHE_HOME: dirs.cache,
      WEBVIEW2_USER_DATA_FOLDER: dirs.webview2,
      TEMP: dirs.temp,
      TMP: dirs.temp,
      npm_config_cache: dirs.npmCache,
    },
  };
}

function removeIsolatedEnvironment(root) {
  try {
    rmSync(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 200,
    });
  } catch (error) {
    process.stderr.write(
      `Warning: could not remove isolated smoke directory: ${
        error instanceof Error ? error.message : String(error)
      }\n`,
    );
  }
}

function connectCdp(webSocketUrl) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(webSocketUrl);
    const pending = new Map();
    const handlers = new Map();
    let nextId = 1;

    const failPending = (error) => {
      for (const entry of pending.values()) {
        entry.reject(error);
      }
      pending.clear();
    };

    socket.addEventListener("error", () => {
      failPending(new Error("CDP WebSocket error"));
      reject(new Error(`Could not connect to WebView2 CDP at ${webSocketUrl}`));
    });

    socket.addEventListener("close", () => {
      failPending(new Error("CDP WebSocket closed"));
    });

    socket.addEventListener("message", (event) => {
      let message;
      try {
        message = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (message.id !== undefined) {
        const entry = pending.get(message.id);
        if (entry === undefined) {
          return;
        }
        pending.delete(message.id);
        if (message.error !== undefined) {
          entry.reject(
            new Error(`CDP ${entry.method} failed: ${JSON.stringify(message.error)}`),
          );
        } else {
          entry.resolve(message.result ?? {});
        }
        return;
      }
      if (typeof message.method === "string") {
        for (const handler of handlers.get(message.method) ?? []) {
          handler(message.params ?? {});
        }
      }
    });

    socket.addEventListener("open", () => {
      resolve({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const id = nextId;
            nextId += 1;
            pending.set(id, { resolve: res, reject: rej, method });
            socket.send(JSON.stringify({ id, method, params }));
          });
        },
        on(method, handler) {
          const list = handlers.get(method) ?? [];
          list.push(handler);
          handlers.set(method, list);
        },
        close() {
          socket.close();
        },
      });
    });
  });
}

async function waitForSingleWindow(processId, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError;
  for (;;) {
    try {
      return selectCurrentWindow(processId);
    } catch (error) {
      const code =
        error !== null && typeof error === "object"
          ? error.windowSelectionCode
          : undefined;
      if (
        code === "AMBIGUOUS_APP_WINDOW" ||
        code === "UNKNOWN_VISIBLE_WINDOW" ||
        code === "AMBIGUOUS_RUNTIME_HELPER" ||
        code === "INVALID_PROCESS_ID" ||
        code === "INVALID_EXPECTED_HANDLE" ||
        code === "INVALID_WINDOW_LIST" ||
        code === "INVALID_WINDOW_RECORD"
      ) {
        throw error;
      }
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (Date.now() >= deadline) {
      break;
    }
    await sleep(400);
  }
  throw new Error(
    `Timed out waiting for one CheapApp window of process ${processId}: ${lastError}`,
  );
}

const shellProbeExpression = `(() => {
  const main = document.querySelector("main");
  const root = document.getElementById("root");
  const bodyStyle = getComputedStyle(document.body);
  const htmlStyle = getComputedStyle(document.documentElement);
  const mainStyle = main ? getComputedStyle(main) : null;
  const rect = main ? main.getBoundingClientRect() : null;
  const resources = performance.getEntriesByType("resource").map((entry) => {
    try { return new URL(entry.name, location.href).origin; } catch { return "invalid"; }
  });
  return {
    readyState: document.readyState,
    title: document.title,
    href: location.href,
    origin: location.origin,
    rootChildren: root ? root.children.length : -1,
    mainCount: document.querySelectorAll("main").length,
    mainTestId: main ? main.getAttribute("data-testid") : null,
    mainClassName: main ? main.className : null,
    mainChildNodeCount: main ? main.childNodes.length : -1,
    mainText: main ? main.textContent : null,
    bodyText: document.body.innerText,
    interactiveCount: document.querySelectorAll("button, a, input, select, textarea, img, svg, video, audio, canvas").length,
    viewport: { width: window.innerWidth, height: window.innerHeight, dpr: window.devicePixelRatio },
    rect: rect ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : null,
    backgrounds: {
      html: htmlStyle.backgroundColor,
      body: bodyStyle.backgroundColor,
      main: mainStyle ? mainStyle.backgroundColor : null
    },
    overflow: {
      html: htmlStyle.overflow,
      body: bodyStyle.overflow,
      main: mainStyle ? mainStyle.overflow : null
    },
    scroll: {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
      bodyScrollWidth: document.body.scrollWidth,
      bodyScrollHeight: document.body.scrollHeight
    },
    resourceOrigins: [...new Set(resources)]
  };
})()`;

function assert(condition, message, failures) {
  if (!condition) {
    failures.push(message);
  }
}

function validateShell(probe, expectedOrigin, stage) {
  const failures = [];
  assert(probe.readyState === "complete", `${stage}: document is not complete`, failures);
  assert(probe.title === "CheapApp", `${stage}: title is ${probe.title}`, failures);
  assert(probe.origin === expectedOrigin, `${stage}: unexpected origin ${probe.origin}`, failures);
  assert(probe.rootChildren === 1, `${stage}: #root has ${probe.rootChildren} children`, failures);
  assert(probe.mainCount === 1, `${stage}: expected one <main>, found ${probe.mainCount}`, failures);
  assert(
    probe.mainTestId === "cheapapp-blank-root",
    `${stage}: test id is ${probe.mainTestId}`,
    failures,
  );
  assert(
    probe.mainChildNodeCount === 0,
    `${stage}: <main> has ${probe.mainChildNodeCount} child nodes`,
    failures,
  );
  assert(
    (probe.mainText ?? "") === "",
    `${stage}: <main> has visible text ${JSON.stringify(probe.mainText)}`,
    failures,
  );
  assert(
    probe.bodyText.trim() === "",
    `${stage}: body has visible text ${JSON.stringify(probe.bodyText)}`,
    failures,
  );
  assert(
    probe.interactiveCount === 0,
    `${stage}: found ${probe.interactiveCount} interactive or media elements`,
    failures,
  );
  assert(
    probe.backgrounds.body === "rgb(236, 236, 236)" &&
      probe.backgrounds.main === "rgb(236, 236, 236)",
    `${stage}: unexpected neutral background ${JSON.stringify(probe.backgrounds)}`,
    failures,
  );
  assert(
    probe.rect !== null &&
      Math.abs(probe.rect.left) <= 1 &&
      Math.abs(probe.rect.top) <= 1 &&
      Math.abs(probe.rect.width - probe.viewport.width) <= 1 &&
      Math.abs(probe.rect.height - probe.viewport.height) <= 1,
    `${stage}: <main> does not fill viewport: ${JSON.stringify({ rect: probe.rect, viewport: probe.viewport })}`,
    failures,
  );
  assert(
    probe.overflow.html === "hidden" &&
      probe.overflow.body === "hidden" &&
      probe.overflow.main === "hidden",
    `${stage}: overflow is not hidden: ${JSON.stringify(probe.overflow)}`,
    failures,
  );
  assert(
    probe.scroll.scrollWidth <= probe.scroll.clientWidth &&
      probe.scroll.scrollHeight <= probe.scroll.clientHeight &&
      probe.scroll.bodyScrollWidth <= probe.scroll.clientWidth &&
      probe.scroll.bodyScrollHeight <= probe.scroll.clientHeight,
    `${stage}: document scrolls: ${JSON.stringify(probe.scroll)}`,
    failures,
  );
  const allowedOrigins = [expectedOrigin, "http://ipc.localhost"];
  const unexpectedOrigins = probe.resourceOrigins.filter(
    (origin) => !allowedOrigins.includes(origin),
  );
  assert(
    unexpectedOrigins.length === 0,
    `${stage}: unexpected remote resources ${unexpectedOrigins.join(", ")}`,
    failures,
  );
  if (failures.length > 0) {
    throw new Error(`Native shell assertions failed:\n- ${failures.join("\n- ")}`);
  }
}

async function captureScreenshot(cdp, options, name, stage) {
  await assertTargetIdentity({
    port: options.port,
    expectedOrigin: options.expectedOrigin,
    targetId: options.targetId,
    stage: `${options.mode} ${stage}`,
  });
  const result = await cdp.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
  });
  const filePath = path.join(options.runDir, name);
  writeFileSync(filePath, Buffer.from(result.data, "base64"));
  return path.basename(filePath);
}

async function probeShell(cdp) {
  const result = await cdp.send("Runtime.evaluate", {
    expression: shellProbeExpression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails !== undefined) {
    throw new Error(`DOM probe failed: ${JSON.stringify(result.exceptionDetails)}`);
  }
  return result.result.value;
}

async function inspectWindow(cdp, options) {
  const consoleErrors = [];
  const consoleWarnings = [];
  cdp.on("Runtime.exceptionThrown", (params) => {
    consoleErrors.push(
      `exception: ${params.exceptionDetails?.text ?? "unknown"} ${params.exceptionDetails?.exception?.description ?? ""}`,
    );
  });
  cdp.on("Runtime.consoleAPICalled", (params) => {
    const text = (params.args ?? [])
      .map((arg) => arg.value ?? arg.description ?? arg.type ?? "")
      .join(" ");
    if (params.type === "error" || params.type === "assert") {
      consoleErrors.push(`console.${params.type}: ${text}`);
    } else if (params.type === "warning") {
      consoleWarnings.push(`console.warning: ${text}`);
    }
  });
  cdp.on("Log.entryAdded", (params) => {
    const entry = params.entry ?? {};
    if (entry.level === "error") {
      const location =
        typeof entry.url === "string" && entry.url !== "" ? ` (${entry.url})` : "";
      consoleErrors.push(
        `log.${entry.source ?? "unknown"}: ${entry.text ?? ""}${location}`,
      );
    }
  });

  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");

  await assertTargetIdentity({
    port: options.port,
    expectedOrigin: options.expectedOrigin,
    targetId: options.targetId,
    stage: `${options.mode} before reload`,
  });

  let loaded = false;
  cdp.on("Page.loadEventFired", () => {
    loaded = true;
  });
  await cdp.send("Page.reload", { ignoreCache: true });
  const deadline = Date.now() + 20000;
  while (!loaded && Date.now() < deadline) {
    await sleep(100);
  }
  if (!loaded) {
    throw new Error("Timed out waiting for document load event after reload");
  }
  await sleep(800);

  const initialProbe = await probeShell(cdp);
  validateShell(initialProbe, options.expectedOrigin, `${options.mode} initial`);
  const initialScreenshot = await captureScreenshot(
    cdp,
    options,
    `${options.mode}-shell.png`,
    "before initial capture",
  );

  const resized = runWindowAction(
    options.processId,
    "resize",
    options.windowHandle,
    900,
    650,
  );
  await sleep(700);
  const resizedProbe = await probeShell(cdp);
  validateShell(resizedProbe, options.expectedOrigin, `${options.mode} resized`);
  if (
    resizedProbe.viewport.width === initialProbe.viewport.width &&
    resizedProbe.viewport.height === initialProbe.viewport.height
  ) {
    throw new Error(`${options.mode}: viewport did not change after OS resize`);
  }
  const resizedScreenshot = await captureScreenshot(
    cdp,
    options,
    `${options.mode}-shell-resized.png`,
    "before resized capture",
  );

  const minimized = runWindowAction(
    options.processId,
    "minimize",
    options.windowHandle,
  );
  await sleep(500);
  if (minimized.showCommand !== 2) {
    throw new Error(
      `${options.mode}: window did not minimize (showCommand=${minimized.showCommand})`,
    );
  }
  const restored = runWindowAction(
    options.processId,
    "restore",
    options.windowHandle,
  );
  await sleep(600);
  if (restored.visible !== true || restored.showCommand === 2) {
    throw new Error(
      `${options.mode}: window did not restore (visible=${restored.visible}, showCommand=${restored.showCommand})`,
    );
  }
  const afterRestoreProbe = await probeShell(cdp);
  validateShell(afterRestoreProbe, options.expectedOrigin, `${options.mode} restored`);

  if (consoleErrors.length > 0) {
    throw new Error(
      `Console errors detected during ${options.mode} shell run:\n- ${consoleErrors.join("\n- ")}`,
    );
  }

  return {
    initialProbe,
    resizedProbe,
    afterRestoreProbe,
    window: { resized, minimized, restored },
    consoleErrors,
    consoleWarnings,
    screenshots: [initialScreenshot, resizedScreenshot],
  };
}

function startProcess(command, args, options, isolatedEnv) {
  const child = spawn(command, args, {
    cwd: repoRoot,
    env: {
      ...isolatedEnv,
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${options.port} --remote-debugging-address=127.0.0.1`,
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => {
    stdout += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });
  let spawnError = null;
  child.on("error", (error) => {
    spawnError = error;
  });
  const exit = new Promise((resolve) => {
    child.once("exit", (code, signal) => {
      resolve({
        code,
        signal,
        ...(spawnError === null ? {} : { error: spawnError.message }),
      });
    });
    child.once("error", () => {
      resolve({ code: null, signal: null, error: spawnError?.message ?? "spawn failed" });
    });
  });
  return { child, exit, getLogs: () => ({ stdout, stderr }) };
}

function killOwnedProcessTree(rootPid) {
  let remaining;
  try {
    remaining = listOwnedCheapAppPids(rootPid);
  } catch {
    remaining = [];
  }
  for (const processId of remaining) {
    try {
      execFileSync("taskkill", ["/PID", String(processId), "/T", "/F"], {
        stdio: "ignore",
        timeout: 15000,
        windowsHide: true,
      });
    } catch {
      // Best-effort cleanup for an owned process that may have exited.
    }
  }
}

function cleanupStartedProcess(started, mode) {
  if (started === null) {
    return;
  }
  if (started.child.pid !== undefined) {
    killOwnedProcessTree(started.child.pid);
  }
  if (started.child.exitCode === null) {
    if (mode === "dev" && started.child.pid !== undefined) {
      try {
        execFileSync(
          "taskkill",
          ["/PID", String(started.child.pid), "/T", "/F"],
          { stdio: "ignore", timeout: 15000, windowsHide: true },
        );
      } catch {
        started.child.kill();
      }
    } else {
      started.child.kill();
    }
  }
}

function assertIsolatedRunSafe(beforeState, isolated, realBefore) {
  const afterState = snapshotAppState(isolated.dirs);
  assertAppStateUnchanged(beforeState, afterState, "native smoke");
  const realAfter = realAppDataPresence();
  assertNoNewRealAppData(realAfter, realBefore);
  return { appStateUnchanged: true, realAppDataUnchanged: true };
}

async function runBuilt(options, paths) {
  const exePath =
    options.exe ??
    path.join(
      repoRoot,
      "src-tauri",
      "target",
      "release",
      process.platform === "win32" ? "cheapapp.exe" : "cheapapp",
    );
  if (!existsSync(exePath)) {
    throw new Error(`Built binary not found: ${exePath}`);
  }
  if (await isTcpPortOpen(vitePort)) {
    throw new Error(
      `Vite development server is still listening on port ${vitePort}; stop it before the built-binary smoke check.`,
    );
  }

  const expectedOrigin = expectedOriginForMode("built");
  const isolated = createIsolatedEnvironment();
  const beforeState = snapshotAppState(isolated.dirs);
  const realBefore = realAppDataPresence();
  let started = null;
  let cdp = null;
  try {
    started = startProcess(exePath, [], options, isolated.env);
    const rootPid = started.child.pid;
    if (!Number.isInteger(rootPid) || rootPid <= 0) {
      throw new Error("Built CheapApp process did not expose a valid owned process id.");
    }
    const target = await waitForDebugTarget({
      port: options.port,
      expectedOrigin,
      timeoutMs: 30000,
    });
    await assertTargetIdentity({
      port: options.port,
      expectedOrigin,
      targetId: target.id,
      stage: "built before window inspection",
    });
    const windowInfo = await waitForSingleWindow(rootPid, 15000);
    cdp = await connectCdp(target.webSocketDebuggerUrl);
    const evidence = await inspectWindow(cdp, {
      mode: "built",
      port: options.port,
      expectedOrigin,
      targetId: target.id,
      processId: rootPid,
      windowHandle: windowInfo.handle,
      runDir: paths.runDir,
    });

    await runWindowAction(rootPid, "close", windowInfo.handle);
    const rawExit = await awaitProcessExit(
      started.exit,
      15000,
      "Built CheapApp process",
    );
    const exitReport = buildNativeExitReport(rawExit, "Built CheapApp process");
    await waitForNoOwnedCheapAppPids(rootPid, 5000, "Built CheapApp process");
    const remaining = listOwnedCheapAppPids(rootPid);
    assertNoOwnedProcesses(remaining, "Built CheapApp process");
    const isolatedCheck = assertIsolatedRunSafe(beforeState, isolated, realBefore);

    return {
      mode: "built",
      exePath: path.relative(repoRoot, exePath),
      port: options.port,
      expectedOrigin,
      target: { id: target.id, url: target.url, type: target.type },
      windowInfo,
      exitInfo: exitReport,
      nativeProcessExited: true,
      remainingOwnedProcesses: remaining,
      viteStoppedBeforeLaunch: true,
      offlineLaunch: {
        verified: false,
        reason:
          "The automated harness does not disable OS networking; a real offline launch remains a manual check.",
      },
      isolatedTest: {
        isolatedLocationUsed: true,
        ...isolatedCheck,
      },
      ...evidence,
    };
  } finally {
    if (cdp !== null) {
      cdp.close();
    }
    cleanupStartedProcess(started, "built");
    if (started !== null) {
      const logs = started.getLogs();
      writeFileSync(paths.stdoutLog, logs.stdout);
      writeFileSync(paths.stderrLog, logs.stderr);
    }
    removeIsolatedEnvironment(isolated.root);
  }
}

async function runDev(options, paths) {
  if (await isTcpPortOpen(vitePort)) {
    throw new Error(
      `Port ${vitePort} is already in use; stop existing development servers before the dev smoke check.`,
    );
  }
  const command = "cmd.exe";
  const args = ["/d", "/s", "/c", "npm run tauri dev"];
  const expectedOrigin = expectedOriginForMode("dev");
  const isolated = createIsolatedEnvironment();
  const beforeState = snapshotAppState(isolated.dirs);
  const realBefore = realAppDataPresence();
  let started = null;
  let cdp = null;
  try {
    started = startProcess(command, args, options, isolated.env);
    const rootPid = started.child.pid;
    if (!Number.isInteger(rootPid) || rootPid <= 0) {
      throw new Error("Tauri dev wrapper did not expose a valid owned process id.");
    }
    const target = await waitForDebugTarget({
      port: options.port,
      expectedOrigin,
      timeoutMs: 240000,
    });
    const appProcessId = await waitForOwnedCheapAppPid({
      rootPid,
      timeoutMs: 30000,
      listOwnedFn: listOwnedCheapAppPids,
      label: "CheapApp development app process",
    });
    await assertTargetIdentity({
      port: options.port,
      expectedOrigin,
      targetId: target.id,
      stage: "dev before window inspection",
    });
    const windowInfo = await waitForSingleWindow(appProcessId, 30000);
    cdp = await connectCdp(target.webSocketDebuggerUrl);
    const evidence = await inspectWindow(cdp, {
      mode: "dev",
      port: options.port,
      expectedOrigin,
      targetId: target.id,
      processId: appProcessId,
      windowHandle: windowInfo.handle,
      runDir: paths.runDir,
    });

    await runWindowAction(appProcessId, "close", windowInfo.handle);
    await waitForNoOwnedCheapAppPids(
      rootPid,
      20000,
      "CheapApp development app process",
    );
    const rawWrapperExit = await awaitProcessExit(
      started.exit,
      25000,
      "Tauri dev wrapper",
    );
    const exitReport = buildDevExitReport(rawWrapperExit, "Tauri dev wrapper");
    const remaining = listOwnedCheapAppPids(rootPid);
    assertNoOwnedProcesses(remaining, "CheapApp development app process");
    await waitForPortClosed(vitePort, 15000);
    const isolatedCheck = assertIsolatedRunSafe(beforeState, isolated, realBefore);

    return {
      mode: "dev",
      processId: appProcessId,
      port: options.port,
      expectedOrigin,
      target: { id: target.id, url: target.url, type: target.type },
      windowInfo,
      exitInfo: exitReport,
      nativeProcessExited: true,
      remainingOwnedProcesses: remaining,
      devServerClosed: true,
      isolatedTest: {
        isolatedLocationUsed: true,
        ...isolatedCheck,
      },
      ...evidence,
    };
  } finally {
    if (cdp !== null) {
      cdp.close();
    }
    cleanupStartedProcess(started, "dev");
    if (started !== null) {
      const logs = started.getLogs();
      writeFileSync(paths.stdoutLog, logs.stdout);
      writeFileSync(paths.stderrLog, logs.stderr);
    }
    removeIsolatedEnvironment(isolated.root);
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  requireWindows(options.mode === "dev" ? "Dev" : "Built");
  assertOutsideRepository(options.outDir, repoRoot);
  options.port = await selectDebugPort(options.port);
  const paths = resolveRunOutputPaths(options.outDir, options.mode);
  mkdirSync(paths.runDir, { recursive: true });
  const result =
    options.mode === "dev"
      ? await runDev(options, paths)
      : await runBuilt(options, paths);
  writeJsonReport(paths.reportPath, result);
  const summary = {
    mode: result.mode,
    title: result.initialProbe.title,
    origin: result.initialProbe.origin,
    testId: result.initialProbe.mainTestId,
    viewport: result.initialProbe.viewport,
    resizedViewport: result.resizedProbe.viewport,
    consoleErrors: result.consoleErrors.length,
    consoleWarnings: result.consoleWarnings.length,
    screenshots: result.screenshots,
    report: path.relative(options.outDir, paths.reportPath),
    logFiles: [
      path.basename(paths.stdoutLog),
      path.basename(paths.stderrLog),
    ],
    exitInfo: result.exitInfo,
    offlineLaunch: result.offlineLaunch ?? null,
  };
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(
    `${error instanceof Error ? error.stack ?? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});
