import { BrowserWindow, ipcMain } from 'electron';
import { IpcChannels } from '../../shared/ipc-channels';
import type { AppMutationResult, SimpleResult } from '../../shared/types';
import { addManagedApp, deleteManagedApp, updateManagedApp } from '../services/app-manager';
import { launchManagedApp } from '../services/app-launcher';
import { readManagedApps } from '../services/store';
import { pickAppImageFile } from './dialogs';

export function registerAppHandlers(window: BrowserWindow): void {
  ipcMain.handle(IpcChannels.appsList, () => readManagedApps());

  ipcMain.handle(IpcChannels.appsAdd, async (): Promise<AppMutationResult> => {
    const filePath = await pickAppImageFile(window);
    if (!filePath) {
      return { ok: false, canceled: true };
    }
    try {
      const app = await addManagedApp(filePath);
      return { ok: true, app };
    } catch (error) {
      return { ok: false, canceled: false, error: describeError(error) };
    }
  });

  ipcMain.handle(
    IpcChannels.appsUpdate,
    async (_event, id: string): Promise<AppMutationResult> => {
      const filePath = await pickAppImageFile(window);
      if (!filePath) {
        return { ok: false, canceled: true };
      }
      try {
        const app = await updateManagedApp(id, filePath);
        return { ok: true, app };
      } catch (error) {
        return { ok: false, canceled: false, error: describeError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.appsRemove,
    async (_event, id: string): Promise<SimpleResult> => {
      try {
        await deleteManagedApp(id);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: describeError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.appsLaunch,
    async (_event, id: string): Promise<SimpleResult> => {
      try {
        const apps = await readManagedApps();
        const app = apps.find((candidate) => candidate.id === id);
        if (!app) {
          return { ok: false, error: 'La aplicación ya no está registrada.' };
        }
        await launchManagedApp(app.launchScriptPath ?? app.execPath);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: describeError(error) };
      }
    },
  );
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}
