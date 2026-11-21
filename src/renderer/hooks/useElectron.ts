/**
 * useElectron Hook
 * Provides typed access to the Electron bridge APIs exposed via preload.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import type { ElectronAPI, ElectronRendererAPI } from '../../shared/types';

function getElectronAPI(): ElectronAPI | null {
  return (window as any).electron ?? null;
}

function getRendererAPI(): ElectronRendererAPI | null {
  return (window as any).electronRendererAPI ?? null;
}

export function useElectron() {
  const [isReady, setIsReady] = useState(false);
  const electronRef = useRef<ElectronAPI | null>(null);
  const rendererRef = useRef<ElectronRendererAPI | null>(null);

  useEffect(() => {
    const api = getElectronAPI();
    const renderer = getRendererAPI();
    electronRef.current = api;
    rendererRef.current = renderer;
    setIsReady(api !== null);
  }, []);

  return {
    isReady,
    electron: electronRef.current,
    rendererAPI: rendererRef.current,
  };
}

/**
 * Hook to subscribe to Electron IPC events.
 */
export function useElectronEvent(
  eventName: string,
  handler: (...args: unknown[]) => void,
) {
  const savedHandler = useRef(handler);

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const electron = getElectronAPI();
    if (!electron) return;

    // Setup listener based on the event type
    const cleanup = (() => {
      switch (eventName) {
        case 'pageFocusChanged':
          return void electron.listener.isPageFocusedChanged(
            (...args) => savedHandler.current(...args),
          );
        case 'pageVisibilityChanged':
          return void electron.listener.isPageVisibilityChanged(
            (...args) => savedHandler.current(...args),
          );
        case 'fullScreenChanged':
          return void electron.listener.isFullScreenChanged(
            (...args) => savedHandler.current(...args),
          );
        case 'lockScreenDetected':
          return electron.listener.onLockScreenDetected(
            () => savedHandler.current(),
          );
        case 'illegalKeys':
          return electron.listener.illegalKeysCombinationDetected(
            (...args) => savedHandler.current(...args),
          );
        default:
          return undefined;
      }
    })();

    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [eventName]);
}
