import { copyFile, rename, unlink } from 'node:fs/promises';

interface NodeErrnoException extends Error {
  code?: string;
}

/** Moves a file, falling back to copy+delete when source and destination are on different filesystems. */
export async function moveFile(source: string, destination: string): Promise<void> {
  try {
    await rename(source, destination);
  } catch (error) {
    if ((error as NodeErrnoException).code !== 'EXDEV') {
      throw error;
    }
    await copyFile(source, destination);
    await unlink(source);
  }
}
