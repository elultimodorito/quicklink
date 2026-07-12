import { BrowserWindow, ipcMain } from 'electron';
import { IpcChannels } from '../../shared/ipc-channels';

export function registerWindowControls(window: BrowserWindow): void {
  ipcMain.on(IpcChannels.windowMinimize, () => window.minimize());

  ipcMain.on(IpcChannels.windowMaximizeToggle, () => {
    if (window.isMaximized()) {
      window.unmaximize();
    } else {
      window.maximize();
    }
  });

  ipcMain.on(IpcChannels.windowClose, () => window.close());

  const notifyMaximizedChange = () => {
    window.webContents.send(IpcChannels.windowMaximizedChanged, window.isMaximized());
  };
  window.on('maximize', notifyMaximizedChange);
  window.on('unmaximize', notifyMaximizedChange);
}
