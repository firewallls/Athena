/**
 * Kiosk Manager Module
 * Controls kiosk (locked-down) mode for the exam window.
 */

import type { LoggerService } from '../services/logger-service';
import type { WindowManager } from './window-manager';

export class KioskManager {
  private enabled = false;

  constructor(private logger: LoggerService) {}

  enable(windowManager: WindowManager): void {
    windowManager.setKiosk(true);
    this.enabled = true;
    this.logger.info('[KioskManager] Kiosk mode enabled');
  }

  disable(windowManager: WindowManager): void {
    windowManager.setKiosk(false);
    this.enabled = false;
    this.logger.info('[KioskManager] Kiosk mode disabled');
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  cleanup(): void {
    this.enabled = false;
  }
}
