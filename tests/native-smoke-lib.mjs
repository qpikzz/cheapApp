import { mkdirSync, writeFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";

export const RUN_MODE_ORIGINS = Object.freeze({
  dev: "http://127.0.0.1:1420",
  built: "http://tauri.localhost",
});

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
