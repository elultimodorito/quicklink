import { chmod, copyFile, mkdir, realpath, rm } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import type { ManagedApp } from '../../shared/types';
import { getApplicationsDir, getBundledDefaultIconPath, getIconsDir } from '../paths';
import { extractAppImageInfo } from './appimage-extractor';
import { removeDesktopEntry, writeDesktopEntry } from './desktop-entry';
import { moveFile } from './fs-utils';
import { getLaunchScriptPath, writeLaunchScript } from './launch-script';
import { makeUniqueSlug } from './slug';
import { readManagedApps, removeManagedApp, upsertManagedApp } from './store';

const VALID_ICON_EXTENSIONS = new Set(['.png', '.svg', '.svgz', '.xpm']);
// Leading underscore is intentional: slugify() never produces one, so this can
// never collide with a real app's per-id icon filename (e.g. an app named
// "Default" would otherwise slug to the same "default.png" this file used).
const SHARED_DEFAULT_ICON_FILENAME = '_default.png';

export async function addManagedApp(sourcePath: string): Promise<ManagedApp> {
  const existingApps = await readManagedApps();
  const fallbackName = basename(sourcePath, extname(sourcePath));

  await chmod(sourcePath, 0o755);
  const extraction = await extractAppImageInfo(sourcePath);

  try {
    const name = extraction.name ?? fallbackName;
    const id = makeUniqueSlug(name, existingApps.map((app) => app.id));
    const execPath = await moveAppImageIntoPlace(sourcePath, id);
    const iconPath = await resolveIconPath(id, extraction.iconTempPath);
    const launchScriptPath = await writeLaunchScript(id, execPath);
    const desktopFilePath = await writeDesktopEntry({
      id,
      name,
      execCommand: launchScriptPath,
      iconPath,
    });

    const now = new Date().toISOString();
    const app: ManagedApp = {
      id,
      name,
      execPath,
      launchScriptPath,
      iconPath,
      desktopFilePath,
      version: extraction.version,
      addedAt: now,
      updatedAt: now,
    };
    await upsertManagedApp(app);
    return app;
  } finally {
    await extraction.cleanup();
  }
}

export async function updateManagedApp(id: string, sourcePath: string): Promise<ManagedApp> {
  const existingApps = await readManagedApps();
  const existing = existingApps.find((app) => app.id === id);
  if (!existing) {
    throw new Error(`No hay ninguna aplicación gestionada con id "${id}"`);
  }

  await chmod(sourcePath, 0o755);
  const extraction = await extractAppImageInfo(sourcePath);

  try {
    const name = extraction.name ?? existing.name;
    const execPath = await moveAppImageIntoPlace(sourcePath, id);
    const iconPath = await resolveIconPath(id, extraction.iconTempPath);
    await cleanupStaleIcon(existing.iconPath, iconPath);
    const launchScriptPath = await writeLaunchScript(id, execPath);
    const desktopFilePath = await writeDesktopEntry({
      id,
      name,
      execCommand: launchScriptPath,
      iconPath,
    });

    const updated: ManagedApp = {
      ...existing,
      name,
      execPath,
      launchScriptPath,
      iconPath,
      desktopFilePath,
      version: extraction.version ?? existing.version,
      updatedAt: new Date().toISOString(),
    };
    await upsertManagedApp(updated);
    return updated;
  } finally {
    await extraction.cleanup();
  }
}

export async function deleteManagedApp(id: string): Promise<void> {
  const apps = await readManagedApps();
  const existing = apps.find((app) => app.id === id);
  if (!existing) {
    return;
  }

  await removeDesktopEntry(id);
  await rm(existing.execPath, { force: true });
  await rm(existing.launchScriptPath ?? getLaunchScriptPath(id), { force: true });
  if (!isSharedDefaultIcon(existing.iconPath)) {
    await rm(existing.iconPath, { force: true });
  }
  await removeManagedApp(id);
}

async function moveAppImageIntoPlace(sourcePath: string, id: string): Promise<string> {
  const applicationsDir = getApplicationsDir();
  await mkdir(applicationsDir, { recursive: true });
  const destination = join(applicationsDir, `${id}.AppImage`);
  await moveFile(sourcePath, destination);
  await chmod(destination, 0o755);
  return destination;
}

async function resolveIconPath(id: string, iconTempPath: string | null): Promise<string> {
  const iconsDir = getIconsDir();
  await mkdir(iconsDir, { recursive: true });

  if (iconTempPath) {
    const resolvedSource = await realpath(iconTempPath);
    const extension = VALID_ICON_EXTENSIONS.has(extname(resolvedSource))
      ? extname(resolvedSource)
      : '.png';
    const destination = join(iconsDir, `${id}${extension}`);
    await copyFile(resolvedSource, destination);
    return destination;
  }

  return ensureDefaultIconSeeded();
}

async function ensureDefaultIconSeeded(): Promise<string> {
  const destination = join(getIconsDir(), SHARED_DEFAULT_ICON_FILENAME);
  try {
    await copyFile(getBundledDefaultIconPath(), destination);
  } catch {
    // Best effort: if the bundled icon is missing, the .desktop entry will keep
    // pointing at this path and the desktop environment will show a generic icon.
  }
  return destination;
}

function isSharedDefaultIcon(iconPath: string): boolean {
  return iconPath.endsWith(SHARED_DEFAULT_ICON_FILENAME);
}

/** Removes an app's previous icon file once it's been replaced, unless it was the shared fallback. */
async function cleanupStaleIcon(previousIconPath: string, newIconPath: string): Promise<void> {
  if (previousIconPath !== newIconPath && !isSharedDefaultIcon(previousIconPath)) {
    await rm(previousIconPath, { force: true });
  }
}
