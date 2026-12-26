import { mkdirSync, writeFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";

export const RUN_MODE_ORIGINS = Object.freeze({
  dev: "http://127.0.0.1:1420",
  built: "http://tauri.localhost",
});

export const RUNTIME_HELPER_SIGNATURE = Object.freeze({
  className: "Tao Thread Event Target",
  title: "",
  ownerHandle: 0,
  left: 0,
  top: 0,
  width: 16,
  height: 16,
  style: 0x94000000,
  exStyle: 0x080800a0,
});

const APP_WINDOW_CLASS = "Tauri Window";
const APP_WINDOW_TITLE = "CheapApp";
const LOOPBACK_HOST = "127.0.0.1";
const VITE_PORT = 1420;

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function expectedOriginForMode(mode) {
  if (!Object.prototype.hasOwnProperty.call(RUN_MODE_ORIGINS, mode)) {
    throw new Error(`Unsupported smoke mode: ${mode}`);
  }
  return RUN_MODE_ORIGINS[mode];
}

export function normalizePort(port) {
  let value = port;
  if (typeof port === "string") {
    const trimmed = port.trim();
    if (!/^\d+$/.test(trimmed)) {
      throw new Error(`Invalid TCP port: ${port}`);
    }
    value = Number(trimmed);
  }
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`Invalid TCP port: ${String(port)}`);
  }
  return value;
}

export function isPortAvailable(port, host = LOOPBACK_HOST) {
  const normalized = normalizePort(port);
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.once("error", () => {
      resolve(false);
    });
    server.listen({ port: normalized, host, exclusive: true }, () => {
      server.close(() => {
        resolve(true);
      });
    });
  });
}

function allocateEphemeralLoopbackPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.once("error", reject);
    server.listen({ port: 0, host: LOOPBACK_HOST, exclusive: true }, () => {
      const address = server.address();
      const candidate =
        typeof address === "object" && address !== null ? address.port : null;
      server.close((error) => {
        if (error) {
          reject(error);
        } else if (candidate === null) {
          reject(new Error("Could not allocate an ephemeral loopback debug port."));
        } else {
          resolve(candidate);
        }
      });
    });
  });
}

export async function selectDebugPort(explicitPort) {
  if (explicitPort !== undefined && explicitPort !== null) {
    const port = normalizePort(explicitPort);
    if (port === VITE_PORT) {
      throw new Error(
        `Debug port ${port} collides with the Vite development server port.`,
      );
    }
    if (!(await isPortAvailable(port))) {
      throw new Error(`Debug port ${port} is already in use on ${LOOPBACK_HOST}.`);
    }
    return port;
  }

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const port = await allocateEphemeralLoopbackPort();
    if (port !== VITE_PORT && (await isPortAvailable(port))) {
      return port;
    }
  }
  throw new Error("Could not allocate an unused isolated loopback debug port.");
}

export function isTcpPortOpen(port, host = LOOPBACK_HOST, timeoutMs = 1000) {
  const normalized = normalizePort(port);
  return new Promise((resolve) => {
    const socket = net.connect({ port: normalized, host });
    let settled = false;
    const finish = (value) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      socket.removeAllListeners();
      socket.destroy();
      resolve(value);
    };
    const timer = setTimeout(() => {
      finish(false);
    }, timeoutMs);
    socket.once("connect", () => {
      finish(true);
    });
    socket.once("error", () => {
      finish(false);
    });
  });
}

function validateExpectedOrigin(expectedOrigin) {
  let parsed;
  try {
    parsed = new URL(expectedOrigin);
  } catch {
    throw new Error(`Expected origin is not a valid URL origin: ${expectedOrigin}`);
  }
  if (parsed.origin !== expectedOrigin) {
    throw new Error(`Expected origin must be an exact origin: ${expectedOrigin}`);
  }
  return parsed.origin;
}

function isUnsignedWindowValue(value) {
  return Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
}

