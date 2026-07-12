export interface ParsedDesktopEntry {
  name: string | null;
  iconName: string | null;
  version: string | null;
}

/**
 * Minimal INI-style parser for the `[Desktop Entry]` section of a .desktop file.
 * AppImages embed a plain, well-formed file here, so a full spec parser is not needed.
 */
export function parseDesktopEntry(content: string): ParsedDesktopEntry {
  const lines = content.split(/\r?\n/);
  let inTargetSection = false;
  const values = new Map<string, string>();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith('[')) {
      inTargetSection = line === '[Desktop Entry]';
      continue;
    }
    if (!inTargetSection || line.length === 0 || line.startsWith('#')) {
      continue;
    }

    const separatorIndex = line.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    if (!values.has(key)) {
      values.set(key, value);
    }
  }

  return {
    name: values.get('Name') ?? null,
    iconName: values.get('Icon') ?? null,
    version: values.get('X-AppImage-Version') ?? null,
  };
}
