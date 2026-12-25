import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const windowHelper = path.join(repoRoot, "tests", "native-window.ps1");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function parseArgs(argv) {
  const options = {
    mode: "built",
    port: 9333,
    outDir: path.join(repoRoot, "verification", "native"),
    exe: null,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--mode") {
      options.mode = argv[index + 1] ?? "built";
      index += 1;
    } else if (arg === "--port") {
      options.port = Number.parseInt(argv[index + 1] ?? "9333", 10);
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
  if (!["built", "dev"].includes(options.mode)) {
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

function runWindowAction(processId, action, width, height) {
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
  if (width !== undefined) {
    args.push("-Width", String(width));
  }
  if (height !== undefined) {
    args.push("-Height", String(height));
  }
  const output = execFileSync("powershell.exe", args, {
    encoding: "utf8",
    timeout: 30000,
    windowsHide: true,
  }).trim();
  return JSON.parse(output);
}

function listCheapAppProcessIds() {
  const output = execFileSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      "@(Get-Process -Name cheapapp -ErrorAction SilentlyContinue | ForEach-Object { $_.Id }) -join ','",
    ],
    { encoding: "utf8", timeout: 30000, windowsHide: true },
  ).trim();
  if (output === "") {
    return [];
  }
  return output
    .split(",")
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isFinite(value));
}

function findProfileFiles(root) {
  const skip = new Set(["node_modules", "target", "gen", ".git", "dist", "verification"]);
  const found = [];
  const walk = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!skip.has(entry.name)) {
          walk(path.join(directory, entry.name));
        }
      } else if (entry.name.endsWith(".chp-profile")) {
        found.push(path.join(directory, entry.name));
      }
    }
  };
  walk(root);
  return found;
}

async function waitForTarget(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError = "no response";
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (response.ok) {
        const targets = await response.json();
        const pages = targets.filter(
          (target) => target.type === "page" && typeof target.webSocketDebuggerUrl === "string",
        );
        const preferred =
          pages.find((target) => /tauri\.localhost|127\.0\.0\.1:1420/.test(target.url)) ??
          pages.find((target) => !target.url.startsWith("devtools://")) ??
          pages[0];
        if (preferred !== undefined) {
          return preferred;
        }
        lastError = "debug endpoint returned no page target";
      } else {
        lastError = `HTTP ${response.status}`;
      }
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await sleep(500);
  }
  throw new Error(
    `Timed out waiting for WebView2 debugging target on port ${port}: ${lastError}`,
  );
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

async function waitForWindow(processId, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError = "window not found";
  while (Date.now() < deadline) {
    try {
      const info = runWindowAction(processId, "info");
      if (info.windowFound === true && info.handle) {
        return info;
      }
      lastError = "main window handle is zero";
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await sleep(400);
  }
  throw new Error(`Timed out waiting for CheapApp window of process ${processId}: ${lastError}`);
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

function validateShell(probe, expectedOrigins, stage) {
  const failures = [];
  assert(probe.readyState === "complete", `${stage}: document is not complete`, failures);
  assert(probe.title === "CheapApp", `${stage}: title is ${probe.title}`, failures);
  assert(
    expectedOrigins.includes(probe.origin),
    `${stage}: unexpected origin ${probe.origin}`,
    failures,
  );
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
  const unexpectedOrigins = probe.resourceOrigins.filter(
    (origin) => !expectedOrigins.includes(origin) && origin !== "http://ipc.localhost",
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

async function captureScreenshot(cdp, outDir, name) {
  const result = await cdp.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
  });
  const filePath = path.join(outDir, name);
  writeFileSync(filePath, Buffer.from(result.data, "base64"));
  return filePath;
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
      consoleErrors.push(`log.${entry.source ?? "unknown"}: ${entry.text ?? ""}`);
    }
  });

  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");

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
  validateShell(initialProbe, options.expectedOrigins, `${options.mode} initial`);
  const initialScreenshot = await captureScreenshot(cdp, options.outDir, `${options.mode}-shell.png`);

  const resized = runWindowAction(options.processId, "resize", 900, 650);
  await sleep(700);
  const resizedProbe = await probeShell(cdp);
  validateShell(resizedProbe, options.expectedOrigins, `${options.mode} resized`);
  if (
    resizedProbe.viewport.width === initialProbe.viewport.width &&
    resizedProbe.viewport.height === initialProbe.viewport.height
  ) {
    throw new Error(`${options.mode}: viewport did not change after OS resize`);
  }
  const resizedScreenshot = await captureScreenshot(
    cdp,
    options.outDir,
    `${options.mode}-shell-resized.png`,
  );

  const minimized = runWindowAction(options.processId, "minimize");
  await sleep(500);
  if (minimized.showCommand !== 2) {
    throw new Error(
      `${options.mode}: window did not minimize (showCommand=${minimized.showCommand})`,
    );
  }
  const restored = runWindowAction(options.processId, "restore");
  await sleep(600);
  if (restored.visible !== true || restored.showCommand === 2) {
    throw new Error(
      `${options.mode}: window did not restore (visible=${restored.visible}, showCommand=${restored.showCommand})`,
    );
  }
  const afterRestoreProbe = await probeShell(cdp);
  validateShell(afterRestoreProbe, options.expectedOrigins, `${options.mode} restored`);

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

