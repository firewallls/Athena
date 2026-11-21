import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DemoAttempt, DemoDashboard, DemoExam } from '../shared/types/demo';

type Page = 'dashboard' | 'history';

export const App: React.FC = () => {
  const [dashboard, setDashboard] = useState<DemoDashboard | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<DemoAttempt | null>(null);
  const [page, setPage] = useState<Page>('dashboard');
  const [focusMode, setFocusMode] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(true);
  const [savingAnswer, setSavingAnswer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const refreshDashboard = useCallback(async () => {
    const data = await window.athenaDemo.getDashboard();
    setDashboard(data);
  }, []);

  useEffect(() => {
    refreshDashboard()
      .catch((cause: unknown) => setError(errorMessage(cause)))
      .finally(() => setLoading(false));
  }, [refreshDashboard]);

  useEffect(() => {
    if (!activeAttempt || activeAttempt.submittedAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [activeAttempt]);

  useEffect(() => {
    if (!activeAttempt || activeAttempt.submittedAt || !focusMode) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      window.athenaDemo.setFullscreen(false)
        .then(() => setFocusMode(false))
        .catch((cause: unknown) => setError(errorMessage(cause)));
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [activeAttempt, focusMode]);

  const activeExam = dashboard?.exams.find(({ id }) => id === activeAttempt?.examId);
  const secondsRemaining = activeAttempt && activeExam && !activeAttempt.submittedAt
    ? Math.max(
        0,
        activeExam.durationMinutes * 60 -
          Math.floor((now - new Date(activeAttempt.startedAt).getTime()) / 1000),
      )
    : null;

  const handleSubmit = useCallback(async () => {
    if (!activeAttempt || activeAttempt.submittedAt || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const result = await window.athenaDemo.submitAttempt(activeAttempt.id);
      await window.athenaDemo.setFullscreen(false);
      setFocusMode(false);
      setActiveAttempt(result);
      await refreshDashboard();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }, [activeAttempt, refreshDashboard, submitting]);

  useEffect(() => {
    if (secondsRemaining === 0 && activeAttempt && !activeAttempt.submittedAt) {
      void handleSubmit();
    }
  }, [activeAttempt, handleSubmit, secondsRemaining]);

  const beginAttempt = async (exam: DemoExam, existingAttempt?: DemoAttempt) => {
    setError('');
    try {
      const attempt = existingAttempt
        ? await window.athenaDemo.getAttempt(existingAttempt.id)
        : await window.athenaDemo.startAttempt(exam.id);
      await window.athenaDemo.setFullscreen(true);
      setFocusMode(true);
      setActiveAttempt(attempt);
      setNow(Date.now());
      setPage('dashboard');
    } catch (cause) {
      setError(errorMessage(cause));
    }
  };

  const saveAnswer = async (questionId: string, answerIndex: number) => {
    if (!activeAttempt || activeAttempt.submittedAt) return;
    setSavingAnswer(true);
    setError('');
    try {
      const updated = await window.athenaDemo.saveAnswer(activeAttempt.id, questionId, answerIndex);
      setActiveAttempt(updated);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSavingAnswer(false);
    }
  };

  const completedAttempts = useMemo(
    () => dashboard?.attempts.filter(({ submittedAt }) => submittedAt) ?? [],
    [dashboard],
  );

  if (loading) {
    return <div className="loading-screen"><span className="loading-mark">A</span><p>Opening your workspace…</p></div>;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">A</span>
          <span>Athena<small>LEARNING SPACE</small></span>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          <button className={page === 'dashboard' ? 'nav-item selected' : 'nav-item'} onClick={() => setPage('dashboard')}>
            <span className="nav-icon">⌂</span> Dashboard
          </button>
          <button className={page === 'history' ? 'nav-item selected' : 'nav-item'} onClick={() => setPage('history')}>
            <span className="nav-icon">◷</span> My attempts
            <span className="nav-count">{completedAttempts.length}</span>
          </button>
        </nav>
        <div className="sidebar-footer">
          <span className="online-dot" />
          Local demo
          <p>Your progress is saved on this device.</p>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <span>Student workspace <span className="crumb">/ {page === 'dashboard' ? 'Dashboard' : 'My attempts'}</span></span>
          <div className="profile"><span className="avatar">S</span><span>Student</span></div>
        </header>
        <div className="page-content">
          {error && <div className="error-banner" role="alert">{error}</div>}
          {activeAttempt && activeExam ? (
            <ExamSession
              exam={activeExam}
              attempt={activeAttempt}
              secondsRemaining={secondsRemaining}
              focusMode={focusMode}
              savingAnswer={savingAnswer}
              submitting={submitting}
              onAnswer={saveAnswer}
              onSubmit={handleSubmit}
              onExit={async () => {
                setSubmitting(true);
                try {
                  await window.athenaDemo.setFullscreen(false);
                  setFocusMode(false);
                  setActiveAttempt(null);
                  await refreshDashboard();
                } catch (cause) {
                  setError(errorMessage(cause));
                } finally {
                  setSubmitting(false);
                }
              }}
            />
          ) : page === 'history' ? (
            <AttemptHistory dashboard={dashboard} onOpen={(exam, attempt) => void beginAttempt(exam, attempt)} />
          ) : (
            <Dashboard
              dashboard={dashboard}
              onStart={(exam) => void beginAttempt(exam)}
              onResume={(exam, attempt) => void beginAttempt(exam, attempt)}
            />
          )}
        </div>
      </main>
    </div>
  );
};

interface DashboardProps {
  dashboard: DemoDashboard | null;
  onStart: (exam: DemoExam) => void;
  onResume: (exam: DemoExam, attempt: DemoAttempt) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ dashboard, onStart, onResume }) => {
  const attempts = dashboard?.attempts ?? [];
  const exams = dashboard?.exams ?? [];
  const latestAttempt = attempts.find(({ submittedAt }) => submittedAt);
  const latestExam = exams.find(({ id }) => id === latestAttempt?.examId);

  return (
    <>
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="eyebrow">{new Intl.DateTimeFormat('en', { weekday: 'long' }).format(new Date()).toUpperCase()}, YOUR STUDY SPACE</span>
          <h1>Make today<br />count, Student.</h1>
          <p>Pick up where you left off or start a new practice exam.</p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-card"><span>✓</span><i /><i /><i /></div>
          <div className="art-spark">✦</div>
        </div>
        <div className="banner-foot"><span>YOUR FOCUS, YOUR PACE</span><span>LOCAL PRACTICE MODE</span></div>
      </section>

      <section className="stats-row" aria-label="Study summary">
        <div className="stat-card"><span className="stat-icon purple">◫</span><div><strong>{exams.length}</strong><span>Practice exams</span></div></div>
        <div className="stat-card"><span className="stat-icon green">✓</span><div><strong>{attempts.filter(({ submittedAt }) => submittedAt).length}</strong><span>Completed</span></div></div>
        <div className="stat-card"><span className="stat-icon orange">↗</span><div><strong>{latestAttempt && latestExam ? `${latestAttempt.score}/${latestExam.questions.length}` : '—'}</strong><span>Latest result</span></div></div>
      </section>

      <section className="section-heading">
        <div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Practice exams</h2></div>
        <span className="muted">{exams.length} available</span>
      </section>
      <section className="exam-grid">
        {exams.map((exam, index) => {
          const inProgress = attempts.find(({ examId, submittedAt }) => examId === exam.id && !submittedAt);
          const previousAttempts = attempts.filter(({ examId, submittedAt }) => examId === exam.id && submittedAt);
          return (
            <article className="exam-card" key={exam.id}>
              <div className={`exam-card-art art-${index + 1}`}>
                <span className="subject-tag">{exam.subject}</span>
                <span className="exam-illustration">{index === 0 ? '< / >' : '{ ... }'}</span>
              </div>
              <div className="exam-card-body">
                <h3>{exam.title}</h3>
                <p>{exam.description}</p>
                <div className="exam-meta"><span>◷ {exam.durationMinutes} min</span><span>▤ {exam.questions.length} questions</span></div>
                <div className="exam-card-bottom">
                  <span className="attempt-count">{previousAttempts.length ? `${previousAttempts.length} completed` : 'Practice at your pace'}</span>
                  <button className="button-primary small" onClick={() => inProgress ? onResume(exam, inProgress) : onStart(exam)}>
                    {inProgress ? 'Continue' : 'Start exam'} <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
      <p className="privacy-note"><span>i</span> Camera is off by default. Optional camera stills stay on this device; no microphone, screen capture, or video recording is used.</p>
    </>
  );
};

interface ExamSessionProps {
  exam: DemoExam;
  attempt: DemoAttempt;
  secondsRemaining: number | null;
  focusMode: boolean;
  savingAnswer: boolean;
  submitting: boolean;
  onAnswer: (questionId: string, answerIndex: number) => void;
  onSubmit: () => void;
  onExit: () => void;
}

const ExamSession: React.FC<ExamSessionProps> = ({
  exam,
  attempt,
  secondsRemaining,
  focusMode,
  savingAnswer,
  submitting,
  onAnswer,
  onSubmit,
  onExit,
}) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const question = exam.questions[questionIndex];
  const answeredCount = Object.keys(attempt.answers).length;
  const isComplete = Boolean(attempt.submittedAt);

  if (isComplete) {
    const score = attempt.score ?? 0;
    const percentage = Math.round((score / attempt.totalQuestions) * 100);
    return (
      <section className="result-panel">
        <span className="result-icon">{percentage >= 70 ? '✓' : '↗'}</span>
        <span className="eyebrow">EXAM COMPLETE</span>
        <h1>{percentage >= 70 ? 'Well done!' : 'Good effort.'}</h1>
        <p>You completed <strong>{exam.title}</strong>. Your result has been saved on this device.</p>
        <div className="score-display"><strong>{score}<span>/{attempt.totalQuestions}</span></strong><span>correct answers · {percentage}%</span></div>
        <button className="button-primary" onClick={onExit}>Back to dashboard <span aria-hidden="true">→</span></button>
      </section>
    );
  }

  const formattedTime = secondsRemaining === null
    ? '--:--'
    : `${String(Math.floor(secondsRemaining / 60)).padStart(2, '0')}:${String(secondsRemaining % 60).padStart(2, '0')}`;

  return (
    <section className="session">
      <div className="session-top">
        <button
          className="text-button"
          onClick={() => {
            if (
              !isComplete &&
              !window.confirm('Leave this exam? Your saved answers will be kept, and the timer will continue.')
            ) {
              return;
            }
            onExit();
          }}
        >
          ← {isComplete ? 'Dashboard' : 'Exit exam'}
        </button>
        <div className="session-title"><span className="eyebrow">PRACTICE EXAM</span><h1>{exam.title}</h1></div>
        <div className="session-tools">
          <span className="focus-hint">{focusMode ? 'FULL SCREEN · ESC TO EXIT' : 'FOCUS MODE OFF'}</span>
          <div className={`timer ${secondsRemaining !== null && secondsRemaining < 60 ? 'timer-low' : ''}`}>
            <span>TIME LEFT</span><strong>{formattedTime}</strong>
          </div>
        </div>
      </div>
      <div className="progress-track"><span style={{ width: `${((questionIndex + 1) / exam.questions.length) * 100}%` }} /></div>
      <CameraCapture attemptId={attempt.id} submitting={submitting} />
      <div className="question-layout">
        <aside className="question-list">
          <span className="eyebrow">QUESTIONS</span>
          {exam.questions.map((item, index) => (
            <button
              key={item.id}
              className={`question-nav ${index === questionIndex ? 'current' : ''} ${attempt.answers[item.id] !== undefined ? 'answered' : ''}`}
              onClick={() => setQuestionIndex(index)}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <span>{attempt.answers[item.id] !== undefined ? 'Answered' : 'Not answered'}</span>
            </button>
          ))}
          <div className="question-progress"><strong>{answeredCount}</strong> of {exam.questions.length} answered</div>
        </aside>
        <div className="question-panel">
          <div className="question-count">QUESTION {String(questionIndex + 1).padStart(2, '0')} <span>OF {String(exam.questions.length).padStart(2, '0')}</span></div>
          <h2>{question.prompt}</h2>
          <div className="answer-list">
            {question.options.map((option, index) => (
              <button
                key={option}
                className={`answer-option ${attempt.answers[question.id] === index ? 'chosen' : ''}`}
                disabled={savingAnswer || submitting}
                onClick={() => onAnswer(question.id, index)}
              >
                <span className="answer-letter">{String.fromCharCode(65 + index)}</span>{option}
                {attempt.answers[question.id] === index && <span className="answer-check">✓</span>}
              </button>
            ))}
          </div>
          <div className="question-actions">
            <button className="button-secondary" disabled={questionIndex === 0} onClick={() => setQuestionIndex((current) => current - 1)}>Previous</button>
            {questionIndex < exam.questions.length - 1 ? (
              <button className="button-primary" onClick={() => setQuestionIndex((current) => current + 1)}>Next question <span aria-hidden="true">→</span></button>
            ) : (
              <button className="button-primary" disabled={submitting || savingAnswer} onClick={onSubmit}>{submitting ? 'Submitting…' : savingAnswer ? 'Saving answer…' : 'Submit exam'} <span aria-hidden="true">→</span></button>
            )}
          </div>
        </div>
      </div>
      <p className="privacy-note session-note"><span>i</span> Answers are saved locally. Exit the exam to leave focus mode; you can resume later.</p>
    </section>
  );
};

interface CameraCaptureProps {
  attemptId: string;
  submitting: boolean;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ attemptId, submitting }) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const captureInProgress = useRef(false);
  const captureRequest = useRef(0);
  const mounted = useRef(false);

  const stopCapture = useCallback(() => {
    captureRequest.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    if (mounted.current) {
      setStream(null);
      setRequesting(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      captureRequest.current += 1;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (submitting) stopCapture();
  }, [stopCapture, submitting]);

  const saveSnapshot = useCallback(async () => {
    const video = videoRef.current;
    if (captureInProgress.current || !video || video.readyState < 2 || video.videoWidth === 0) return;

    captureInProgress.current = true;
    try {
      const scale = Math.min(1, 640 / video.videoWidth);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Could not prepare a camera snapshot.');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      await window.athenaDemo.saveCameraSnapshot(attemptId, canvas.toDataURL('image/jpeg', 0.7));
      if (mounted.current) {
        setSavedCount((count) => count + 1);
        setLastSavedAt(new Date());
        setError('');
      }
    } catch (cause) {
      if (mounted.current) setError(errorMessage(cause));
      stopCapture();
    } finally {
      captureInProgress.current = false;
    }
  }, [attemptId, stopCapture]);

  useEffect(() => {
    if (!stream || submitting) return;
    const timer = window.setInterval(() => void saveSnapshot(), 7000);
    return () => window.clearInterval(timer);
  }, [saveSnapshot, stream, submitting]);

  const startCapture = async () => {
    const requestId = ++captureRequest.current;
    let cameraStream: MediaStream | null = null;
    setRequesting(true);
    setError('');
    try {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        throw new Error('Camera access is not available in this environment.');
      }
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      if (!mounted.current || captureRequest.current !== requestId) {
        cameraStream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = cameraStream;
      if (!videoRef.current) throw new Error('Camera preview is unavailable.');
      videoRef.current.srcObject = cameraStream;
      await videoRef.current.play();
      if (!mounted.current || captureRequest.current !== requestId) {
        cameraStream.getTracks().forEach((track) => track.stop());
        return;
      }
      setSavedCount(0);
      setLastSavedAt(null);
      setStream(cameraStream);
    } catch (cause) {
      cameraStream?.getTracks().forEach((track) => track.stop());
      if (streamRef.current === cameraStream) {
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
      }
      if (mounted.current && captureRequest.current === requestId) setError(errorMessage(cause));
    } finally {
      if (mounted.current && captureRequest.current === requestId) setRequesting(false);
    }
  };

  const openCaptureFolder = async () => {
    setError('');
    try {
      await window.athenaDemo.openCameraCaptureFolder();
    } catch (cause) {
      setError(errorMessage(cause));
    }
  };

  return (
    <section className={`camera-capture-panel ${stream ? 'camera-active' : ''}`} aria-label="Optional camera snapshots">
      <div className={`camera-preview ${stream ? '' : 'camera-preview-off'}`}>
        <video ref={videoRef} autoPlay muted playsInline aria-label="Live camera preview" />
        {!stream && <span>Camera off</span>}
      </div>
      <div className="camera-copy">
        <div className="camera-heading">
          <strong>Optional camera snapshots</strong>
          <span className={`camera-status ${stream ? 'camera-status-on' : ''}`}>
            <i />{stream ? 'CAMERA ON' : 'OFF'}
          </span>
        </div>
        <p>
          {stream
            ? `Still images are saved locally every 7 seconds. ${savedCount} saved${lastSavedAt ? ` · last saved ${lastSavedAt.toLocaleTimeString()}` : ''}.`
            : 'Start only if you agree. Camera stills are saved locally every 7 seconds and kept until deleted; no audio or video is recorded or uploaded.'}
        </p>
        {error && <span className="camera-error" role="alert">{error}</span>}
      </div>
      <div className="camera-actions">
        {stream ? (
          <button className="button-secondary small" onClick={stopCapture}>Stop camera</button>
        ) : (
          <button className="button-primary small" disabled={requesting || submitting} onClick={() => void startCapture()}>
            {requesting ? 'Requesting access…' : 'Start camera capture'}
          </button>
        )}
        <button className="button-secondary small" onClick={() => void openCaptureFolder()}>Open saved images</button>
      </div>
    </section>
  );
};

interface AttemptHistoryProps {
  dashboard: DemoDashboard | null;
  onOpen: (exam: DemoExam, attempt: DemoAttempt) => void;
}

const AttemptHistory: React.FC<AttemptHistoryProps> = ({ dashboard, onOpen }) => {
  const attempts = dashboard?.attempts ?? [];
  const exams = dashboard?.exams ?? [];
  return (
    <>
      <section className="section-heading history-heading">
        <div><span className="eyebrow">YOUR PROGRESS</span><h2>My attempts</h2></div>
        <span className="muted">{attempts.length} total</span>
      </section>
      {attempts.length === 0 ? (
        <div className="empty-state"><span className="empty-icon">◷</span><h3>No attempts yet</h3><p>Start a practice exam and your progress will appear here.</p></div>
      ) : (
        <div className="history-list">
          {attempts.map((attempt) => {
            const exam = exams.find(({ id }) => id === attempt.examId);
            if (!exam) return null;
            return (
              <article className="history-item" key={attempt.id}>
                <div className="history-symbol">{attempt.submittedAt ? '✓' : '…'}</div>
                <div className="history-details">
                  <h3>{exam.title}</h3>
                  <span>{attempt.submittedAt ? 'Completed' : 'In progress'} · {new Date(attempt.startedAt).toLocaleString()}</span>
                </div>
                <strong className="history-score">{attempt.submittedAt ? `${attempt.score}/${attempt.totalQuestions}` : `${Object.keys(attempt.answers).length}/${attempt.totalQuestions} answered`}</strong>
                <button className="button-secondary small" onClick={() => onOpen(exam, attempt)}>{attempt.submittedAt ? 'View result' : 'Continue'} <span aria-hidden="true">→</span></button>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
