import { app, BrowserWindow, ipcMain, session, shell } from 'electron';
import type { IpcMainInvokeEvent } from 'electron';
import path from 'path';
import { DemoStore } from './demo-store';
import { DEMO_IPC } from '../shared/types/demo';

let mainWindow: BrowserWindow | null = null;
let demoStore: DemoStore;

function registerBackend(): void {
  ipcMain.handle(DEMO_IPC.GET_DASHBOARD, () => demoStore.getDashboard());
  ipcMain.handle(DEMO_IPC.GET_ATTEMPT, (_event, attemptId: unknown) =>
    demoStore.getAttempt(requireString(attemptId, 'Attempt id')),
  );
  ipcMain.handle(DEMO_IPC.START_ATTEMPT, (_event, examId: unknown) =>
    demoStore.startAttempt(requireString(examId, 'Exam id')),
  );
  ipcMain.handle(DEMO_IPC.SAVE_ANSWER, (_event, attemptId: unknown, questionId: unknown, answerIndex: unknown) =>
    demoStore.saveAnswer(
      requireString(attemptId, 'Attempt id'),
      requireString(questionId, 'Question id'),
      answerIndex,
    ),
  );
  ipcMain.handle(DEMO_IPC.SUBMIT_ATTEMPT, (_event, attemptId: unknown) =>
    demoStore.submitAttempt(requireString(attemptId, 'Attempt id')),
  );
  ipcMain.handle(DEMO_IPC.SET_FULLSCREEN, (event, enabled: unknown) => {
    const window = mainWindow;
    if (
      !window ||
      event.sender !== window.webContents ||
      event.senderFrame !== event.sender.mainFrame
    ) {
      throw new Error('This action can only be requested by the main application window.');
    }
    if (typeof enabled !== 'boolean') {
      throw new TypeError('Fullscreen state must be a boolean.');
    }
    window.setFullScreen(enabled);
  });
  ipcMain.handle(DEMO_IPC.SAVE_CAMERA_SNAPSHOT, (event, attemptId: unknown, dataUrl: unknown) => {
    assertMainWindowSender(event);
    return demoStore.saveCameraSnapshot(requireString(attemptId, 'Attempt id'), dataUrl);
  });
  ipcMain.handle(DEMO_IPC.OPEN_CAMERA_CAPTURE_FOLDER, async (event) => {
    assertMainWindowSender(event);
    demoStore.ensureCameraCaptureDirectory();
    const error = await shell.openPath(demoStore.cameraCaptureDirectory);
    if (error) throw new Error(`Could not open the camera capture folder: ${error}`);
  });
}

function assertMainWindowSender(event: IpcMainInvokeEvent): void {
  if (
    event.sender !== mainWindow?.webContents ||
    event.senderFrame !== event.sender.mainFrame
  ) {
    throw new Error('This action can only be requested by the main application window.');
  }
}

function requireString(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`${label} must be a non-empty string`);
  }
  return value;
}

async function createWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 640,
    show: false,
    backgroundColor: '#f5f6fa',
    webPreferences: {
      preload: path.join(__dirname, '..', '..', 'preload', 'preload', 'index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event) => event.preventDefault());
  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  if (process.env.NODE_ENV === 'development') {
    await mainWindow.loadURL('http://localhost:9080');
  } else {
    await mainWindow.loadFile(path.join(__dirname, '..', '..', 'renderer', 'index.html'));
  }
}

function registerMediaPermissions(): void {
  session.defaultSession.setPermissionCheckHandler((webContents, permission, _origin, details) =>
    webContents === mainWindow?.webContents &&
    permission === 'media' &&
    details.isMainFrame &&
    details.mediaType === 'video',
  );
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const mediaTypes = details.mediaTypes ?? [];
    const allowCamera =
      webContents === mainWindow?.webContents &&
      permission === 'media' &&
      details.isMainFrame &&
      mediaTypes.length === 1 &&
      mediaTypes[0] === 'video';
    callback(allowCamera);
  });
}

app.whenReady().then(async () => {
  demoStore = new DemoStore(path.join(app.getPath('userData'), 'demo-data.json'));
  demoStore.initialize();
  registerBackend();
  registerMediaPermissions();
  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createWindow();
    }
  });
}).catch((error: unknown) => {
  console.error('Athena failed to start:', error);
  app.quit();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
