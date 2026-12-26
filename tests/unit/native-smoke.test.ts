import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  RUN_MODE_ORIGINS,
  RUNTIME_HELPER_SIGNATURE,
  assertNoOwnedProcesses,
  assertNormalExit,
  assertOutsideRepository,
  assertTargetIdentity,
  awaitProcessExit,
  buildDevExitReport,
  buildNativeExitReport,
  expectedOriginForMode,
  isPortAvailable,
  isTcpPortOpen,
  normalizePort,
  resolveRunOutputPaths,
  selectDebugPort,
  selectOwnedAppWindow,
  selectSinglePageTarget,
  selectUniqueOwnedPid,
  waitForDebugTarget,
  waitForOwnedCheapAppPid,
  writeJsonReport,
  type NativeWindowRecord,
  type PageTarget,
} from "../native-smoke-lib.mjs";

const expectedOrigin = RUN_MODE_ORIGINS.dev;
const debugPort = 9444;
const appPid = 4242;

function appWindow(
  overrides: Partial<NativeWindowRecord> = {},
): NativeWindowRecord {
  return {
    handle: 101,
    processId: appPid,
    visible: true,
    title: "CheapApp",
    className: "Tauri Window",
    ownerHandle: 0,
    left: 100,
    top: 100,
    width: 1100,
    height: 720,
    style: 0x14cf0000,
    exStyle: 0x00040110,
    showCommand: 1,
    ...overrides,
  };
}

function helperWindow(
  overrides: Partial<NativeWindowRecord> = {},
): NativeWindowRecord {
  return {
    handle: 202,
    processId: appPid,
    visible: true,
    title: "",
    className: "Tao Thread Event Target",
    ownerHandle: 0,
    left: 0,
    top: 0,
    width: 16,
    height: 16,
    style: 0x94000000,
    exStyle: 0x080800a0,
    showCommand: 1,
    ...overrides,
  };
}

function hiddenImeWindow(): NativeWindowRecord {
  return {
    handle: 303,
    processId: appPid,
    visible: false,
    title: "Default IME",
    className: "IME",
    ownerHandle: 101,
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    style: 0x8c000000,
    exStyle: 0,
    showCommand: 0,
  };
}

function pageTarget(
  id: string,
  url: string,
  socketPort = debugPort,
): PageTarget {
  return {
    id,
    type: "page",
    url,
    webSocketDebuggerUrl: `ws://127.0.0.1:${socketPort}/devtools/page/${id}`,
  };
}

function mockFetchJson(payload: unknown, ok = true, status = 200): typeof fetch {
  return (async () => ({
    ok,
    status,
    json: async () => payload,
  })) as unknown as typeof fetch;
}

async function withLoopbackServer<T>(
  action: (port: number) => Promise<T>,
): Promise<T> {
  const server = net.createServer();
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen({ port: 0, host: "127.0.0.1", exclusive: true }, () => {
      resolve();
    });
  });
  const address = server.address();
  if (typeof address !== "object" || address === null) {
    throw new Error("Test loopback server did not expose a TCP port.");
  }
  try {
    return await action(address.port);
  } finally {
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  }
}

