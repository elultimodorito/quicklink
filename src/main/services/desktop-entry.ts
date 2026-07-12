import { execFile } from 'node:child_process';
import { chmod, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { getDesktopEntriesDir } from '../paths';

export interface DesktopEntryOptions {
  id: string;
  name: string;
  execCommand: string;
  iconPath: string;
}

export function getDesktopFilePath(id: string): string {
  return join(getDesktopEntriesDir(), `quicklink-${id}.desktop`);
}

export async function writeDesktopEntry(options: DesktopEntryOptions): Promise<string> {
  const filePath = getDesktopFilePath(options.id);
  const contents = buildDesktopEntryContents(options);

  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, contents, 'utf8');
  await chmod(filePath, 0o755);
  await refreshDesktopDatabase();

  return filePath;
}

export async function removeDesktopEntry(id: string): Promise<void> {
  await rm(getDesktopFilePath(id), { force: true });
  await refreshDesktopDatabase();
}

function buildDesktopEntryContents(options: DesktopEntryOptions): string {
  const escapedExec = options.execCommand.replace(/"/g, '\\"');

  return [
    '[Desktop Entry]',
    'Version=1.0',
    'Type=Application',
    `Name=${options.name}`,
    `Exec="${escapedExec}" %U`,
    `Icon=${options.iconPath}`,
    'Categories=Utility;',
    'Comment=Managed by QuickLink',
    'Terminal=false',
    'X-QuickLink-Managed=true',
    '',
  ].join('\n');
}

/** Best-effort desktop database refresh so launchers pick up changes immediately. */
async function refreshDesktopDatabase(): Promise<void> {
  await new Promise<void>((resolve) => {
    execFile('update-desktop-database', [getDesktopEntriesDir()], () => resolve());
  });
}
