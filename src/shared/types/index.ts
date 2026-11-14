/**
 * Shared type definitions used by both main and renderer processes.
 */

// === Proctoring Types ===

export interface ProctoringConfig {
  webcamEnabled: boolean;
  screenShareEnabled: boolean;
  snapshotInterval: number;
  recordingEnabled: boolean;
}

export interface ProctoringEvent {
  type: string;
  timestamp: number;
  data?: Record<string, unknown>;
}

export interface DataUploadConfig {
  endpoint: string;
  authToken: string;
  batchSize?: number;
}

// === Exam Types ===

export type ExamAccessState =
  | { status: 'idle' }
  | { status: 'requesting' }
  | { status: 'granted'; code?: string }
  | { status: 'denied'; reason?: string }
  | { status: 'expired' };

export interface ExamMappingDetails {
  examId: string;
  userId: string;
  sessionId: string;
  [key: string]: unknown;
}

// === Device & Security Types ===

export interface DeviceGateResult {
  outcome: 'pass' | 'block' | 'report_only' | 'exempt' | 'unverified';
  found: string[];
  allowed: string[];
}

export interface RestrictedApplication {
  pid: number;
  name: string;
  bundleId?: string;
  execPath?: string;
}

export interface RunningProcess {
  pid: number;
  ppid?: number;
  name: string;
  execPath?: string;
  bundleId?: string | null;
  activationPolicy?: number;
  isSystem?: boolean;
}

// === Heimdall Types ===

export interface HeimdallPeerInfo {
  pid: number;
  execPath?: string | null;
  bundlePath?: string | null;
  location: 'applications' | 'translocated' | 'other' | 'unknown';
  bundleId?: string | null;
  parent?: RunningProcess;
  translocatedFrom?: string | null;
}

export type HeimdallStatus = boolean;

// === Update Types ===

export interface UpdateInfo {
  version: string;
  releaseDate?: string;
  releaseNotes?: string;
}

export interface UpdateProgress {
  percent: number;
  bytesPerSecond: number;
  total: number;
  transferred: number;
}

export interface UpdateSkipNotice {
  problem: string;
  detail?: string;
  [key: string]: unknown;
}

// === Window Types ===

export interface WindowMessage {
  messageID: string;
  data: unknown;
}

// === IPC Bridge (exposed to renderer via contextBridge) ===

export interface ElectronAPI {
  isRunningInNewtonAthena: () => Promise<boolean>;
  getElectronAppVersion: () => Promise<string>;
  checkIsHeimdallInstalled: () => Promise<boolean>;

  permissions: {
    requestScreenCapturePermission: () => Promise<boolean>;
    requestWebcamCapturePermission: () => Promise<boolean>;
    requestFullScreenPermission: () => Promise<boolean>;
  };

  streams: {
    getWebcamStream: () => Promise<unknown>;
    getAudioStream: () => Promise<unknown>;
    getScreenStream: () => Promise<unknown>;
  };

  actions: {
    restEnvironment: () => Promise<void>;
    startWebCamRecording: () => Promise<void>;
    stopWebCamRecording: () => Promise<void>;
    startScreenShareRecording: (config?: unknown) => Promise<void>;
    stopScreenShareRecording: () => Promise<void>;
    startWebCamSnapshot: (config?: unknown) => Promise<void>;
    stopWebCamSnapshot: () => Promise<void>;
    startScreenShareSnapshot: (config?: unknown) => Promise<void>;
    stopScreenShareSnapshot: () => Promise<void>;
    startFullScreen: () => Promise<void>;
    stopFullScreen: () => Promise<void>;
    startWakeLock: () => Promise<void>;
    stopWakeLock: (reason?: string) => Promise<void>;
    stopProctoring: () => Promise<void>;
    sendExamMappingDetails: (details: ExamMappingDetails) => Promise<void>;
    enableKioskMode: () => Promise<void>;
    disableKioskMode: () => Promise<void>;
    captureAndSendSnapshot: (config?: unknown) => Promise<void>;
    captureAndSendWebCamSnapshot: (config?: unknown) => Promise<void>;
    forceFocus: () => Promise<void>;
    openShutdownSettings: () => Promise<void>;
    closeRestrictedApplications: () => Promise<void>;
    checkRestrictedApplications: () => Promise<unknown>;
    listRunningApplications: () => Promise<RestrictedApplication[]>;
    onHeimdallStatusChange: (callback: (status: HeimdallStatus) => void) => void;
    onHeimdallReconnect: (callback: (data: unknown) => void) => void;
    onHeimdallPeerAuthFailed: (callback: () => void) => void;
    openHeimdall: (args?: unknown) => Promise<void>;
    sendFileUploadConfig: (config: DataUploadConfig) => void;
    logProctoringEvent: (event: ProctoringEvent) => void;
    downloadHeimdall: (url?: string) => Promise<void>;
    sendProctoredLogTransportDataForHeimdall: (data: unknown) => void;
    openSiriSettings: () => void;
    openStorageSettings: () => void;
    openSharingSettings: () => void;
    openBluetoothSettings: () => void;
    openEncryptedDnsSettings: (pane?: string) => void;
    openStartGateSettings: (pane?: string) => void;
    openLoginItemsSettings: (data?: unknown) => void;
    skipLowStorageAndContinue: () => Promise<void>;
    recheckLowStorage: () => Promise<void>;
    openSystemEventsSettings: () => void;
    relaunchApp: () => Promise<boolean>;
    gotAllPermissions: (permissions: unknown, extra?: unknown) => Promise<void>;
    quitApp: () => Promise<void>;
    heldNoticeAction: (action: unknown) => Promise<void>;
  };

