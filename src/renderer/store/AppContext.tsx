/**
 * App Context & Provider
 * Global state management for the Athena renderer.
 */

import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { ExamAccessState } from '../../shared/types';

// === State Shape ===
interface AppState {
  isFullScreen: boolean;
  isKioskMode: boolean;
  isWakeLockActive: boolean;
  examAccess: ExamAccessState;
  appVersion: string;
  isHeimdallInstalled: boolean;
  permissionsGranted: boolean;
}

const initialState: AppState = {
  isFullScreen: false,
  isKioskMode: false,
  isWakeLockActive: false,
  examAccess: { status: 'idle' },
  appVersion: '',
  isHeimdallInstalled: false,
  permissionsGranted: false,
};

// === Actions ===
type AppAction =
  | { type: 'SET_FULLSCREEN'; payload: boolean }
  | { type: 'SET_KIOSK_MODE'; payload: boolean }
  | { type: 'SET_WAKE_LOCK'; payload: boolean }
  | { type: 'SET_EXAM_ACCESS'; payload: ExamAccessState }
  | { type: 'SET_APP_VERSION'; payload: string }
  | { type: 'SET_HEIMDALL_INSTALLED'; payload: boolean }
  | { type: 'SET_PERMISSIONS_GRANTED'; payload: boolean };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_FULLSCREEN':
      return { ...state, isFullScreen: action.payload };
    case 'SET_KIOSK_MODE':
      return { ...state, isKioskMode: action.payload };
    case 'SET_WAKE_LOCK':
      return { ...state, isWakeLockActive: action.payload };
    case 'SET_EXAM_ACCESS':
      return { ...state, examAccess: action.payload };
    case 'SET_APP_VERSION':
      return { ...state, appVersion: action.payload };
    case 'SET_HEIMDALL_INSTALLED':
      return { ...state, isHeimdallInstalled: action.payload };
    case 'SET_PERMISSIONS_GRANTED':
      return { ...state, permissionsGranted: action.payload };
    default:
      return state;
  }
}

// === Context ===
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within AppProvider');
  return ctx;
}
