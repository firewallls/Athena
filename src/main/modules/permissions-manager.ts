/**
 * Permissions Manager Module
 * Handles requesting and tracking OS-level permissions (camera, screen, etc).
 */

import { systemPreferences } from 'electron';
import type { LoggerService } from '../services/logger-service';

export class PermissionsManager {
  private permissionsGranted = false;

  constructor(private logger: LoggerService) {}

  async requestScreenCapture(): Promise<boolean> {
    try {
      if (process.platform === 'darwin') {
        const status = systemPreferences.getMediaAccessStatus('screen');
        this.logger.info(`[PermissionsManager] Screen capture status: ${status}`);
        return status === 'granted';
      }
      return true;
    } catch (error) {
      this.logger.error('[PermissionsManager] Failed to request screen capture', error);
      return false;
    }
  }

  async requestWebcamCapture(): Promise<boolean> {
    try {
      if (process.platform === 'darwin') {
        const granted = await systemPreferences.askForMediaAccess('camera');
        this.logger.info(`[PermissionsManager] Webcam access: ${granted}`);
        return granted;
      }
      return true;
    } catch (error) {
      this.logger.error('[PermissionsManager] Failed to request webcam', error);
      return false;
    }
  }

  async requestFullScreen(): Promise<boolean> {
    // Full screen permission is always available
    return true;
  }

  async onAllPermissionsGranted(permissions: unknown, extra?: unknown): Promise<void> {
    this.permissionsGranted = true;
    this.logger.info('[PermissionsManager] All permissions granted', { permissions, extra });
  }

  areAllGranted(): boolean {
    return this.permissionsGranted;
  }
}
