import { i18n } from '../i18n/I18n';
import { actionButton, el, PANEL_CSS } from './dom';

const LINE_CSS =
  'max-width:28rem;text-align:center;opacity:0.9;font-size:1.05rem';

/**
 * First-time tutorial: shown once before the player's first zone, explains
 * movement, interaction, activities and how progress is measured.
 */
export class Tutorial {
  private root: HTMLElement | null = null;

  show(onContinue: () => void): void {
    this.root ??= document.body.appendChild(el('div', PANEL_CSS));
    this.root.replaceChildren(
      el('div', 'font-size:2rem;font-weight:800', i18n.t('tutorial.title')),
      el('div', LINE_CSS, i18n.t('tutorial.move')),
      el('div', LINE_CSS, i18n.t('tutorial.interact')),
      el('div', LINE_CSS, i18n.t('tutorial.activity')),
      el('div', LINE_CSS, i18n.t('tutorial.progress')),
      actionButton(i18n.t('tutorial.continue'), () => {
        this.hide();
        onContinue();
      }),
    );
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }
}