function normalizeOwnedWindow(record) {
  if (record === null || typeof record !== "object") {
    return null;
  }
  const numericFields = [
    "handle",
    "processId",
    "ownerHandle",
    "left",
    "top",
    "width",
    "height",
    "showCommand",
  ];
  for (const field of numericFields) {
    if (!Number.isInteger(record[field])) {
      return null;
    }
  }
  if (
    record.handle <= 0 ||
    record.processId <= 0 ||
    record.ownerHandle < 0 ||
    record.width < 0 ||
    record.height < 0 ||
    !isUnsignedWindowValue(record.style) ||
    !isUnsignedWindowValue(record.exStyle) ||
    typeof record.visible !== "boolean" ||
    typeof record.title !== "string" ||
    typeof record.className !== "string"
  ) {
    return null;
  }
  return {
    handle: record.handle,
    processId: record.processId,
    visible: record.visible,
    title: record.title,
    className: record.className,
    ownerHandle: record.ownerHandle,
    left: record.left,
    top: record.top,
    width: record.width,
    height: record.height,
    style: record.style,
    exStyle: record.exStyle,
    showCommand: record.showCommand,
  };
}

function isConfirmedRuntimeHelper(window) {
  const signature = RUNTIME_HELPER_SIGNATURE;
  return (
    window.className === signature.className &&
    window.title === signature.title &&
    window.ownerHandle === signature.ownerHandle &&
    window.left === signature.left &&
    window.top === signature.top &&
    window.width === signature.width &&
    window.height === signature.height &&
    window.style === signature.style &&
    window.exStyle === signature.exStyle
  );
}

function emptyWindowDiagnostics() {
  return {
    totalWindowCount: 0,
    visibleWindowCount: 0,
    hiddenWindowCount: 0,
    appWindowCount: 0,
    helperWindowCount: 0,
    unknownWindowCount: 0,
    pendingTitleWindowCount: 0,
    windows: [],
  };
}

function windowSelectionFailure(code, message, diagnostics) {
  return { ok: false, code, message, diagnostics };
}

function describeOwnedWindow(window) {
  return `class=${JSON.stringify(window.className)} title=${JSON.stringify(window.title)} handle=${window.handle} pid=${window.processId}`;
}

function describeOwnedWindows(windows) {
  return windows.map(describeOwnedWindow).join("; ");
}

export function selectOwnedAppWindow(rawWindows, expectedPid, expectedHandle = null) {
  const emptyDiagnostics = emptyWindowDiagnostics();
  if (!Number.isInteger(expectedPid) || expectedPid <= 0) {
    return windowSelectionFailure(
      "INVALID_PROCESS_ID",
      `Invalid expected process id: ${String(expectedPid)}.`,
      emptyDiagnostics,
    );
  }
  if (
    expectedHandle !== null &&
    expectedHandle !== undefined &&
    (!Number.isInteger(expectedHandle) || expectedHandle <= 0)
  ) {
    return windowSelectionFailure(
      "INVALID_EXPECTED_HANDLE",
      `Invalid expected window handle: ${String(expectedHandle)}.`,
      emptyDiagnostics,
    );
  }
  if (!Array.isArray(rawWindows)) {
    return windowSelectionFailure(
      "INVALID_WINDOW_LIST",
      "Window helper did not return an array of top-level windows.",
      emptyDiagnostics,
    );
  }

  const windows = [];
  const hidden = [];
  const apps = [];
  const helpers = [];
  const unknown = [];
  const pendingTitle = [];

  for (let index = 0; index < rawWindows.length; index += 1) {
    const window = normalizeOwnedWindow(rawWindows[index]);
    if (window === null) {
      return windowSelectionFailure(
        "INVALID_WINDOW_RECORD",
        `Window helper returned an invalid top-level window record at index ${index}.`,
        emptyDiagnostics,
      );
    }
    windows.push(window);
    if (!window.visible) {
      hidden.push(window);
      continue;
    }
    if (window.processId !== expectedPid) {
      unknown.push(window);
      continue;
    }
    if (
      window.className === APP_WINDOW_CLASS &&
      window.ownerHandle === 0 &&
      window.title === APP_WINDOW_TITLE
    ) {
      apps.push(window);
      continue;
    }
    if (isConfirmedRuntimeHelper(window)) {
      helpers.push(window);
      continue;
    }
    if (
      window.className === APP_WINDOW_CLASS &&
      window.ownerHandle === 0 &&
      window.title === ""
    ) {
      pendingTitle.push(window);
      continue;
    }
    unknown.push(window);
  }

  const diagnostics = {
    totalWindowCount: windows.length,
    visibleWindowCount: apps.length + helpers.length + unknown.length + pendingTitle.length,
    hiddenWindowCount: hidden.length,
    appWindowCount: apps.length,
    helperWindowCount: helpers.length,
    unknownWindowCount: unknown.length,
    pendingTitleWindowCount: pendingTitle.length,
    windows,
  };

  if (apps.length === 0) {
    if (unknown.length > 0) {
      return windowSelectionFailure(
        "UNKNOWN_VISIBLE_WINDOW",
        `Expected one owned CheapApp window; found unexpected visible window(s): ${describeOwnedWindows([...unknown, ...pendingTitle])}.`,
        diagnostics,
      );
    }
    if (pendingTitle.length > 0) {
      return windowSelectionFailure(
        "APP_TITLE_PENDING",
        "The owned CheapApp window is visible but its title is not set yet.",
        diagnostics,
      );
    }
    return windowSelectionFailure(
      "NO_APP_WINDOW",
      "No visible owned CheapApp window was found.",
      diagnostics,
    );
  }
  if (apps.length > 1) {
    return windowSelectionFailure(
      "AMBIGUOUS_APP_WINDOW",
      `Expected exactly one visible owned CheapApp window, found ${apps.length}: ${describeOwnedWindows(apps)}.`,
      diagnostics,
    );
  }
  if (unknown.length > 0 || pendingTitle.length > 0) {
    return windowSelectionFailure(
      "UNKNOWN_VISIBLE_WINDOW",
      `Unexpected additional visible window(s): ${describeOwnedWindows([...unknown, ...pendingTitle])}.`,
      diagnostics,
    );
  }
  if (helpers.length > 1) {
    return windowSelectionFailure(
      "AMBIGUOUS_RUNTIME_HELPER",
      `Expected at most one confirmed Tao runtime helper window, found ${helpers.length}.`,
      diagnostics,
    );
  }
  const appWindow = apps[0];
  if (
    expectedHandle !== null &&
    expectedHandle !== undefined &&
    appWindow.handle !== expectedHandle
  ) {
    return windowSelectionFailure(
      "HANDLE_CHANGED",
      `Owned CheapApp window handle changed from ${expectedHandle} to ${appWindow.handle}.`,
      diagnostics,
    );
  }
  return {
    ok: true,
    window: appWindow,
    helpers,
    diagnostics,
  };
}

