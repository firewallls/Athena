/**
 * useProctoring Hook
 * Manages proctoring lifecycle from the renderer side.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { useElectron } from './useElectron';

interface ProctoringState {
  webcamRecording: boolean;
  screenRecording: boolean;
  webcamSnapshot: boolean;
  screenSnapshot: boolean;
}

export function useProctoring() {
  const { electron, rendererAPI } = useElectron();
  const [state, setState] = useState<ProctoringState>({
    webcamRecording: false,
    screenRecording: false,
    webcamSnapshot: false,
    screenSnapshot: false,
  });

  const startWebcamRecording = useCallback(async () => {
    await electron?.actions.startWebCamRecording();
    setState((prev) => ({ ...prev, webcamRecording: true }));
  }, [electron]);

  const stopWebcamRecording = useCallback(async () => {
    await electron?.actions.stopWebCamRecording();
    setState((prev) => ({ ...prev, webcamRecording: false }));
  }, [electron]);

  const startScreenRecording = useCallback(async (config?: unknown) => {
    await electron?.actions.startScreenShareRecording(config);
    setState((prev) => ({ ...prev, screenRecording: true }));
  }, [electron]);

  const stopScreenRecording = useCallback(async () => {
    await electron?.actions.stopScreenShareRecording();
    setState((prev) => ({ ...prev, screenRecording: false }));
  }, [electron]);

  const stopAll = useCallback(async () => {
    await electron?.actions.stopProctoring();
    setState({
      webcamRecording: false,
      screenRecording: false,
      webcamSnapshot: false,
      screenSnapshot: false,
    });
  }, [electron]);

  // Setup renderer-side recording handlers
  useEffect(() => {
    if (!rendererAPI) return;

    const cleanups: (() => void)[] = [];

    cleanups.push(
      rendererAPI.onStartScreenShareRecording(async (data) => {
        setState((prev) => ({ ...prev, screenRecording: true }));
        return { success: true };
      }),
    );

    cleanups.push(
      rendererAPI.onStopScreenShareRecording(async () => {
        setState((prev) => ({ ...prev, screenRecording: false }));
        return { success: true };
      }),
    );

    cleanups.push(
      rendererAPI.onStartWebCamRecording(async (data) => {
        setState((prev) => ({ ...prev, webcamRecording: true }));
        return { success: true };
      }),
    );

    cleanups.push(
      rendererAPI.onStopWebCamRecording(async () => {
        setState((prev) => ({ ...prev, webcamRecording: false }));
        return { success: true };
      }),
    );

    return () => cleanups.forEach((fn) => fn());
  }, [rendererAPI]);

  return {
    state,
    startWebcamRecording,
    stopWebcamRecording,
    startScreenRecording,
    stopScreenRecording,
    stopAll,
  };
}
