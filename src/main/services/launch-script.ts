import { chmod, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getScriptsDir } from '../paths';

export function getLaunchScriptPath(id: string): string {
  return join(getScriptsDir(), `${id}.sh`);
}

/**
 * Writes a small POSIX wrapper script that actually launches the AppImage.
 * Both the in-app "Abrir" button and the external .desktop shortcut run this
 * script, so both get the same resilience: many distros (Fedora included)
 * ship FUSE 3 but not the FUSE 2 compatibility library most AppImages dlopen
 * to mount themselves, so a direct run can fail almost instantly with no
 * visible error. The script tries the normal run first (fast, uses FUSE when
 * available) and only falls back to --appimage-extract-and-run (no FUSE
 * needed) if that first attempt dies within a couple of seconds.
 */
export async function writeLaunchScript(id: string, execPath: string): Promise<string> {
  const scriptPath = getLaunchScriptPath(id);
  await mkdir(getScriptsDir(), { recursive: true });
  await writeFile(scriptPath, buildScript(execPath), 'utf8');
  await chmod(scriptPath, 0o755);
  return scriptPath;
}

function buildScript(execPath: string): string {
  const escapedPath = execPath.replace(/'/g, `'\\''`);

  return [
    '#!/bin/sh',
    `APP='${escapedPath}'`,
    'START=$(date +%s)',
    '"$APP" "$@"',
    'STATUS=$?',
    'ELAPSED=$(( $(date +%s) - START ))',
    'if [ "$STATUS" -ne 0 ] && [ "$ELAPSED" -lt 2 ]; then',
    '  exec "$APP" --appimage-extract-and-run "$@"',
    'fi',
    'exit "$STATUS"',
    '',
  ].join('\n');
}
