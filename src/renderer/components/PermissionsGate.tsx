/**
 * Permissions Gate Component
 * Ensures all required OS-level permissions are granted before showing exam content.
 */

import React, { useEffect, useState } from 'react';
import { useElectron } from '../hooks/useElectron';
import { useAppState } from '../store/AppContext';

interface Props {
  children: React.ReactNode;
}

export const PermissionsGate: React.FC<Props> = ({ children }) => {
  const { electron } = useElectron();
  const { state, dispatch } = useAppState();
  const [checking, setChecking] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!electron) return;

    const checkPermissions = async () => {
      const results: string[] = [];

      const screenCapture = await electron.permissions.requestScreenCapturePermission();
      if (!screenCapture) results.push('Screen capture permission required');

      const webcam = await electron.permissions.requestWebcamCapturePermission();
      if (!webcam) results.push('Camera permission required');

      setErrors(results);
      setChecking(false);

      if (results.length === 0) {
        dispatch({ type: 'SET_PERMISSIONS_GRANTED', payload: true });
      }
    };

    checkPermissions();
  }, [electron, dispatch]);

  if (checking) {
    return (
      <div className="permissions-gate">
        <p>Checking permissions...</p>
      </div>
    );
  }

  if (errors.length > 0) {
    return (
      <div className="permissions-gate permissions-error">
        <h2>Permissions Required</h2>
        <ul>
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
        <p>Please grant the required permissions and restart the application.</p>
      </div>
    );
  }

  return <>{children}</>;
};
