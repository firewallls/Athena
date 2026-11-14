/**
 * Sentry Service
 * Error reporting and performance monitoring via Sentry.
 */

interface SentryConfig {
  dsn: string;
  environment: string;
  release: string;
}

export class SentryService {
  private static initialized = false;

  static initialize(config: SentryConfig): void {
    if (this.initialized) return;

    // Implementation: initialize @sentry/electron
    // Sentry.init({
    //   dsn: config.dsn,
    //   environment: config.environment,
    //   release: config.release,
    // });

    this.initialized = true;
    console.log('[SentryService] Initialized');
  }

  static captureException(error: Error | unknown): void {
    console.error('[SentryService] Captured exception:', error);
    // Implementation: Sentry.captureException(error)
  }

  static captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info'): void {
    console.log(`[SentryService] [${level}] ${message}`);
    // Implementation: Sentry.captureMessage(message, level)
  }
}
