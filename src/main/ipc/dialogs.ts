import { BrowserWindow, dialog } from 'electron';

export async function pickAppImageFile(window: BrowserWindow): Promise<string | null> {
  const result = await dialog.showOpenDialog(window, {
    title: 'Selecciona un archivo AppImage',
    properties: ['openFile'],
    filters: [
      { name: 'AppImage', extensions: ['AppImage', 'appimage'] },
      { name: 'Todos los archivos', extensions: ['*'] },
    ],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
}
