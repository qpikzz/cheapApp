export type SmokeMode = "dev" | "built";

export declare const RUN_MODE_ORIGINS: Readonly<Record<SmokeMode, string>>;

export interface RuntimeHelperSignature {
  className: string;
  title: string;
  ownerHandle: number;
  left: number;
  top: number;
  width: number;
  height: number;
  style: number;
  exStyle: number;
}

export declare const RUNTIME_HELPER_SIGNATURE: Readonly<RuntimeHelperSignature>;

export interface NativeWindowRecord {
  handle: number;
  processId: number;
  visible: boolean;
  title: string;
  className: string;
  ownerHandle: number;
  left: number;
  top: number;
  width: number;
  height: number;
  style: number;
  exStyle: number;
  showCommand: number;
}

export interface WindowSelectionDiagnostics {
  totalWindowCount: number;
  visibleWindowCount: number;
  hiddenWindowCount: number;
  appWindowCount: number;
  helperWindowCount: number;
  unknownWindowCount: number;
  pendingTitleWindowCount: number;
  windows: NativeWindowRecord[];
}

export interface WindowSelectionSuccess {
  ok: true;
  window: NativeWindowRecord;
  helpers: NativeWindowRecord[];
  diagnostics: WindowSelectionDiagnostics;
}

export interface WindowSelectionFailure {
  ok: false;
  code: string;
  message: string;
  diagnostics: WindowSelectionDiagnostics;
}

export type WindowSelection = WindowSelectionSuccess | WindowSelectionFailure;

export interface ExitInfo {
  code?: number | null;
  signal?: string | null;
  error?: string;
  timedOut?: boolean;
}

export interface PageTarget {
  id: string;
  type: string;
  url: string;
  webSocketDebuggerUrl: string;
}

export interface TargetSelectionSuccess {
  ok: true;
  target: PageTarget;
}

export interface TargetSelectionFailure {
  ok: false;
  code: string;
  message: string;
}

export type TargetSelection = TargetSelectionSuccess | TargetSelectionFailure;

export interface OwnedPidSuccess {
  ok: true;
  pid: number;
}

export interface OwnedPidFailure {
  ok: false;
  code: string;
  message: string;
}

export type OwnedPidSelection = OwnedPidSuccess | OwnedPidFailure;

export interface NativeExitReport {
  observed: boolean;
  verified: boolean;
  status: string;
  code: number | null;
  signal: string | null;
}

export interface DevExitReport {
  observed: boolean;
  verified: boolean;
  status: string;
  wrapper: { code: number | null; signal: string | null };
  reason: string;
}

export interface RunOutputPaths {
  runDir: string;
  reportPath: string;
  stdoutLog: string;
  stderrLog: string;
}

export declare function expectedOriginForMode(mode: string): string;
export declare function normalizePort(port: unknown): number;
export declare function isPortAvailable(port: unknown, host?: string): Promise<boolean>;
export declare function selectDebugPort(explicitPort?: unknown): Promise<number>;
export declare function isTcpPortOpen(
  port: unknown,
  host?: string,
  timeoutMs?: number,
): Promise<boolean>;
export declare function selectOwnedAppWindow(
  rawWindows: unknown,
  expectedPid: number,
  expectedHandle?: number | null,
): WindowSelection;
export declare function selectSinglePageTarget(
  rawTargets: unknown,
  expectedOrigin: string,
  debugPort: unknown,
): TargetSelection;
export declare function waitForDebugTarget(options: {
  port: unknown;
  expectedOrigin: string;
  timeoutMs: number;
  fetchImpl?: typeof fetch;
  sleepFn?: (ms: number) => Promise<unknown>;
  nowFn?: () => number;
}): Promise<PageTarget>;
export declare function assertTargetIdentity(options: {
  port: unknown;
  expectedOrigin: string;
  targetId: string;
  stage: string;
  fetchImpl?: typeof fetch;
}): Promise<PageTarget>;
export declare function selectUniqueOwnedPid(
  processIds: unknown,
  label: string,
): OwnedPidSelection;
export declare function waitForOwnedCheapAppPid(options: {
  rootPid: number;
  timeoutMs: number;
  listOwnedFn: (
    rootPid: number,
  ) => readonly number[] | PromiseLike<readonly number[]>;
  label?: string;
  sleepFn?: (ms: number) => Promise<unknown>;
  nowFn?: () => number;
}): Promise<number>;
export declare function awaitProcessExit(
  exitPromise: Promise<ExitInfo> | ExitInfo,
  timeoutMs: number,
  label: string,
): Promise<ExitInfo>;
export declare function assertNormalExit(
  exitInfo: unknown,
  label: string,
): { code: number; signal: null };
export declare function buildNativeExitReport(
  exitInfo: unknown,
  label: string,
): NativeExitReport;
export declare function buildDevExitReport(
  wrapperExitInfo: unknown,
  label: string,
): DevExitReport;
export declare function assertNoOwnedProcesses(
  remainingIds: unknown,
  label: string,
): true;
export declare function assertOutsideRepository(
  outputDir: string,
  repoRoot: string,
): string;
export declare function resolveRunOutputPaths(
  baseOutDir: string,
  mode: string,
): RunOutputPaths;
export declare function writeJsonReport(filePath: string, value: unknown): void;
