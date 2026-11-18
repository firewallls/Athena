import { contextBridge, ipcRenderer } from 'electron';
import type { DemoAPI } from '../shared/types/demo';

const DEMO_IPC = {
  GET_DASHBOARD: 'demo:get-dashboard',
  GET_ATTEMPT: 'demo:get-attempt',
  START_ATTEMPT: 'demo:start-attempt',
  SAVE_ANSWER: 'demo:save-answer',
  SUBMIT_ATTEMPT: 'demo:submit-attempt',
  SET_FULLSCREEN: 'demo:set-fullscreen',
  SAVE_CAMERA_SNAPSHOT: 'demo:save-camera-snapshot',
  OPEN_CAMERA_CAPTURE_FOLDER: 'demo:open-camera-capture-folder',
} as const;

const api: DemoAPI = {
  getDashboard: () => ipcRenderer.invoke(DEMO_IPC.GET_DASHBOARD),
  getAttempt: (attemptId) => ipcRenderer.invoke(DEMO_IPC.GET_ATTEMPT, attemptId),
  startAttempt: (examId) => ipcRenderer.invoke(DEMO_IPC.START_ATTEMPT, examId),
  saveAnswer: (attemptId, questionId, answerIndex) =>
    ipcRenderer.invoke(DEMO_IPC.SAVE_ANSWER, attemptId, questionId, answerIndex),
  submitAttempt: (attemptId) => ipcRenderer.invoke(DEMO_IPC.SUBMIT_ATTEMPT, attemptId),
  setFullscreen: (enabled) => ipcRenderer.invoke(DEMO_IPC.SET_FULLSCREEN, enabled),
  saveCameraSnapshot: (attemptId, dataUrl) =>
    ipcRenderer.invoke(DEMO_IPC.SAVE_CAMERA_SNAPSHOT, attemptId, dataUrl),
  openCameraCaptureFolder: () => ipcRenderer.invoke(DEMO_IPC.OPEN_CAMERA_CAPTURE_FOLDER),
};

contextBridge.exposeInMainWorld('athenaDemo', api);
