import { confirmAction, showToast } from './modal';

export async function handleAddApp(): Promise<boolean> {
  const result = await window.quicklink.apps.add();
  if (result.ok) {
    showToast(`"${result.app.name}" se agregó correctamente.`);
    return true;
  }
  if (!result.canceled) {
    showToast(result.error, 'error');
  }
  return false;
}

export async function handleUpdateApp(id: string): Promise<boolean> {
  const result = await window.quicklink.apps.update(id);
  if (result.ok) {
    showToast(`"${result.app.name}" se actualizó correctamente.`);
    return true;
  }
  if (!result.canceled) {
    showToast(result.error, 'error');
  }
  return false;
}

export async function handleRemoveApp(id: string, name: string): Promise<boolean> {
  const confirmed = await confirmAction(
    'Eliminar AppImage',
    `Se eliminará "${name}", su acceso directo y su ícono. Esta acción no se puede deshacer.`,
  );
  if (!confirmed) {
    return false;
  }

  const result = await window.quicklink.apps.remove(id);
  if (result.ok) {
    showToast(`"${name}" se eliminó.`);
    return true;
  }
  showToast(result.error, 'error');
  return false;
}

export async function handleLaunchApp(id: string): Promise<void> {
  const result = await window.quicklink.apps.launch(id);
  if (!result.ok) {
    showToast(result.error, 'error');
  }
}
