export const DEMO_IPC = {
  GET_DASHBOARD: 'demo:get-dashboard',
  GET_ATTEMPT: 'demo:get-attempt',
  START_ATTEMPT: 'demo:start-attempt',
  SAVE_ANSWER: 'demo:save-answer',
  SUBMIT_ATTEMPT: 'demo:submit-attempt',
  SET_FULLSCREEN: 'demo:set-fullscreen',
  SAVE_CAMERA_SNAPSHOT: 'demo:save-camera-snapshot',
  OPEN_CAMERA_CAPTURE_FOLDER: 'demo:open-camera-capture-folder',
} as const;

export interface DemoQuestion {
  id: string;
  prompt: string;
  options: string[];
}

export interface DemoExam {
  id: string;
  title: string;
  subject: string;
  description: string;
  durationMinutes: number;
  questions: DemoQuestion[];
}

export interface DemoAttempt {
  id: string;
  examId: string;
  startedAt: string;
  submittedAt: string | null;
  answers: Record<string, number>;
  score: number | null;
  totalQuestions: number;
}

export interface DemoDashboard {
  exams: DemoExam[];
  attempts: DemoAttempt[];
}

export interface DemoAPI {
  getDashboard(): Promise<DemoDashboard>;
  getAttempt(attemptId: string): Promise<DemoAttempt>;
  startAttempt(examId: string): Promise<DemoAttempt>;
  saveAnswer(attemptId: string, questionId: string, answerIndex: number): Promise<DemoAttempt>;
  submitAttempt(attemptId: string): Promise<DemoAttempt>;
  setFullscreen(enabled: boolean): Promise<void>;
  saveCameraSnapshot(attemptId: string, dataUrl: string): Promise<string>;
  openCameraCaptureFolder(): Promise<void>;
}

declare global {
  interface Window {
    athenaDemo: DemoAPI;
  }
}
