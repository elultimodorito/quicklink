import { createElement, requireElement } from './dom';

export function confirmAction(title: string, message: string): Promise<boolean> {
  return new Promise((resolve) => {
    const overlay = buildOverlay(title, message, (confirmed) => {
      overlay.remove();
      resolve(confirmed);
    });
    requireElement('#modal-root').appendChild(overlay);
  });
}

export function showToast(message: string, variant: 'info' | 'error' = 'info'): void {
  const toast = createElement('div', {
    className: variant === 'error' ? 'toast toast--error' : 'toast',
    text: message,
  });
  requireElement('#modal-root').appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
}

function buildOverlay(
  title: string,
  message: string,
  onDecision: (confirmed: boolean) => void,
): HTMLDivElement {
  const overlay = createElement('div', { className: 'modal-overlay' });
  const modal = createElement('div', { className: 'modal' });
  const heading = createElement('h2', { className: 'modal__title', text: title });
  const body = createElement('p', { className: 'modal__message', text: message });
  const actions = createElement('div', { className: 'modal__actions' });

  const cancelBtn = createElement('button', {
    className: 'btn btn--small btn--ghost',
    text: 'Cancelar',
  });
  const confirmBtn = createElement('button', {
    className: 'btn btn--small btn--accent',
    text: 'Confirmar',
  });

  cancelBtn.addEventListener('click', () => onDecision(false));
  confirmBtn.addEventListener('click', () => onDecision(true));
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      onDecision(false);
    }
  });

  actions.append(cancelBtn, confirmBtn);
  modal.append(heading, body, actions);
  overlay.append(modal);
  return overlay;
}
