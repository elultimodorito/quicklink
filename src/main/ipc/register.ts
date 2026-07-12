import { BrowserWindow } from 'electron';
import { registerAppHandlers } from './apps';
import { registerWindowControls } from './window-controls';

export function registerIpcHandlers(window: BrowserWindow): void {
  registerWindowControls(window);
  registerAppHandlers(window);
}
