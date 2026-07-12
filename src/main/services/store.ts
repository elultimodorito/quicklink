import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { ManagedApp } from '../../shared/types';
import { getStoreFilePath } from '../paths';

export async function readManagedApps(): Promise<ManagedApp[]> {
  const filePath = getStoreFilePath();
  try {
    const raw = await readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ManagedApp[]) : [];
  } catch {
    return [];
  }
}

export async function writeManagedApps(apps: readonly ManagedApp[]): Promise<void> {
  const filePath = getStoreFilePath();
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(apps, null, 2), 'utf8');
}

export async function upsertManagedApp(app: ManagedApp): Promise<ManagedApp[]> {
  const apps = await readManagedApps();
  const index = apps.findIndex((existing) => existing.id === app.id);
  if (index === -1) {
    apps.push(app);
  } else {
    apps[index] = app;
  }
  await writeManagedApps(apps);
  return apps;
}

export async function removeManagedApp(id: string): Promise<ManagedApp[]> {
  const apps = await readManagedApps();
  const remaining = apps.filter((existing) => existing.id !== id);
  await writeManagedApps(remaining);
  return remaining;
}
