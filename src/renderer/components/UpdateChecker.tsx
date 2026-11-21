/**
 * Update Checker Component
 * Checks for app updates and shows download progress.
 */

import React, { useEffect, useState } from 'react';
import { useElectron } from '../hooks/useElectron';
import type { UpdateProgress } from '../../shared/types';

export const UpdateChecker: React.FC = () => {
  const { rendererAPI } = useElectron();
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<UpdateProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!rendererAPI) return;

    const cleanups: (() => void)[] = [];

    cleanups.push(
      rendererAPI.onUpdateDownloadingProgress((prog) => {
        setDownloading(true);
        setProgress(prog);
      }),
    );

    cleanups.push(
      rendererAPI.onUpdateError((err) => {
        setError(typeof err === 'string' ? err : 'Update failed');
        setDownloading(false);
      }),
    );

    return () => cleanups.forEach((fn) => fn());
  }, [rendererAPI]);

  if (!downloading && !error) return null;

  return (
    <div className="update-banner">
      {downloading && progress && (
        <div className="update-progress">
          <span>Downloading update: {Math.round(progress.percent)}%</span>
          <progress value={progress.percent} max={100} />
        </div>
      )}
      {error && (
        <div className="update-error">
          <span>Update error: {error}</span>
        </div>
      )}
    </div>
  );
};
