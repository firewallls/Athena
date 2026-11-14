/**
 * Window Manager Module
 * Handles creation and management of BrowserWindow instances.
 */

import { BrowserWindow, screen, app } from 'electron';
import path from 'path';
import { APP_CONFIG } from '../../shared/constants';
import type { LoggerService } from '../services/logger-service';

export class WindowManager {
  private mainWindow: BrowserWindow | null = null;

  constructor(private logger: LoggerService) {}

  async createMainWindow(): Promise<BrowserWindow> {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;

    this.mainWindow = new BrowserWindow({
      width,
      height,
      backgroundColor: APP_CONFIG.WINDOW_BG_COLOR,
      webPreferences: {
        preload: path.join(__dirname, '..', 'preload', 'index.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false,
      },
      show: false,
    });

    // Load the renderer
    const rendererPath = path.join(__dirname, '..', 'renderer', 'index.html');
    await this.mainWindow.loadFile(rendererPath);

    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow?.show();
    });

    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });

    this.logger.info('[WindowManager] Main window created');
    return this.mainWindow;
  }

  getMainWindow(): BrowserWindow | null {
    return this.mainWindow;
  }

  getAllWindows(): BrowserWindow[] {
    return BrowserWindow.getAllWindows();
  }

  setFullScreen(enabled: boolean): void {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.setFullScreen(enabled);
      this.logger.info(`[WindowManager] Fullscreen set to ${enabled}`);
    }
  }

  isFullScreen(): boolean {
    return this.mainWindow?.isFullScreen() ?? false;
  }

  setKiosk(enabled: boolean): void {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.setKiosk(enabled);
      this.logger.info(`[WindowManager] Kiosk mode set to ${enabled}`);
    }
  }

  isKiosk(): boolean {
    return this.mainWindow?.isKiosk() ?? false;
  }

  forceFocus(): void {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      if (this.mainWindow.isMinimized()) {
        this.mainWindow.restore();
      }
      this.mainWindow.focus();
      this.logger.info('[WindowManager] Window focused');
    }
  }

  sendToRenderer(channel: string, ...args: unknown[]): void {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send(channel, ...args);
    }
  }

  loadURL(url: string): Promise<void> {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      return this.mainWindow.loadURL(url);
    }
    return Promise.resolve();
  }
}