export function selectSinglePageTarget(rawTargets, expectedOrigin, debugPort) {
  if (!Array.isArray(rawTargets)) {
    return {
      ok: false,
      code: "INVALID_LIST",
      message: "Debug endpoint did not return an array of targets.",
    };
  }

  const exactOrigin = validateExpectedOrigin(expectedOrigin);
  const port = normalizePort(debugPort);
  const matches = [];

  for (const target of rawTargets) {
    if (target === null || typeof target !== "object") {
      continue;
    }
    if (target.type !== "page" || typeof target.url !== "string") {
      continue;
    }
    let parsedUrl;
    try {
      parsedUrl = new URL(target.url);
    } catch {
      continue;
    }
    if (parsedUrl.origin !== exactOrigin) {
      continue;
    }
    if (typeof target.id !== "string" || target.id === "") {
      return {
        ok: false,
        code: "INVALID_OWNERSHIP",
        message: "Matching page target is missing a stable target identifier.",
      };
    }
    if (typeof target.webSocketDebuggerUrl !== "string") {
      return {
        ok: false,
        code: "INVALID_OWNERSHIP",
        message: "Matching page target is missing a webSocketDebuggerUrl.",
      };
    }
    let parsedSocket;
    try {
      parsedSocket = new URL(target.webSocketDebuggerUrl);
    } catch {
      return {
        ok: false,
        code: "INVALID_OWNERSHIP",
        message: "Matching page target has an invalid webSocketDebuggerUrl.",
      };
    }
    const loopbackSocket =
      parsedSocket.protocol === "ws:" &&
      (parsedSocket.hostname === LOOPBACK_HOST ||
        parsedSocket.hostname === "localhost") &&
      parsedSocket.port === String(port) &&
      parsedSocket.pathname.startsWith("/devtools/");
    if (!loopbackSocket) {
      return {
        ok: false,
        code: "INVALID_OWNERSHIP",
        message: "Matching page target is not exposed through the isolated loopback debug endpoint.",
      };
    }
    matches.push(target);
  }

  if (matches.length === 0) {
    return {
      ok: false,
      code: "NO_MATCH",
      message: `No page target matched the exact allowed origin ${exactOrigin}.`,
    };
  }
  if (matches.length > 1) {
    return {
      ok: false,
      code: "AMBIGUOUS",
      message: `Expected exactly one page target for ${exactOrigin}, found ${matches.length}.`,
    };
  }
  return { ok: true, target: matches[0] };
}

