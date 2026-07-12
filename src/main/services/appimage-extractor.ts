import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseDesktopEntry } from './desktop-file-parser';

const execFileAsync = promisify(execFile);
const EXTRACT_TIMEOUT_MS = 30_000;
const ICON_EXTENSIONS = ['.png', '.svg', '.svgz', '.xpm'];

export interface ExtractedAppImageInfo {
  name: string | null;
  version: string | null;
  iconTempPath: string | null;
  cleanup: () => Promise<void>;
}

/**
 * Runs the AppImage's built-in `--appimage-extract` to read its embedded
 * .desktop file and icon, without requiring FUSE. Only AppImage type 2
 * supports this; extraction failures are treated as "no metadata available"
 * so callers can fall back to a generic name/icon instead of failing outright.
 */
export async function extractAppImageInfo(appImagePath: string): Promise<ExtractedAppImageInfo> {
  const workDir = await mkdtemp(join(tmpdir(), 'quicklink-'));
  const cleanup = () => removeTempDir(workDir);

  try {
    await execFileAsync(appImagePath, ['--appimage-extract'], {
      cwd: workDir,
      timeout: EXTRACT_TIMEOUT_MS,
    });
  } catch {
    return { name: null, version: null, iconTempPath: null, cleanup };
  }

  const squashfsRoot = join(workDir, 'squashfs-root');
  const desktopEntry = await readFirstDesktopEntry(squashfsRoot);
  const iconTempPath = await locateIcon(squashfsRoot, desktopEntry?.iconName ?? null);

  return {
    name: desktopEntry?.name ?? null,
    version: desktopEntry?.version ?? null,
    iconTempPath,
    cleanup,
  };
}

async function readFirstDesktopEntry(squashfsRoot: string) {
  let entries: string[];
  try {
    entries = await readdir(squashfsRoot);
  } catch {
    return null;
  }

  const desktopFile = entries.find((entry) => entry.endsWith('.desktop'));
  if (!desktopFile) {
    return null;
  }

  const content = await readFile(join(squashfsRoot, desktopFile), 'utf8');
  return parseDesktopEntry(content);
}

async function locateIcon(squashfsRoot: string, iconName: string | null): Promise<string | null> {
  const dirIconPath = join(squashfsRoot, '.DirIcon');
  if (await pathExists(dirIconPath)) {
    return dirIconPath;
  }

  if (iconName) {
    for (const extension of ICON_EXTENSIONS) {
      const candidate = join(squashfsRoot, `${iconName}${extension}`);
      if (await pathExists(candidate)) {
        return candidate;
      }
    }
  }

  return null;
}

async function pathExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * Best-effort cleanup: freshly extracted squashfs trees can briefly race with
 * the filesystem (ENOTEMPTY on a subdirectory that looks empty), so this
 * retries before giving up. A leftover temp directory is harmless clutter in
 * /tmp, so failures here must never surface as a failed "add app" operation.
 */
async function removeTempDir(workDir: string): Promise<void> {
  try {
    await rm(workDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // Ignore: leaving a stray temp directory behind is not worth failing the
    // caller's operation over.
  }
}