describe("native smoke owned window selection", () => {
  it("pins the confirmed narrow Tao runtime helper signature", () => {
    expect(RUNTIME_HELPER_SIGNATURE).toEqual({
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
  });

  it("selects one app window when the confirmed Tao runtime helper is also visible", () => {
    const windows = [appWindow(), hiddenImeWindow(), helperWindow()];
    expect(windows.filter((window) => window.visible)).toHaveLength(2);

    const selection = selectOwnedAppWindow(windows, appPid);

    expect(selection.ok).toBe(true);
    if (selection.ok) {
      expect(selection.window.handle).toBe(101);
      expect(selection.helpers).toHaveLength(1);
      expect(selection.diagnostics).toMatchObject({
        totalWindowCount: 3,
        visibleWindowCount: 2,
        hiddenWindowCount: 1,
        appWindowCount: 1,
        helperWindowCount: 1,
        unknownWindowCount: 0,
        pendingTitleWindowCount: 0,
      });
    }
  });

  it("selects the app window alone and retains hidden window diagnostics", () => {
    const selection = selectOwnedAppWindow(
      [appWindow(), hiddenImeWindow()],
      appPid,
    );

    expect(selection.ok).toBe(true);
    if (selection.ok) {
      expect(selection.window.handle).toBe(101);
      expect(selection.helpers).toHaveLength(0);
      expect(selection.diagnostics.windows).toHaveLength(2);
    }
  });

  it("rejects the runtime helper without an app window", () => {
    const selection = selectOwnedAppWindow([helperWindow()], appPid);

    expect(selection).toMatchObject({ ok: false, code: "NO_APP_WINDOW" });
    expect(selection.diagnostics).toMatchObject({
      appWindowCount: 0,
      helperWindowCount: 1,
      unknownWindowCount: 0,
    });
  });

  it("rejects an unrecognized untitled window and an altered helper signature", () => {
    const impostor = selectOwnedAppWindow(
      [
        appWindow(),
        {
          handle: 404,
          processId: appPid,
          visible: true,
          title: "",
          className: "Unrecognized Window",
          ownerHandle: 0,
          left: 0,
          top: 0,
          width: 16,
          height: 16,
          style: 0x94000000,
          exStyle: 0x080800a0,
          showCommand: 1,
        },
      ],
      appPid,
    );
    expect(impostor).toMatchObject({
      ok: false,
      code: "UNKNOWN_VISIBLE_WINDOW",
    });

    const alteredHelper = selectOwnedAppWindow(
      [appWindow(), helperWindow({ width: 17 })],
      appPid,
    );
    expect(alteredHelper).toMatchObject({
      ok: false,
      code: "UNKNOWN_VISIBLE_WINDOW",
    });
    expect(alteredHelper.diagnostics).toMatchObject({
      appWindowCount: 1,
      helperWindowCount: 0,
      unknownWindowCount: 1,
    });
  });

  it("rejects duplicate app windows without choosing one", () => {
    const selection = selectOwnedAppWindow(
      [appWindow({ handle: 101 }), appWindow({ handle: 102 })],
      appPid,
    );

    expect(selection).toMatchObject({
      ok: false,
      code: "AMBIGUOUS_APP_WINDOW",
    });
    expect(selection.diagnostics).toMatchObject({
      appWindowCount: 2,
      helperWindowCount: 0,
    });
  });

  it("rejects wrong-process and wrong-title windows", () => {
    const wrongProcess = selectOwnedAppWindow(
      [appWindow({ processId: appPid + 1 })],
      appPid,
    );
    expect(wrongProcess).toMatchObject({
      ok: false,
      code: "UNKNOWN_VISIBLE_WINDOW",
    });

    const wrongTitle = selectOwnedAppWindow(
      [appWindow({ title: "Other Window" })],
      appPid,
    );
    expect(wrongTitle).toMatchObject({
      ok: false,
      code: "UNKNOWN_VISIBLE_WINDOW",
    });

    const pendingTitle = selectOwnedAppWindow(
      [appWindow({ title: "" })],
      appPid,
    );
    expect(pendingTitle).toMatchObject({
      ok: false,
      code: "APP_TITLE_PENDING",
    });
  });

  it("accepts the expected handle and rejects a replaced or missing handle", () => {
    const stable = selectOwnedAppWindow(
      [appWindow({ handle: 101 }), helperWindow()],
      appPid,
      101,
    );
    expect(stable.ok).toBe(true);

    const replaced = selectOwnedAppWindow(
      [appWindow({ handle: 102 }), helperWindow()],
      appPid,
      101,
    );
    expect(replaced).toMatchObject({ ok: false, code: "HANDLE_CHANGED" });
    expect(replaced.diagnostics).toMatchObject({
      appWindowCount: 1,
      helperWindowCount: 1,
      unknownWindowCount: 0,
    });
  });
});

describe("native smoke target selection", () => {
  it("rejects an unrelated page without interacting with it", () => {
    const selection = selectSinglePageTarget(
      [pageTarget("other", "https://other.invalid/")],
      expectedOrigin,
      debugPort,
    );

    expect(selection).toMatchObject({ ok: false, code: "NO_MATCH" });
  });

  it("rejects a misleading URL that only contains the expected host in its path", () => {
    const selection = selectSinglePageTarget(
      [
        pageTarget(
          "misleading",
          "https://other.invalid/http://127.0.0.1:1420/https://tauri.localhost/",
        ),
      ],
      expectedOrigin,
      debugPort,
    );

    expect(selection).toMatchObject({ ok: false, code: "NO_MATCH" });
  });

  it("rejects two matching pages without choosing one", () => {
    const selection = selectSinglePageTarget(
      [
        pageTarget("first", "http://127.0.0.1:1420/"),
        pageTarget("second", "http://127.0.0.1:1420/?duplicate=1"),
      ],
      expectedOrigin,
      debugPort,
    );

    expect(selection).toMatchObject({ ok: false, code: "AMBIGUOUS" });
  });

  it("selects the one exact-origin target and ignores unrelated pages", () => {
    const expected = pageTarget("expected", "http://127.0.0.1:1420/");
    const selection = selectSinglePageTarget(
      [pageTarget("other", "https://other.invalid/"), expected],
      expectedOrigin,
      debugPort,
    );

    expect(selection).toEqual({ ok: true, target: expected });
  });

  it("matches the built origin only on the exact origin boundary", () => {
    const builtOrigin = expectedOriginForMode("built");
    const selection = selectSinglePageTarget(
      [
        pageTarget("spoof", "http://tauri.localhost.attacker.invalid/"),
        pageTarget("built", "http://tauri.localhost/index.html"),
      ],
      builtOrigin,
      debugPort,
    );

    expect(selection.ok).toBe(true);
    if (selection.ok) {
      expect(selection.target.id).toBe("built");
    }
  });

  it("rejects matching pages exposed on another debugging endpoint", () => {
    const selection = selectSinglePageTarget(
      [pageTarget("wrong-port", "http://127.0.0.1:1420/", debugPort + 1)],
      expectedOrigin,
      debugPort,
    );

    expect(selection).toMatchObject({ ok: false, code: "INVALID_OWNERSHIP" });
  });

  it("rejects non-array debug listings and nonexact expected origins", () => {
    expect(
      selectSinglePageTarget({ pages: [] }, expectedOrigin, debugPort),
    ).toMatchObject({ ok: false, code: "INVALID_LIST" });
    expect(() =>
      selectSinglePageTarget([], `${expectedOrigin}/nested-path`, debugPort),
    ).toThrow(/exact origin/);
  });

  it("fails a debug target wait on ambiguous fixtures without retrying interaction", async () => {
    let calls = 0;
    const fetchImpl = (async () => {
      calls += 1;
      return {
        ok: true,
        status: 200,
        json: async () => [
          pageTarget("one", "http://127.0.0.1:1420/"),
          pageTarget("two", "http://127.0.0.1:1420/"),
        ],
      };
    }) as unknown as typeof fetch;

    await expect(
      waitForDebugTarget({
        port: debugPort,
        expectedOrigin,
        timeoutMs: 1000,
        fetchImpl,
        sleepFn: async () => undefined,
        nowFn: () => 0,
      }),
    ).rejects.toThrow(/Rejected debug target/);
    expect(calls).toBe(1);
  });

  it("waits for one matching target when no match is initially available", async () => {
    let calls = 0;
    let now = 0;
    const expected = pageTarget("expected", "http://127.0.0.1:1420/");
    const fetchImpl = (async () => {
      calls += 1;
      return {
        ok: true,
        status: 200,
        json: async () => (calls === 1 ? [] : [expected]),
      };
    }) as unknown as typeof fetch;

    const result = await waitForDebugTarget({
      port: debugPort,
      expectedOrigin,
      timeoutMs: 500,
      fetchImpl,
      sleepFn: async (ms) => {
        now += ms;
      },
      nowFn: () => now,
    });

    expect(result.id).toBe("expected");
    expect(calls).toBe(2);
  });

  it("rechecks target identity and rejects changed or ambiguous targets", async () => {
    const target = pageTarget("stable", "http://127.0.0.1:1420/");
    const stable = await assertTargetIdentity({
      port: debugPort,
      expectedOrigin,
      targetId: "stable",
      stage: "before capture",
      fetchImpl: mockFetchJson([target]),
    });
    expect(stable.id).toBe("stable");

    await expect(
      assertTargetIdentity({
        port: debugPort,
        expectedOrigin,
        targetId: "stable",
        stage: "before capture",
        fetchImpl: mockFetchJson([
          pageTarget("changed", "http://127.0.0.1:1420/"),
        ]),
      }),
    ).rejects.toThrow(/identity changed/);

    await expect(
      assertTargetIdentity({
        port: debugPort,
        expectedOrigin,
        targetId: "stable",
        stage: "before capture",
        fetchImpl: mockFetchJson([
          target,
          pageTarget("second", "http://127.0.0.1:1420/"),
        ]),
      }),
    ).rejects.toThrow(/Refusing to continue/);
  });
});

describe("native smoke debugging ports", () => {
  it("accepts only strict TCP port values", () => {
    expect(normalizePort("9444")).toBe(9444);
    expect(normalizePort(9444)).toBe(9444);
    expect(() => normalizePort("9444abc")).toThrow(/Invalid TCP port/);
    expect(() => normalizePort(0)).toThrow(/Invalid TCP port/);
    expect(() => normalizePort(65536)).toThrow(/Invalid TCP port/);
  });

  it("rejects the Vite port and an occupied loopback port", async () => {
    await expect(selectDebugPort(1420)).rejects.toThrow(/Vite/);
    await withLoopbackServer(async (port) => {
      expect(await isTcpPortOpen(port)).toBe(true);
      expect(await isPortAvailable(port)).toBe(false);
      await expect(selectDebugPort(port)).rejects.toThrow(/already in use/);
    });
  });

  it("allocates a non-Vite loopback port that is free after selection", async () => {
    const selected = await selectDebugPort();
    expect(selected).not.toBe(1420);
    expect(selected).toBeGreaterThan(0);
    expect(selected).toBeLessThanOrEqual(65535);
    expect(await isPortAvailable(selected)).toBe(true);
    expect(await isTcpPortOpen(selected)).toBe(false);
  });
});

describe("native smoke process ownership and exits", () => {
  it("selects only a unique owned process id", () => {
    expect(selectUniqueOwnedPid([], "app")).toMatchObject({
      ok: false,
      code: "NO_OWNED_PROCESS",
    });
    expect(selectUniqueOwnedPid([7, 7], "app")).toEqual({ ok: true, pid: 7 });
    expect(selectUniqueOwnedPid([7, 8], "app")).toMatchObject({
      ok: false,
      code: "AMBIGUOUS_OWNED_PROCESS",
    });
    expect(selectUniqueOwnedPid(["bad"], "app")).toMatchObject({
      ok: false,
      code: "NO_OWNED_PROCESS",
    });
  });

  it("waits for one owned process and fails immediately on ambiguity", async () => {
    let now = 0;
    let calls = 0;
    const pid = await waitForOwnedCheapAppPid({
      rootPid: 100,
      timeoutMs: 1000,
      listOwnedFn: () => {
        calls += 1;
        return calls === 1 ? [] : [42];
      },
      sleepFn: async (ms) => {
        now += ms;
      },
      nowFn: () => now,
    });
    expect(pid).toBe(42);

    let ambiguousCalls = 0;
    await expect(
      waitForOwnedCheapAppPid({
        rootPid: 100,
        timeoutMs: 1000,
        listOwnedFn: () => {
          ambiguousCalls += 1;
          return [1, 2];
        },
        sleepFn: async () => undefined,
        nowFn: () => 0,
      }),
    ).rejects.toThrow(/Expected one owned process/);
    expect(ambiguousCalls).toBe(1);
  });

  it("confirms no owned process remains after cleanup", () => {
    expect(assertNoOwnedProcesses([], "app")).toBe(true);
    expect(() => assertNoOwnedProcesses([5, 6], "app")).toThrow(
      /still running after cleanup: 5, 6/,
    );
  });

  it("resolves normal exit info and times out when an exit never occurs", async () => {
    await expect(
      awaitProcessExit(Promise.resolve({ code: 0, signal: null }), 100, "app"),
    ).resolves.toEqual({ code: 0, signal: null });
    await expect(
      awaitProcessExit(new Promise(() => undefined), 10, "app"),
    ).rejects.toMatchObject({ code: "PROCESS_EXIT_TIMEOUT" });
  });

  it("reports successful native exits and rejects nonzero, signal, timeout, and spawn errors", () => {
    expect(
      buildNativeExitReport({ code: 0, signal: null }, "built app"),
    ).toEqual({
      observed: true,
      verified: true,
      status: "passed",
      code: 0,
      signal: null,
    });
    expect(() =>
      buildNativeExitReport({ code: 1, signal: null }, "built app"),
    ).toThrow(/exited abnormally with code 1/);
    expect(() =>
      buildNativeExitReport({ code: null, signal: "SIGTERM" }, "built app"),
    ).toThrow(/terminated by signal SIGTERM/);
    expect(() =>
      buildNativeExitReport({ timedOut: true }, "built app"),
    ).toThrow(/timed out/);
    expect(() =>
      buildNativeExitReport({ code: null, signal: null, error: "EPERM" }, "app"),
    ).toThrow(/could not be observed normally: EPERM/);
    expect(() => assertNormalExit({ code: null, signal: null }, "app")).toThrow(
      /exited abnormally with code unknown/,
    );
  });

  it("marks the development wrapper exit unverified and fails abnormal wrapper exits", () => {
    const report = buildDevExitReport({ code: 0, signal: null }, "Tauri dev");
    expect(report).toMatchObject({
      observed: false,
      verified: false,
      status: "unverified",
      wrapper: { code: 0, signal: null },
    });
    expect(report.reason).toMatch(/does not expose the native app process/);
    expect(() =>
      buildDevExitReport({ code: 2, signal: null }, "Tauri dev"),
    ).toThrow(/Tauri dev wrapper exited abnormally with code 2/);
    expect(() =>
      buildDevExitReport({ code: 0, signal: "SIGINT" }, "Tauri dev"),
    ).toThrow(/terminated by signal SIGINT/);
  });
});

describe("native smoke evidence paths", () => {
  it("keeps dev and built reports and logs in separate mode files", () => {
    const base = path.join(os.tmpdir(), "cheapapp-base");
    const dev = resolveRunOutputPaths(base, "dev");
    const built = resolveRunOutputPaths(base, "built");

    expect(dev.runDir).not.toBe(built.runDir);
    expect(dev.reportPath).not.toBe(built.reportPath);
    expect(dev.stdoutLog).not.toBe(built.stdoutLog);
    expect(dev.stderrLog).not.toBe(built.stderrLog);
    expect(path.basename(dev.reportPath)).toBe("dev-report.json");
    expect(path.basename(built.reportPath)).toBe("built-report.json");
    expect(path.basename(dev.stdoutLog)).toBe("dev-stdout.log");
    expect(path.basename(built.stderrLog)).toBe("built-stderr.log");
  });

  it("persists both mode reports across consecutive writes", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "cheapapp-report-test-"));
    try {
      const devPaths = resolveRunOutputPaths(root, "dev");
      const builtPaths = resolveRunOutputPaths(root, "built");
      writeJsonReport(devPaths.reportPath, { mode: "dev" });
      writeJsonReport(builtPaths.reportPath, { mode: "built" });

      expect(
        JSON.parse(readFileSync(devPaths.reportPath, "utf8")) as { mode: string },
      ).toEqual({ mode: "dev" });
      expect(
        JSON.parse(readFileSync(builtPaths.reportPath, "utf8")) as {
          mode: string;
        },
      ).toEqual({ mode: "built" });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("refuses proof output inside the repository and accepts isolated external paths", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "cheapapp-path-test-"));
    try {
      const repo = path.join(root, "repo");
      expect(assertOutsideRepository(path.join(root, "evidence"), repo)).toBe(
        path.resolve(path.join(root, "evidence")),
      );
      expect(() =>
        assertOutsideRepository(path.join(repo, "verification", "native"), repo),
      ).toThrow(/outside the repository/);
      expect(() => assertOutsideRepository(repo, repo)).toThrow(
        /outside the repository/,
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
