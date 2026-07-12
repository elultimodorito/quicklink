import { requireElement } from './dom';

export function setupTitlebar(): void {
  const minimizeBtn = requireElement<HTMLButtonElement>('#btn-minimize');
  const maximizeBtn = requireElement<HTMLButtonElement>('#btn-maximize');
  const closeBtn = requireElement<HTMLButtonElement>('#btn-close');

  minimizeBtn.addEventListener('click', () => window.quicklink.window.minimize());
  maximizeBtn.addEventListener('click', () => window.quicklink.window.maximizeToggle());
  closeBtn.addEventListener('click', () => window.quicklink.window.close());

  window.quicklink.window.onMaximizedChange((isMaximized) => {
    maximizeBtn.innerHTML = isMaximized ? '&#10064;' : '&#9633;';
    maximizeBtn.setAttribute('aria-label', isMaximized ? 'Restaurar' : 'Maximizar');
  });
}
