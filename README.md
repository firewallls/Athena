# Athena Local Demo

Athena is currently a self-contained Electron exam-practice demo. It includes a React student dashboard, sample multiple-choice exams, answer saving, scoring, attempt history, a countdown timer, and full-screen focus mode while taking an exam.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

For a production build and local launch:

```sh
npm run start
```

`npm run build` creates the Electron main process, preload bridge, and renderer in `dist/`. `npm run typecheck` checks the TypeScript in all three processes.

## Local backend and data

The Electron main process provides the backend through a narrow, typed IPC bridge. Exam attempts are stored as JSON in Electron's per-user application data folder; no account, remote API, or database setup is required.

Escape exits full-screen focus mode, and the visible Exit exam button leaves the attempt saved; its timer continues while away. This demo does not enable locked kiosk mode or inspect/close other applications. It is a practice app, not an exam-hosting service.

Camera snapshots are optional and off by default. During an active exam, the student must click **Start camera capture** and grant camera permission. Athena then shows a live camera indicator and saves JPEG stills every 7 seconds to Electron's user data folder under `camera-captures`; the first still is saved after 7 seconds. **Stop camera** turns the stream off immediately. Capture also stops when the exam is submitted or exited. No audio, video recording, screen capture, or upload is used. Images remain on the device until manually deleted; **Open saved images** opens their folder.
