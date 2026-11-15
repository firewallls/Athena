/**
 * IPC Handler Module
 * Central registry for all IPC main process handlers.
 * Routes signals to appropriate manager modules.
 */

import { ipcMain, app, BrowserWindow } from 'electron';
import { IPC_SIGNALS } from '../../shared/constants';
import type { WindowManager } from './window-manager';
import type { PermissionsManager } from './permissions-manager';
import type { ProctoringManager } from './proctoring-manager';
import type { KioskManager } from './kiosk-manager';
import type { PowerManager } from './power-manager';
import type { SecurityManager } from './security-manager';
import type { HeimdallManager } from './heimdall-manager';
import type { UpdateManager } from './update-manager';
import type { SystemSettingsManager } from './system-settings-manager';
import type { ExamAccessManager } from './exam-access-manager';
import type { AppMonitor } from './app-monitor';
import type { LoggerService } from '../services/logger-service';

interface IpcHandlerDependencies {
  windowManager: WindowManager;
  permissionsManager: PermissionsManager;
  proctoringManager: ProctoringManager;
  kioskManager: KioskManager;
  powerManager: PowerManager;
  securityManager: SecurityManager;
  heimdallManager: HeimdallManager;
  updateManager: UpdateManager;
  systemSettingsManager: SystemSettingsManager;
  examAccessManager: ExamAccessManager;
  appMonitor: AppMonitor;
  logger: LoggerService;
}

export class IpcHandler {
  constructor(private deps: IpcHandlerDependencies) {}

  registerAll(): void {
    this.deps.logger.info('[IpcHandler] Registering all IPC handlers...');

    this.registerAppHandlers();
    this.registerPermissionHandlers();
    this.registerStreamHandlers();
    this.registerRecordingHandlers();
    this.registerSnapshotHandlers();
    this.registerWindowHandlers();
    this.registerPowerHandlers();
    this.registerKioskHandlers();
    this.registerSecurityHandlers();
    this.registerHeimdallHandlers();
    this.registerProctoringHandlers();
    this.registerSystemSettingsHandlers();
    this.registerExamAccessHandlers();

    this.deps.logger.info('[IpcHandler] All IPC handlers registered');
  }

