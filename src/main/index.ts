import { app, BrowserWindow } from 'electron';
import { registerIpcHandlers } from './ipc/register';
import { createMainWindow } from './window';

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [existingWindow] = BrowserWindow.getAllWindows();
    if (existingWindow) {
      if (existingWindow.isMinimized()) {
        existingWindow.restore();
      }
      existingWindow.focus();
    }
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('com.quicklink.app');

    const window = createMainWindow();
    registerIpcHandlers(window);
  });

  // QuickLink only ships a Linux target, where there is no dock/activate
  // concept, so the app simply quits once its only window closes.
  app.on('window-all-closed', () => app.quit());
}
