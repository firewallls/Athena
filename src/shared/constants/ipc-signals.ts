/**
 * IPC Communication Signals
 * Shared between main process and renderer via preload bridge.
 * These are the channel names used for Electron IPC.
 */

export const IPC_SIGNALS = {
  // === Permissions ===
  REQUEST_SCREEN_CAPTURE_PERMISSION: 'request-screen-capture-permission',
  REQUEST_WEB_CAM_CAPTURE_PERMISSION: 'request-webcam-capture-permission',
  REQUEST_FULL_SCREEN_PERMISSION: 'request-full-screen-permission',

  // === Streams ===
  GET_WEB_CAM_STREAM: 'get-webcam-stream',
  GET_AUDIO_STREAM: 'get-audio-stream',
  GET_SCREEN_STREAM: 'get-screen-stream',

  // === Recording Controls ===
  START_WEB_CAM_RECORDING: 'start-webcam-recording',
  STOP_WEB_CAM_RECORDING: 'stop-webcam-recording',
  START_SCREEN_SHARE_RECORDING: 'start-screen-share-recording',
  STOP_SCREEN_SHARE_RECORDING: 'stop-screen-share-recording',

  // === Snapshots ===
  START_WEB_CAM_SNAPSHOT: 'start-webcam-snapshot',
  STOP_WEB_CAM_SNAPSHOT: 'stop-webcam-snapshot',
  START_SCREEN_SHARE_SNAPSHOT: 'start-screen-share-snapshot',
  STOP_SCREEN_SHARE_SNAPSHOT: 'stop-screen-share-snapshot',
  CAPTURE_AND_SEND_SCREEN_SHARE_SNAPSHOT: 'capture-and-send-screen-share-snapshot',
  CAPTURE_AND_SEND_WEB_CAM_SNAPSHOT: 'capture-and-send-web-cam-snapshot',

  // === Window & Display ===
  BROWSER_WINDOWS_MESSAGE: 'browser-windows-message',
  START_FULL_SCREEN: 'start-full-screen',
  STOP_FULL_SCREEN: 'stop-full-screen',
  FORCE_FOCUS: 'force-focus',

  // === Power Management ===
  START_WAKE_LOCK: 'start-wake-lock',
  STOP_WAKE_LOCK: 'stop-wake-lock',

  // === Kiosk Mode ===
  ENABLE_KIOSK_MODE: 'enable-kiosk-mode',
  DISABLE_KIOSK_MODE: 'disable-kiosk-mode',
  GET_KIOSK_MODE_STATE: 'get-kiosk-mode-state',

  // === App Lifecycle ===
  RESET_ENVIRONMENT: 'reset-environment',
  GET_APP_VERSION: 'get-app-version',
  RELAUNCH_APP: 'relaunch-app',
  QUIT_APP: 'quit-app',

  // === Application Monitoring ===
  GET_RUNNING_RESTRICTED_APPLICATIONS: 'get-running-restricted-applications',
  CLOSE_RESTRICTED_APPLICATIONS: 'close-restricted-applications',
  CHECK_RESTRICTED_APPLICATIONS: 'check-restricted-applications',
  LIST_RUNNING_APPLICATIONS: 'list-running-applications',

  // === User Info ===
  GET_USER_INFO: 'get-user-info',
  USER_INFO_FETCHED: 'user-info-fetched',
  GET_DEVICE_ID: 'get-device-id',
  GET_APP_ENTRY_START_TIME_STAMP: 'get-app-entry-start-timestamp',

  // === Heimdall Integration ===
  DOWNLOAD_HEIMDALL: 'download-heimdall',
  CHECK_HEIMDALL_INSTALLED: 'check-heimdall-installed',
  OPEN_HEIMDALL: 'open-heimdall',
  ON_HEIMDALL_STATUS_CHANGE: 'on-heimdall-status-changed',
  GET_HEIMDALL_STATUS: 'get-heimdall-status',
  ON_HEIMDALL_RECONNECT: 'on-heimdall-reconnect',
  GET_HEIMDALL_RECONNECT: 'get-heimdall-reconnect',
  ON_HEIMDALL_PEER_AUTH_FAILED: 'on-heimdall-peer-auth-failed',
  SEND_PROCTORED_LOG_TRANSPARENT_DATA_FOR_HEIMDALL: 'send-proctored-log-transparent-data-for-heimdall',

  // === Proctoring Events ===
  GOT_ALL_PERMISSIONS: 'got-all-permissions-given',
  LOG_PROCTORING_EVENT: 'log-proctoring-event',
  STOP_PROCTORING: 'stop-proctoring',
  DATA_UPLOAD_CONFIG: 'data-upload-config',
  SEND_EXAM_MAPPING_DETAILS: 'send-exam-mapping-details',

  // === Permission Status Changes (Events) ===
  WEB_CAM_PERMISSION_STATUS_CHANGED: 'webcam-recording-status-changed',
  SCREEN_CAPTURE_PERMISSION_STATUS_CHANGED: 'screen-capture-recording-status-changed',

  // === Page State Changes (Events) ===
  PAGE_FOCUS_CHANGED: 'page-focus-changed',
  PAGE_VISIBILITY_CHANGED: 'page-visibility-changed',
  PAGE_FULLSCREEN_CHANGED: 'page-fullscreen-changed',
  WAKE_LOCK_CHANGED: 'wake-lock-changed',
  KIOSK_MODE_CHANGED: 'kiosk-mode-changed',

  // === State Queries ===
  GET_FULL_SCREEN_STATE: 'get-full-screen-state',
  GET_WAKE_LOCK_STATE: 'get-wake-lock-state',
  CHECK_SCREEN_SHARE_RECORDING_STARTED: 'check-screen-share-recording-started',
  CHECK_WEB_CAM_RECORDING_STARTED: 'check-webcam-recording-started',

  // === Security Checks ===
  ILLEGAL_KEYS_COMBINATION_DETECTED: 'illegal-keys-combination-detected',
  PLAYGROUND_INPUT_BLOCKED: 'playground-input-blocked',
  EXAM_SWITCH_REFUSED: 'exam-switch-refused',
  EXAM_SWITCH_REFUSED_PENDING: 'exam-switch-refused-pending',
  LOCK_SCREEN_DETECTED: 'lock-screen-detected',

  // === macOS System Settings ===
  OPEN_SIRI_SETTINGS: 'open-siri-settings',
  CHECK_SIRI_ENABLED: 'check-siri-enabled',
  OPEN_SYSTEM_EVENTS_SETTINGS: 'open-system-events-settings',
  CHECK_SYSTEM_EVENTS_ENABLED: 'check-system-events-enabled',
  OPEN_SHUTDOWN_SETTINGS: 'open-shutdown-settings',
  OPEN_STORAGE_SETTINGS: 'open-storage-settings',
  OPEN_LOGIN_ITEMS_SETTINGS: 'open-login-items-settings',
  SKIP_LOW_STORAGE_CHECK: 'skip-low-storage-check',
  RECHECK_LOW_STORAGE: 'recheck-low-storage',
  OPEN_SHARING_SETTINGS: 'open-sharing-settings',
  CHECK_REMOTE_ACCESS: 'check-remote-access',
  CHECK_DEVICE_GATES: 'check-device-gates',
  OPEN_BLUETOOTH_SETTINGS: 'open-bluetooth-settings',
  OPEN_ENCRYPTED_DNS_SETTINGS: 'open-encrypted-dns-settings',
  CHECK_ENCRYPTED_DNS: 'check-encrypted-dns',
  OPEN_START_GATE_SETTINGS: 'open-start-gate-settings',
  CHECK_START_GATES: 'check-start-gates',

  // === Held Notice ===
  HELD_NOTICE_ACTION: 'held-notice-action',

  // === Exam Access ===
  GET_EXAM_ACCESS_STATE: 'get-exam-access-state',
  ON_EXAM_ACCESS_STATE: 'on-exam-access-state',
  CANCEL_EXAM_ACCESS_REQUEST: 'cancel-exam-access-request',
  REDEEM_EXAM_ACCESS_CODE: 'redeem-exam-access-code',
  RENEW_EXAM_ACCESS_REQUEST: 'renew-exam-access-request',
  RETRY_EXAM_ACCESS_REQUEST: 'retry-exam-access-request',
  ON_EXAM_ACCESS_GRANTED: 'on-exam-access-granted',
  ACK_EXAM_ACCESS_GRANTED: 'ack-exam-access-granted',
} as const;

