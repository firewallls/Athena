/**
 * Exam Page
 * Main page shown to the student during the exam.
 */

import React from 'react';
import { useAppState } from '../store/AppContext';

export const ExamPage: React.FC = () => {
  const { state } = useAppState();

  return (
    <div className="exam-page">
      <header className="exam-header">
        <h1>Athena Exam</h1>
        <div className="exam-status">
          {state.isKioskMode && <span className="badge">Kiosk Mode</span>}
          {state.isFullScreen && <span className="badge">Fullscreen</span>}
        </div>
      </header>
      <main className="exam-content">
        {/* Exam content is loaded from the Newton School web platform */}
        <div id="exam-container" />
      </main>
    </div>
  );
};
