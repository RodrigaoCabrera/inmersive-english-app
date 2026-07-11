import { i18n } from '../i18n/I18n';
import { actionButton, el, PANEL_CSS } from './dom';

export class PauseOverlay {
  private root: HTMLElement | null = null;

  show(onResume: () => void): void {
    this.hide();
    this.root = document.body.appendChild(el('div', PANEL_CSS));
    this.root.append(
      el('div', 'font-size:2.2rem;font-weight:800', i18n.t('pause.title')),
      actionButton(i18n.t('pause.resume'), onResume),
    );
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }
}