export async function waitForDebugTarget({
  port,
  expectedOrigin,
  timeoutMs,
  fetchImpl = fetch,
  sleepFn = defaultSleep,
  nowFn = Date.now,
}) {
  const normalizedPort = normalizePort(port);
  const exactOrigin = validateExpectedOrigin(expectedOrigin);
  const deadline = nowFn() + timeoutMs;
  let lastReason = "no response";
  let firstAttempt = true;

  while (firstAttempt || nowFn() < deadline) {
    firstAttempt = false;
    try {
      const response = await fetchImpl(
        `http://${LOOPBACK_HOST}:${normalizedPort}/json/list`,
      );
      if (!response.ok) {
        lastReason = `HTTP ${response.status}`;
      } else {
        let payload;
        try {
          payload = await response.json();
        } catch {
          const error = new Error(
            `Debug endpoint on port ${normalizedPort} returned invalid JSON.`,
          );
          error.nonRetryable = true;
          throw error;
        }
        const selection = selectSinglePageTarget(
          payload,
          exactOrigin,
          normalizedPort,
        );
        if (selection.ok) {
          return selection.target;
        }
        if (selection.code !== "NO_MATCH") {
          const error = new Error(
            `Rejected debug target on port ${normalizedPort}: ${selection.message}`,
          );
          error.nonRetryable = true;
          throw error;
        }
        lastReason = selection.message;
      }
    } catch (error) {
      if (error !== null && typeof error === "object" && error.nonRetryable) {
        throw error;
      }
      lastReason = error instanceof Error ? error.message : String(error);
    }
    await sleepFn(250);
  }

  throw new Error(
    `Timed out waiting for exactly one owned debug target on port ${normalizedPort}: ${lastReason}`,
  );
}

export async function assertTargetIdentity({
  port,
  expectedOrigin,
  targetId,
  stage,
  fetchImpl = fetch,
}) {
  const normalizedPort = normalizePort(port);
  const response = await fetchImpl(
    `http://${LOOPBACK_HOST}:${normalizedPort}/json/list`,
  );
  if (!response.ok) {
    throw new Error(
      `Refusing to continue (${stage}): debug endpoint returned HTTP ${response.status}.`,
    );
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(
      `Refusing to continue (${stage}): debug endpoint returned invalid JSON.`,
    );
  }
  const selection = selectSinglePageTarget(
    payload,
    expectedOrigin,
    normalizedPort,
  );
  if (!selection.ok) {
    throw new Error(`Refusing to continue (${stage}): ${selection.message}`);
  }
  if (selection.target.id !== targetId) {
    throw new Error(
      `Refusing to continue (${stage}): debug target identity changed.`,
    );
  }
  return selection.target;
}

export function selectUniqueOwnedPid(processIds, label) {
  const unique = [
    ...new Set(
      (Array.isArray(processIds) ? processIds : []).filter((value) =>
        Number.isInteger(value),
      ),
    ),
  ];
  if (unique.length === 0) {
    return {
      ok: false,
      code: "NO_OWNED_PROCESS",
      message: `No owned process found for ${label}.`,
    };
  }
  if (unique.length > 1) {
    return {
      ok: false,
      code: "AMBIGUOUS_OWNED_PROCESS",
      message: `Expected one owned process for ${label}, found ${unique.length}: ${unique.join(", ")}.`,
    };
  }
  return { ok: true, pid: unique[0] };
}

