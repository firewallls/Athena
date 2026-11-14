/**
 * Power Manager Module
 * Controls system sleep prevention (wake lock) using Electron's powerSaveBlocker.
 */

import { powerSaveBlocker } from 'electron';
import type { LoggerService } from '../services/logger-service';

export class PowerManager {
  private wakeLockId: number | null = null;

  constructor(private logger: LoggerService) {}

  startWakeLock(): void {
    if (this.wakeLockId !== null) {
      this.logger.info('[PowerManager] Wake lock already active');
      return;
    }

    this.wakeLockId = powerSaveBlocker.start('prevent-app-suspension');
    this.logger.info(`[PowerManager] Wake lock started (id: ${this.wakeLockId})`);
  }

  stopWakeLock(reason?: string): void {
    if (this.wakeLockId === null) {
      this.logger.info('[PowerManager] No active wake lock to stop');
      return;
    }

    powerSaveBlocker.stop(this.wakeLockId);
    this.logger.info(`[PowerManager] Wake lock stopped (reason: ${reason ?? 'none'})`);
    this.wakeLockId = null;
  }

  isWakeLockActive(): boolean {
    if (this.wakeLockId === null) return false;
    return powerSaveBlocker.isStarted(this.wakeLockId);
  }

  cleanup(): void {
    this.stopWakeLock('app-cleanup');
  }
}
