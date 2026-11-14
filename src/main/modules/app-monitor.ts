/**
 * App Monitor Module
 * Tracks application performance, session management, and health metrics.
 */

import type { LoggerService } from '../services/logger-service';

export class AppMonitor {
  private appEntryStartTimestamp: number;

  constructor(private logger: LoggerService) {
    this.appEntryStartTimestamp = Date.now();
  }

  getAppEntryStartTimestamp(): number {
    return this.appEntryStartTimestamp;
  }

  cleanup(): void {
    this.logger.info('[AppMonitor] Cleaned up');
  }
}