export async function waitForOwnedCheapAppPid({
  rootPid,
  timeoutMs,
  listOwnedFn,
  label = "CheapApp development app process",
  sleepFn = defaultSleep,
  nowFn = Date.now,
}) {
  if (!Number.isInteger(rootPid) || rootPid <= 0) {
    throw new Error(`Invalid launcher process id: ${String(rootPid)}`);
  }
  const deadline = nowFn() + timeoutMs;
  let lastError = "no owned process discovered";
  let firstAttempt = true;

  while (firstAttempt || nowFn() < deadline) {
    firstAttempt = false;
    try {
      const selection = selectUniqueOwnedPid(await listOwnedFn(rootPid), label);
      if (selection.ok) {
        return selection.pid;
      }
      if (selection.code === "AMBIGUOUS_OWNED_PROCESS") {
        const error = new Error(selection.message);
        error.nonRetryable = true;
        throw error;
      }
      lastError = selection.message;
    } catch (error) {
      if (error !== null && typeof error === "object" && error.nonRetryable) {
        throw error;
      }
      lastError = error instanceof Error ? error.message : String(error);
    }
    await sleepFn(400);
  }

  throw new Error(
    `Timed out waiting for one owned process for ${label}: ${lastError}`,
  );
}

export async function awaitProcessExit(exitPromise, timeoutMs, label) {
  if (!Number.isFinite(timeoutMs) || timeoutMs < 0) {
    throw new Error(`Invalid exit timeout: ${String(timeoutMs)}`);
  }
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`${label} did not exit within ${timeoutMs} ms.`);
      error.code = "PROCESS_EXIT_TIMEOUT";
      reject(error);
    }, timeoutMs);
  });
  try {
    return await Promise.race([Promise.resolve(exitPromise), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function assertNormalExit(exitInfo, label) {
  if (exitInfo === null || typeof exitInfo !== "object") {
    throw new Error(`${label}: exit status was not observed.`);
  }
  if (exitInfo.timedOut === true) {
    throw new Error(`${label} timed out before exiting.`);
  }
  if (typeof exitInfo.error === "string" && exitInfo.error !== "") {
    throw new Error(`${label} could not be observed normally: ${exitInfo.error}`);
  }
  const code = exitInfo.code ?? null;
  const signal = exitInfo.signal ?? null;
  if (signal !== null) {
    throw new Error(
      `${label} terminated by signal ${signal} (exit code ${code === null ? "none" : code}).`,
    );
  }
  if (code !== 0) {
    throw new Error(
      `${label} exited abnormally with code ${code === null ? "unknown" : code}.`,
    );
  }
  return { code, signal: null };
}

export function buildNativeExitReport(exitInfo, label) {
  const normal = assertNormalExit(exitInfo, label);
  return {
    observed: true,
    verified: true,
    status: "passed",
    code: normal.code,
    signal: normal.signal,
  };
}

export function buildDevExitReport(wrapperExitInfo, label) {
  const wrapper = assertNormalExit(wrapperExitInfo, `${label} wrapper`);
  return {
    observed: false,
    verified: false,
    status: "unverified",
    wrapper: { code: wrapper.code, signal: wrapper.signal },
    reason:
      "The development launcher wrapper exit status does not expose the native app process exit code or signal.",
  };
}

export function assertNoOwnedProcesses(remainingIds, label) {
  const remaining = Array.isArray(remainingIds)
    ? remainingIds.filter((value) => Number.isInteger(value))
    : [];
  if (remaining.length > 0) {
    throw new Error(
      `${label} still running after cleanup: ${remaining.join(", ")}.`,
    );
  }
  return true;
}

export function assertOutsideRepository(outputDir, repoRoot) {
  const resolvedOutput = path.resolve(outputDir);
  const resolvedRoot = path.resolve(repoRoot);
  const normalize = (value) =>
    process.platform === "win32" ? value.toLowerCase() : value;
  const relative = path.relative(normalize(resolvedRoot), normalize(resolvedOutput));
  if (relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative))) {
    throw new Error(
      `Proof output directory must be outside the repository: ${resolvedOutput}`,
    );
  }
  return resolvedOutput;
}

export function resolveRunOutputPaths(baseOutDir, mode) {
  if (mode !== "dev" && mode !== "built") {
    throw new Error(`Unsupported smoke mode: ${mode}`);
  }
  const runDir = path.join(baseOutDir, mode);
  return {
    runDir,
    reportPath: path.join(runDir, `${mode}-report.json`),
    stdoutLog: path.join(runDir, `${mode}-stdout.log`),
    stderrLog: path.join(runDir, `${mode}-stderr.log`),
  };
}

export function writeJsonReport(filePath, value) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}