/**
 * IPC signals used for main-to-renderer communication
 * (renderer process listens, main process sends)
 */
export const IPC_RENDERER_SIGNALS = {
  START_SCREEN_SHARE_RECORDING: 'start-screen-share-recording',
  STOP_SCREEN_SHARE_RECORDING: 'stop-screen-share-recording',
  START_SCREEN_SHARE_SNAPSHOT: 'start-screen-share-snapshot',
  STOP_SCREEN_SHARE_SNAPSHOT: 'stop-screen-share-snapshot',
  START_WEB_CAM_RECORDING: 'start-webcam-recording',
  STOP_WEB_CAM_RECORDING: 'stop-webcam-recording',
  START_WEB_CAM_SNAPSHOT: 'start-webcam-snapshot',
  STOP_WEB_CAM_SNAPSHOT: 'stop-webcam-snapshot',
  GET_WEB_CAM_STREAM: 'get-webcam-stream',
  SEND_MESSAGE_TO_MAIN: 'send-message-to-main',
  CAPTURE_AND_SEND_SCREEN_SHARE_SNAPSHOT: 'capture-and-send-screen-share-snapshot',
  CAPTURE_AND_SEND_WEB_CAM_SNAPSHOT: 'capture-and-send-web-cam-snapshot',
  CHECK_SCREEN_SHARE_RECORDING_STARTED: 'check-screen-share-recording-started',
  CHECK_WEB_CAM_RECORDING_STARTED: 'check-webcam-recording-started',
  SCREEN_SHARE_PERMISSION_STATUS_CHANGED: 'screen-share-permission-status-changed',
  WEB_CAM_PERMISSION_STATUS_CHANGED: 'webcam-permission-status-changed',
  CHECK_FOR_UPDATES: 'check-for-updates',
  GET_UPDATE_SKIP_NOTICE: 'get-update-skip-notice',
  UPDATE_DOWNLOADING_PROGRESS: 'update-downloading-progress',
  UPDATE_ERROR_FAILED: 'update-error-failed',
} as const;

export type IpcSignalKey = keyof typeof IPC_SIGNALS;
export type IpcSignalValue = (typeof IPC_SIGNALS)[IpcSignalKey];
export type IpcRendererSignalKey = keyof typeof IPC_RENDERER_SIGNALS;
export type IpcRendererSignalValue = (typeof IPC_RENDERER_SIGNALS)[IpcRendererSignalKey];
