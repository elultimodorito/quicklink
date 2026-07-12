import '../styles/theme.css';
import '../styles/titlebar.css';
import '../styles/layout.css';
import '../styles/card.css';
import '../styles/modal.css';

import type { ManagedApp } from '../../shared/types';
import { handleAddApp, handleLaunchApp, handleRemoveApp, handleUpdateApp } from './app-actions';
import { renderAppList } from './app-list';
import { requireElement } from './dom';
import { setupTitlebar } from './titlebar';

let apps: ManagedApp[] = [];

async function refreshApps(): Promise<void> {
  apps = await window.quicklink.apps.list();
  const grid = requireElement<HTMLElement>('#app-grid');
  const emptyState = requireElement<HTMLElement>('#empty-state');

  renderAppList(grid, apps);
  emptyState.hidden = apps.length > 0;
}

function findAppOrThrow(id: string): ManagedApp {
  const app = apps.find((candidate) => candidate.id === id);
  if (!app) {
    throw new Error(`No se encontró la aplicación "${id}" en la lista actual.`);
  }
  return app;
}

async function handleGridClick(event: MouseEvent): Promise<void> {
  const target = event.target as HTMLElement;
  const actionButton = target.closest<HTMLButtonElement>('[data-action]');
  const card = target.closest<HTMLElement>('.app-card');
  if (!actionButton || !card?.dataset.id) {
    return;
  }

  const id = card.dataset.id;
  const action = actionButton.dataset.action;

  if (action === 'launch') {
    await handleLaunchApp(id);
  } else if (action === 'update') {
    if (await handleUpdateApp(id)) {
      await refreshApps();
    }
  } else if (action === 'remove') {
    const app = findAppOrThrow(id);
    if (await handleRemoveApp(id, app.name)) {
      await refreshApps();
    }
  }
}

async function bootstrap(): Promise<void> {
  setupTitlebar();

  requireElement<HTMLButtonElement>('#btn-add').addEventListener('click', async () => {
    if (await handleAddApp()) {
      await refreshApps();
    }
  });

  requireElement<HTMLElement>('#app-grid').addEventListener('click', (event) => {
    void handleGridClick(event);
  });

  await refreshApps();
}

void bootstrap();
