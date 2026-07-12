import type { ManagedApp } from '../../shared/types';
import { createElement, toFileUrl } from './dom';

export function renderAppList(container: HTMLElement, apps: readonly ManagedApp[]): void {
  container.replaceChildren(...apps.map(buildCard));
}

function buildCard(app: ManagedApp): HTMLElement {
  const card = createElement('article', { className: 'app-card' });
  card.dataset.id = app.id;

  const stamp = createElement('div', { className: 'app-card__stamp' });
  const icon = createElement('img', {
    className: 'app-card__icon',
    attributes: { src: toFileUrl(app.iconPath), alt: '' },
  });
  const name = createElement('h2', { className: 'app-card__name', text: app.name });
  const meta = buildMeta(app);
  const actions = buildActions();

  card.append(stamp, icon, name, meta, actions);
  return card;
}

function buildMeta(app: ManagedApp): HTMLElement {
  const meta = createElement('div', { className: 'app-card__meta' });
  if (app.version) {
    meta.append(
      createElement('span', {
        className: 'app-card__badge app-card__badge--version',
        text: app.version,
      }),
    );
  }
  return meta;
}

function buildActions(): HTMLElement {
  const actions = createElement('div', { className: 'app-card__actions' });

  const launchBtn = createElement('button', {
    className: 'btn btn--small btn--accent',
    text: 'Abrir',
    attributes: { 'data-action': 'launch', type: 'button' },
  });
  const updateBtn = createElement('button', {
    className: 'btn btn--small',
    text: 'Actualizar',
    attributes: { 'data-action': 'update', type: 'button' },
  });
  const removeBtn = createElement('button', {
    className: 'btn btn--small btn--danger',
    text: 'Eliminar',
    attributes: { 'data-action': 'remove', type: 'button' },
  });

  actions.append(launchBtn, updateBtn, removeBtn);
  return actions;
}