function startProcess(command, args, options) {
  const child = spawn(command, args, {
    cwd: repoRoot,
    env: {
      ...process.env,
      WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${options.port} --remote-allow-origins=*`,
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
  const exit = new Promise((resolve) => {
    child.on("exit", (code, signal) => resolve({ code, signal }));
  });
  return { child, exit, getLogs: () => ({ stdout, stderr }) };
}

async function waitForExit(exitPromise, timeoutMs, label) {
  const result = await Promise.race([
    exitPromise.then((value) => ({ exited: true, value })),
    sleep(timeoutMs).then(() => ({ exited: false })),
  ]);
  if (!result.exited) {
    throw new Error(`${label} did not exit within ${timeoutMs} ms`);
  }
  return result.value;
}

async function waitForPortClosed(port, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      await fetch(`http://127.0.0.1:${port}/`);
      await sleep(400);
    } catch {
      return;
    }
  }
  throw new Error(`Port ${port} is still accepting connections`);
}

async function runBuilt(options) {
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
  const started = startProcess(exePath, [], options);
  let cdp = null;
  try {
    const target = await waitForTarget(options.port, 30000);
    const windowInfo = await waitForWindow(started.child.pid, 15000);
    if (windowInfo.title !== "CheapApp") {
      throw new Error(`Unexpected window title: ${windowInfo.title}`);
    }
    if (windowInfo.visible !== true) {
      throw new Error("Built CheapApp window is not visible");
    }
    cdp = await connectCdp(target.webSocketDebuggerUrl);
    const evidence = await inspectWindow(cdp, {
      mode: "built",
      processId: started.child.pid,
      expectedOrigins: ["http://tauri.localhost"],
      outDir: options.outDir,
    });

    await runWindowAction(started.child.pid, "close");
    const exitInfo = await waitForExit(started.exit, 15000, "Built CheapApp process");
    await sleep(800);
    const remaining = listCheapAppProcessIds();
    if (remaining.length > 0) {
      throw new Error(`CheapApp process still running after close: ${remaining.join(", ")}`);
    }
    const profiles = findProfileFiles(repoRoot);
    if (profiles.length > 0) {
      throw new Error(`Unexpected CheapApp profile files created: ${profiles.join(", ")}`);
    }
    return {
      mode: "built",
      exePath: path.relative(repoRoot, exePath),
      windowInfo,
      exitInfo,
      remainingProcesses: remaining,
      profileFiles: profiles,
      ...evidence,
    };
  } finally {
    if (cdp !== null) {
      cdp.close();
    }
    if (started.child.exitCode === null) {
      started.child.kill();
    }
    const logs = started.getLogs();
    writeFileSync(path.join(options.outDir, "built-stdout.log"), logs.stdout);
    writeFileSync(path.join(options.outDir, "built-stderr.log"), logs.stderr);
  }
}

async function runDev(options) {
  const command = process.platform === "win32" ? "cmd.exe" : "npm";
  const args =
    process.platform === "win32"
      ? ["/d", "/s", "/c", "npm run tauri dev"]
      : ["run", "tauri", "dev"];
  const existing = listCheapAppProcessIds();
  if (existing.length > 0) {
    throw new Error(`Existing CheapApp processes must be closed first: ${existing.join(", ")}`);
  }
  const started = startProcess(command, args, options);
  let cdp = null;
  try {
    const target = await waitForTarget(options.port, 240000);
    let processIds = listCheapAppProcessIds();
    const pidDeadline = Date.now() + 30000;
    while (processIds.length === 0 && Date.now() < pidDeadline) {
      await sleep(400);
      processIds = listCheapAppProcessIds();
    }
    const appProcessId = processIds[0];
    if (appProcessId === undefined) {
      throw new Error("Could not find the CheapApp process started by tauri dev");
    }
    const windowInfo = await waitForWindow(appProcessId, 30000);
    if (windowInfo.title !== "CheapApp") {
      throw new Error(`Unexpected window title: ${windowInfo.title}`);
    }
    cdp = await connectCdp(target.webSocketDebuggerUrl);
    const evidence = await inspectWindow(cdp, {
      mode: "dev",
      processId: appProcessId,
      expectedOrigins: ["http://127.0.0.1:1420"],
      outDir: options.outDir,
    });

    await runWindowAction(appProcessId, "close");
    await waitForExit(started.exit, 25000, "Tauri dev command");
    await sleep(1000);
    const remaining = listCheapAppProcessIds();
    if (remaining.length > 0) {
      throw new Error(`CheapApp process still running after close: ${remaining.join(", ")}`);
    }
    await waitForPortClosed(1420, 10000);
    const profiles = findProfileFiles(repoRoot);
    if (profiles.length > 0) {
      throw new Error(`Unexpected CheapApp profile files created: ${profiles.join(", ")}`);
    }
    return {
      mode: "dev",
      processId: appProcessId,
      windowInfo,
      remainingProcesses: remaining,
      profileFiles: profiles,
      devServerClosed: true,
      ...evidence,
    };
  } finally {
    if (cdp !== null) {
      cdp.close();
    }
    if (started.child.exitCode === null) {
      if (process.platform === "win32" && started.child.pid !== undefined) {
        try {
          execFileSync("taskkill", ["/PID", String(started.child.pid), "/T", "/F"], {
            stdio: "ignore",
          });
        } catch {
          started.child.kill();
        }
      } else {
        started.child.kill();
      }
    }
    const logs = started.getLogs();
    writeFileSync(path.join(options.outDir, "tauri-dev-stdout.log"), logs.stdout);
    writeFileSync(path.join(options.outDir, "tauri-dev-stderr.log"), logs.stderr);
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  requireWindows(options.mode === "dev" ? "Dev" : "Built");
  mkdirSync(options.outDir, { recursive: true });
  const result = options.mode === "dev" ? await runDev(options) : await runBuilt(options);
  const reportPath = path.join(options.outDir, "report.json");
  writeFileSync(reportPath, `${JSON.stringify(result, null, 2)}\n`);
  const summary = {
    mode: result.mode,
    title: result.initialProbe.title,
    origin: result.initialProbe.origin,
    testId: result.initialProbe.mainTestId,
    viewport: result.initialProbe.viewport,
    resizedViewport: result.resizedProbe.viewport,
    consoleErrors: result.consoleErrors.length,
    consoleWarnings: result.consoleWarnings.length,
    screenshots: result.screenshots.map((file) => path.relative(repoRoot, file)),
    report: path.relative(repoRoot, reportPath),
    exitInfo: result.exitInfo ?? null,
  };
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});
