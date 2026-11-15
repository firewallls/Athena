/**
 * System Settings Manager Module
 * Opens macOS System Preferences/Settings panes via shell commands.
 */

import { exec } from 'child_process';
import type { LoggerService } from '../services/logger-service';
import { SentryService } from '../services/sentry-service';

type SettingsPane =
  | 'siri'
  | 'systemEvents'
  | 'storage'
  | 'sharing'
  | 'bluetooth'
  | 'encryptedDns'
  | 'startGate'
  | 'loginItems'
  | 'shutdown';

const SETTINGS_COMMANDS: Record<SettingsPane, string> = {
  siri: 'open "x-apple.systempreferences:com.apple.Siri-Settings.extension" || open "x-apple.systempreferences:com.apple.preference.siri" || open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
  systemEvents: 'open "x-apple.systempreferences:com.apple.preference.security?Privacy_Automation" || open "x-apple.systempreferences:com.apple.preference.security" || open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
  storage: 'open "x-apple.systempreferences:com.apple.settings.Storage" || open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
  sharing: 'open "x-apple.systempreferences:com.apple.Sharing-Settings.extension" || open "x-apple.systempreferences:com.apple.preferences.sharing" || open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
  bluetooth: 'open "x-apple.systempreferences:com.apple.BluetoothSettings" || open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
  encryptedDns: 'open "x-apple.systempreferences:com.apple.NetworkExtensionSettingsUI.NESettingsUIExtension" || open "x-apple.systempreferences:com.apple.Network-Settings.extension" || open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
  startGate: 'open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
  loginItems: 'open "x-apple.systempreferences:com.apple.LoginItems-Settings.extension" || open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
  shutdown: 'open -b com.apple.SystemSettings || open -b com.apple.systempreferences',
};

export class SystemSettingsManager {
  constructor(private logger: LoggerService) {}

  private openPane(pane: SettingsPane): void {
    const command = SETTINGS_COMMANDS[pane];
    exec(command, (error) => {
      if (error) {
        this.logger.error(`[SystemSettingsManager] Failed to open ${pane}`, error);
        SentryService.captureException(error);
        return;
      }
      this.logger.info(`[SystemSettingsManager] Opened ${pane} settings`);
    });
  }

  openSiri(): void { this.openPane('siri'); }
  openSystemEvents(): void { this.openPane('systemEvents'); }
  openStorage(): void { this.openPane('storage'); }
  openSharing(): void { this.openPane('sharing'); }
  openBluetooth(): void { this.openPane('bluetooth'); }
  openShutdown(): void { this.openPane('shutdown'); }

  openEncryptedDns(pane?: string): void {
    this.openPane('encryptedDns');
  }

  openStartGate(pane?: string): void {
    this.openPane('startGate');
  }

  openLoginItems(data?: unknown): void {
    this.openPane('loginItems');
  }

  async isSiriEnabled(): Promise<boolean> {
    this.logger.info('[SystemSettingsManager] Checking Siri status');
    // Implementation: check via osascript or system API
    return false;
  }

  async isSystemEventsEnabled(): Promise<boolean> {
    return new Promise((resolve) => {
      exec(
        "osascript -e 'tell application \"System Events\" to get name of every process'",
        (error) => {
          resolve(!error);
        },
      );
    });
  }

  async skipLowStorageCheck(): Promise<void> {
    this.logger.info('[SystemSettingsManager] Low storage check skipped');
  }

  async recheckLowStorage(): Promise<void> {
    this.logger.info('[SystemSettingsManager] Rechecking low storage');
  }
}
