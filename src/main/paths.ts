import { app } from 'electron';
import { homedir } from 'node:os';
import { join } from 'node:path';

export function getApplicationsDir(): string {
  return join(homedir(), 'Applications');
}

export function getDesktopEntriesDir(): string {
  return join(homedir(), '.local', 'share', 'applications');
}

export function getIconsDir(): string {
  return join(app.getPath('userData'), 'icons');
}

export function getScriptsDir(): string {
  return join(app.getPath('userData'), 'bin');
}

export function getStoreFilePath(): string {
  return join(app.getPath('userData'), 'quicklink-store.json');
}

/** Bundled seed icon shipped with the app (read via Node fs, works inside asar). */
export function getBundledDefaultIconPath(): string {
  return join(app.getAppPath(), 'resources', 'default-icon.png');
}
