import { i18n } from '../i18n/I18n';
import { button, dots, el } from '../kit/components';
import { ensureTheme } from '../kit/theme';

/**
 * Caption card for the first-visit flyover: place name, what it's for,
 * progress dots and a skip button. Sits at the bottom so the aerial view
 * stays clear.
 */
export class TourOverlay {
  private root: HTMLElement | null = null;

  show(
    title: string,
    body: string,
    index: number,
    total: number,
    onSkip: () => void,
  ): void {
    ensureTheme();
    this.root ??= document.body.appendChild(el('div', 'ie-tour'));
    this.root.replaceChildren(
      el('h3', 'ie-tour-title', title),
      el('p', 'ie-tour-body', body),
      dots(total, index),
      button(i18n.t('tour.skip'), onSkip, {
        variant: 'ghost',
        icon: 'arrowRight',
        iconAfter: true,
      }),
    );
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }
}
