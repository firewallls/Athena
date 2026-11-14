/**
 * Application-wide configuration constants.
 */

export const APP_CONFIG = {
  APP_NAME: 'Athena',
  APP_ID: 'newton-school-mac-book-app',

  // Sentry DSN for error reporting
  SENTRY_DSN: 'https://dc67273195900dbad6d6313b7e5d1efd@o296331.ingest.us.sentry.io/4507656724545536',

  // Heimdall companion app
  HEIMDALL_BUNDLE_PATH: '/Applications/Heimdall.app',
  HEIMDALL_MIN_VERSION: '1.2.0',

  // Timing constants
  SHUTDOWN_TIMEOUT_MS: 2000,
  UPDATE_CHECK_TIMEOUT_MS: 60_000,
  BACKGROUND_UPDATE_TIMEOUT_MS: 1_920_000,
  LOG_SCRUB_DELAY_MS: 10_000,

  // Window defaults
  WINDOW_BG_COLOR: '#16191D',
} as const;

export const RESTRICTED_APPS_MAC = [
  '/System/Library/CoreServices/Script Menu.app/',
] as const;

export const REMOTE_ACCESS_SERVICES = [
  'remote_login',
  'screen_sharing',
  'remote_management',
] as const;
