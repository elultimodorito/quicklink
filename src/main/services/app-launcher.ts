import { spawn } from 'node:child_process';

/**
 * Launches a managed app via its generated wrapper script (see
 * launch-script.ts), which already knows how to recover from a missing
 * FUSE 2 install. This function only needs to catch the (rarer) case where
 * the script itself can't even be spawned, e.g. missing permissions.
 */
export function launchManagedApp(scriptPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(scriptPath, [], { detached: true, stdio: 'ignore' });

    child.once('error', (error) => reject(error));
    child.once('spawn', () => {
      child.unref();
      resolve();
    });
  });
}