  // === App Lifecycle Handlers ===
  private registerAppHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.GET_APP_VERSION, () => app.getVersion());

    ipcMain.handle(IPC_SIGNALS.RESET_ENVIRONMENT, async () => {
      this.deps.logger.info('[IpcHandler] Resetting environment');
      // Reset all manager states
    });

    ipcMain.handle(IPC_SIGNALS.RELAUNCH_APP, async () => {
      this.deps.logger.info('[IpcHandler] Relaunching app');
      app.relaunch();
      app.exit(0);
      return true;
    });

    ipcMain.handle(IPC_SIGNALS.QUIT_APP, async () => {
      this.deps.logger.info('[IpcHandler] Quit requested via IPC');
      app.quit();
    });

    ipcMain.handle(IPC_SIGNALS.GET_DEVICE_ID, () => {
      return this.deps.securityManager.getDeviceId();
    });

    ipcMain.handle(IPC_SIGNALS.GET_APP_ENTRY_START_TIME_STAMP, () => {
      return this.deps.appMonitor.getAppEntryStartTimestamp();
    });
  }

  // === Permission Handlers ===
  private registerPermissionHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.REQUEST_SCREEN_CAPTURE_PERMISSION, async () => {
      return this.deps.permissionsManager.requestScreenCapture();
    });

    ipcMain.handle(IPC_SIGNALS.REQUEST_WEB_CAM_CAPTURE_PERMISSION, async () => {
      return this.deps.permissionsManager.requestWebcamCapture();
    });

    ipcMain.handle(IPC_SIGNALS.REQUEST_FULL_SCREEN_PERMISSION, async () => {
      return this.deps.permissionsManager.requestFullScreen();
    });

    ipcMain.handle(IPC_SIGNALS.GOT_ALL_PERMISSIONS, async (_event, permissions, extra) => {
      return this.deps.permissionsManager.onAllPermissionsGranted(permissions, extra);
    });
  }

  // === Stream Handlers ===
  private registerStreamHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.GET_WEB_CAM_STREAM, async () => {
      return this.deps.proctoringManager.getWebcamStream();
    });

    ipcMain.handle(IPC_SIGNALS.GET_AUDIO_STREAM, async () => {
      return this.deps.proctoringManager.getAudioStream();
    });

    ipcMain.handle(IPC_SIGNALS.GET_SCREEN_STREAM, async () => {
      return this.deps.proctoringManager.getScreenStream();
    });
  }

  // === Recording Handlers ===
  private registerRecordingHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.START_WEB_CAM_RECORDING, async () => {
      return this.deps.proctoringManager.startWebcamRecording();
    });

    ipcMain.handle(IPC_SIGNALS.STOP_WEB_CAM_RECORDING, async () => {
      return this.deps.proctoringManager.stopWebcamRecording();
    });

    ipcMain.handle(IPC_SIGNALS.START_SCREEN_SHARE_RECORDING, async (_event, config) => {
      return this.deps.proctoringManager.startScreenShareRecording(config);
    });

    ipcMain.handle(IPC_SIGNALS.STOP_SCREEN_SHARE_RECORDING, async () => {
      return this.deps.proctoringManager.stopScreenShareRecording();
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_SCREEN_SHARE_RECORDING_STARTED, async (_event, data) => {
      return this.deps.proctoringManager.isScreenShareRecordingStarted(data);
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_WEB_CAM_RECORDING_STARTED, async (_event, data) => {
      return this.deps.proctoringManager.isWebcamRecordingStarted(data);
    });
  }

  // === Snapshot Handlers ===
  private registerSnapshotHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.START_WEB_CAM_SNAPSHOT, async (_event, config) => {
      return this.deps.proctoringManager.startWebcamSnapshot(config);
    });

    ipcMain.handle(IPC_SIGNALS.STOP_WEB_CAM_SNAPSHOT, async () => {
      return this.deps.proctoringManager.stopWebcamSnapshot();
    });

    ipcMain.handle(IPC_SIGNALS.START_SCREEN_SHARE_SNAPSHOT, async (_event, config) => {
      return this.deps.proctoringManager.startScreenShareSnapshot(config);
    });

    ipcMain.handle(IPC_SIGNALS.STOP_SCREEN_SHARE_SNAPSHOT, async () => {
      return this.deps.proctoringManager.stopScreenShareSnapshot();
    });

    ipcMain.handle(IPC_SIGNALS.CAPTURE_AND_SEND_SCREEN_SHARE_SNAPSHOT, async (_event, config) => {
      return this.deps.proctoringManager.captureAndSendScreenShareSnapshot(config);
    });

    ipcMain.handle(IPC_SIGNALS.CAPTURE_AND_SEND_WEB_CAM_SNAPSHOT, async (_event, config) => {
      return this.deps.proctoringManager.captureAndSendWebcamSnapshot(config);
    });
  }

  // === Window & Display Handlers ===
  private registerWindowHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.START_FULL_SCREEN, async () => {
      this.deps.windowManager.setFullScreen(true);
    });

    ipcMain.handle(IPC_SIGNALS.STOP_FULL_SCREEN, async () => {
      this.deps.windowManager.setFullScreen(false);
    });

    ipcMain.handle(IPC_SIGNALS.GET_FULL_SCREEN_STATE, async () => {
      return this.deps.windowManager.isFullScreen();
    });

    ipcMain.handle(IPC_SIGNALS.FORCE_FOCUS, async () => {
      this.deps.windowManager.forceFocus();
    });
  }

  // === Power Management Handlers ===
  private registerPowerHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.START_WAKE_LOCK, async () => {
      return this.deps.powerManager.startWakeLock();
    });

    ipcMain.handle(IPC_SIGNALS.STOP_WAKE_LOCK, async (_event, reason) => {
      return this.deps.powerManager.stopWakeLock(reason);
    });

    ipcMain.handle(IPC_SIGNALS.GET_WAKE_LOCK_STATE, async () => {
      return this.deps.powerManager.isWakeLockActive();
    });
  }

  // === Kiosk Mode Handlers ===
  private registerKioskHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.ENABLE_KIOSK_MODE, async () => {
      this.deps.kioskManager.enable(this.deps.windowManager);
    });

    ipcMain.handle(IPC_SIGNALS.DISABLE_KIOSK_MODE, async () => {
      this.deps.kioskManager.disable(this.deps.windowManager);
    });

    ipcMain.handle(IPC_SIGNALS.GET_KIOSK_MODE_STATE, async () => {
      return this.deps.kioskManager.isEnabled();
    });
  }

  // === Security Handlers ===
  private registerSecurityHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.GET_RUNNING_RESTRICTED_APPLICATIONS, async () => {
      return this.deps.securityManager.getRunningRestrictedApplications();
    });

    ipcMain.handle(IPC_SIGNALS.CLOSE_RESTRICTED_APPLICATIONS, async () => {
      return this.deps.securityManager.closeRestrictedApplications();
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_RESTRICTED_APPLICATIONS, async () => {
      return this.deps.securityManager.checkRestrictedApplications();
    });

    ipcMain.handle(IPC_SIGNALS.LIST_RUNNING_APPLICATIONS, async () => {
      return this.deps.securityManager.listRunningApplications();
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_REMOTE_ACCESS, async () => {
      return this.deps.securityManager.checkRemoteAccess();
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_DEVICE_GATES, async (_event, config) => {
      return this.deps.securityManager.checkDeviceGates(config);
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_ENCRYPTED_DNS, async () => {
      return this.deps.securityManager.checkEncryptedDns();
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_START_GATES, async () => {
      return this.deps.securityManager.checkStartGates();
    });

    ipcMain.handle(IPC_SIGNALS.HELD_NOTICE_ACTION, async (_event, action) => {
      return this.deps.securityManager.handleHeldNoticeAction(action);
    });
  }

  // === Heimdall Handlers ===
  private registerHeimdallHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.CHECK_HEIMDALL_INSTALLED, async () => {
      return this.deps.heimdallManager.isInstalled();
    });

    ipcMain.handle(IPC_SIGNALS.DOWNLOAD_HEIMDALL, async (_event, url) => {
      return this.deps.heimdallManager.download(url);
    });

    ipcMain.handle(IPC_SIGNALS.OPEN_HEIMDALL, async (_event, args) => {
      return this.deps.heimdallManager.open(args);
    });

    ipcMain.handle(IPC_SIGNALS.GET_HEIMDALL_STATUS, async () => {
      return this.deps.heimdallManager.getStatus();
    });

    ipcMain.handle(IPC_SIGNALS.GET_HEIMDALL_RECONNECT, async () => {
      return this.deps.heimdallManager.getReconnectState();
    });
  }

  // === Proctoring Handlers ===
  private registerProctoringHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.STOP_PROCTORING, async () => {
      return this.deps.proctoringManager.stopProctoring();
    });

    ipcMain.handle(IPC_SIGNALS.SEND_EXAM_MAPPING_DETAILS, async (_event, details) => {
      return this.deps.proctoringManager.setExamMappingDetails(details);
    });

    ipcMain.on(IPC_SIGNALS.DATA_UPLOAD_CONFIG, (_event, config) => {
      this.deps.proctoringManager.setDataUploadConfig(config);
    });

    ipcMain.on(IPC_SIGNALS.LOG_PROCTORING_EVENT, (_event, event) => {
      this.deps.proctoringManager.logEvent(event);
    });

    ipcMain.on(IPC_SIGNALS.SEND_PROCTORED_LOG_TRANSPARENT_DATA_FOR_HEIMDALL, (_event, data) => {
      this.deps.heimdallManager.sendProctoredLogData(data);
    });
  }

  // === System Settings Handlers ===
  private registerSystemSettingsHandlers(): void {
    ipcMain.on(IPC_SIGNALS.OPEN_SIRI_SETTINGS, () => {
      this.deps.systemSettingsManager.openSiri();
    });

    ipcMain.on(IPC_SIGNALS.OPEN_SYSTEM_EVENTS_SETTINGS, () => {
      this.deps.systemSettingsManager.openSystemEvents();
    });

    ipcMain.on(IPC_SIGNALS.OPEN_STORAGE_SETTINGS, () => {
      this.deps.systemSettingsManager.openStorage();
    });

    ipcMain.on(IPC_SIGNALS.OPEN_SHARING_SETTINGS, () => {
      this.deps.systemSettingsManager.openSharing();
    });

    ipcMain.on(IPC_SIGNALS.OPEN_BLUETOOTH_SETTINGS, () => {
      this.deps.systemSettingsManager.openBluetooth();
    });

    ipcMain.on(IPC_SIGNALS.OPEN_ENCRYPTED_DNS_SETTINGS, (_event, pane) => {
      this.deps.systemSettingsManager.openEncryptedDns(pane);
    });

    ipcMain.on(IPC_SIGNALS.OPEN_START_GATE_SETTINGS, (_event, pane) => {
      this.deps.systemSettingsManager.openStartGate(pane);
    });

    ipcMain.on(IPC_SIGNALS.OPEN_LOGIN_ITEMS_SETTINGS, (_event, data) => {
      this.deps.systemSettingsManager.openLoginItems(data);
    });

    ipcMain.handle(IPC_SIGNALS.OPEN_SHUTDOWN_SETTINGS, () => {
      this.deps.systemSettingsManager.openShutdown();
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_SIRI_ENABLED, async () => {
      return this.deps.systemSettingsManager.isSiriEnabled();
    });

    ipcMain.handle(IPC_SIGNALS.CHECK_SYSTEM_EVENTS_ENABLED, async () => {
      return this.deps.systemSettingsManager.isSystemEventsEnabled();
    });

    ipcMain.handle(IPC_SIGNALS.SKIP_LOW_STORAGE_CHECK, async () => {
      return this.deps.systemSettingsManager.skipLowStorageCheck();
    });

    ipcMain.handle(IPC_SIGNALS.RECHECK_LOW_STORAGE, async () => {
      return this.deps.systemSettingsManager.recheckLowStorage();
    });
  }

  // === Exam Access Handlers ===
  private registerExamAccessHandlers(): void {
    ipcMain.handle(IPC_SIGNALS.GET_EXAM_ACCESS_STATE, () => {
      return this.deps.examAccessManager.getState();
    });

    ipcMain.handle(IPC_SIGNALS.CANCEL_EXAM_ACCESS_REQUEST, () => {
      return this.deps.examAccessManager.cancel();
    });

    ipcMain.handle(IPC_SIGNALS.REDEEM_EXAM_ACCESS_CODE, async (_event, code) => {
      return this.deps.examAccessManager.redeemCode(code);
    });

    ipcMain.handle(IPC_SIGNALS.RENEW_EXAM_ACCESS_REQUEST, () => {
      return this.deps.examAccessManager.newRequest();
    });

    ipcMain.handle(IPC_SIGNALS.RETRY_EXAM_ACCESS_REQUEST, () => {
      return this.deps.examAccessManager.retry();
    });

    ipcMain.on(IPC_SIGNALS.ACK_EXAM_ACCESS_GRANTED, () => {
      this.deps.examAccessManager.ackAccessGranted();
    });
  }
}