  states: {
    isFullScreen: () => Promise<boolean>;
    isWakeLock: () => Promise<boolean>;
    isScreenShareRecordingStarted: (data?: unknown) => Promise<boolean>;
    isWebCamRecordingStarted: (data?: unknown) => Promise<boolean>;
    getKioskModeState: () => Promise<boolean>;
    getRunningRestrictedApplications: () => Promise<RestrictedApplication[]>;
    isSiriEnabled: () => Promise<boolean>;
    checkRemoteAccess: () => Promise<unknown>;
    checkDeviceGates: (config?: unknown) => Promise<DeviceGateResult>;
    checkEncryptedDns: () => Promise<unknown>;
    checkStartGates: () => Promise<unknown>;
    isSystemEventsEnabled: () => Promise<boolean>;
    getAppEntryStartTimestamp: () => Promise<number>;
  };

  listener: {
    webCamSnapshotRecordingStatusChanged: (ctx: unknown, cb: (data: unknown) => void) => Promise<string>;
    screenSharePermissionChanged: (ctx: unknown, cb: (data: unknown) => void) => Promise<string>;
    screenShareRecordingStatusChanged: (ctx: unknown, cb: (data: unknown) => void) => Promise<string>;
    isPageFocusedChanged: (cb: (focused: boolean) => void) => Promise<string>;
    isPageVisibilityChanged: (cb: (visible: boolean) => void) => Promise<string>;
    isFullScreenChanged: (cb: (fullscreen: boolean) => void) => Promise<string>;
    removeListener: (channel: string, handler: (...args: unknown[]) => void) => Promise<() => void>;
    illegalKeysCombinationDetected: (cb: (data: unknown) => void) => () => void;
    playgroundInputBlocked: (cb: (data: unknown) => void) => () => void;
    examSwitchRefused: (cb: (data: unknown) => void) => () => void;
    kioskModeChanged: (cb: (enabled: boolean) => void) => Promise<string>;
    getUserInfo: (cb: (info: unknown) => void) => () => void;
    onLockScreenDetected: (cb: () => void) => () => void;
  };

  getDeviceId: () => Promise<string>;

  examAccess: {
    getState: () => Promise<ExamAccessState>;
    onState: (cb: (state: ExamAccessState) => void) => () => void;
    cancel: () => Promise<void>;
    redeemCode: (code: string) => Promise<void>;
    newRequest: () => Promise<void>;
    retry: () => Promise<void>;
    onAccessGranted: (cb: (data: unknown) => void) => () => void;
    ackAccessGranted: () => void;
  };
}

export interface ElectronRendererAPI {
  onStartScreenShareRecording: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onStopScreenShareRecording: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onStartScreenShareSnapshot: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onStopScreenSnapshot: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onCaptureAndSendScreenShareSnapshot: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onCheckScreenSharePermissionGranted: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onScreenSharePermissionChanged: (status: unknown) => void;
  onStartWebCamRecording: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onStopWebCamRecording: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onStartWebCamSnapshot: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onStopWebCamSnapshot: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onCaptureAndSendWebCamSnapshot: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onGetWebCamStream: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onCheckWebCamRecordingStarted: (handler: (data: unknown) => Promise<unknown>) => () => void;
  onWebCamPermissionStatusChanged: (status: unknown) => void;
  sendMessageToMain: (message: WindowMessage) => void;
  checkForUpdates: () => Promise<unknown>;
  getUpdateSkipNotice: () => Promise<UpdateSkipNotice | null>;
  onUpdateDownloadingProgress: (cb: (progress: UpdateProgress) => void) => () => void;
  onUpdateError: (cb: (error: unknown) => void) => () => void;
}

// Augment the Window interface for the renderer
declare global {
  interface Window {
    electron: ElectronAPI;
    electronRendererAPI: ElectronRendererAPI;
  }
}
