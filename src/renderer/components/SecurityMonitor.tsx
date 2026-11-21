/**
 * Security Monitor Component
 * Monitors for security violations (restricted apps, focus loss, etc).
 */

import React, { useEffect } from 'react';
import { useElectron, useElectronEvent } from '../hooks/useElectron';

export const SecurityMonitor: React.FC = () => {
  const { electron } = useElectron();

  useElectronEvent('pageFocusChanged', (focused) => {
    if (!focused) {
      console.warn('[SecurityMonitor] Page lost focus');
    }
  });

  useElectronEvent('pageVisibilityChanged', (visible) => {
    if (!visible) {
      console.warn('[SecurityMonitor] Page became hidden');
    }
  });

  useElectronEvent('lockScreenDetected', () => {
    console.warn('[SecurityMonitor] Lock screen detected');
  });

  useElectronEvent('illegalKeys', (data) => {
    console.warn('[SecurityMonitor] Illegal key combination detected', data);
  });

  return null; // This component has no UI output
};
