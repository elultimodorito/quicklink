import { contextBridge, ipcRenderer } from 'electron';
import { IpcChannels } from '../shared/ipc-channels';
import type { QuickLinkApi } from '../shared/types';

const quickLinkApi: QuickLinkApi = {
  window: {
    minimize: () => ipcRenderer.send(IpcChannels.windowMinimize),
    maximizeToggle: () => ipcRenderer.send(IpcChannels.windowMaximizeToggle),
    close: () => ipcRenderer.send(IpcChannels.windowClose),
    onMaximizedChange: (callback) => {
      const listener = (_event: Electron.IpcRendererEvent, isMaximized: boolean) =>
        callback(isMaximized);
      ipcRenderer.on(IpcChannels.windowMaximizedChanged, listener);
      return () => ipcRenderer.removeListener(IpcChannels.windowMaximizedChanged, listener);
    },
  },
  apps: {
    list: () => ipcRenderer.invoke(IpcChannels.appsList),
    add: () => ipcRenderer.invoke(IpcChannels.appsAdd),
    update: (id) => ipcRenderer.invoke(IpcChannels.appsUpdate, id),
    remove: (id) => ipcRenderer.invoke(IpcChannels.appsRemove, id),
    launch: (id) => ipcRenderer.invoke(IpcChannels.appsLaunch, id),
  },
};

contextBridge.exposeInMainWorld('quicklink', quickLinkApi);
