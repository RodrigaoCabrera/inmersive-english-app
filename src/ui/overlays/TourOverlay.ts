import { i18n } from '../i18n/I18n';
import { actionButton, el } from './dom';

/**
 * Caption card for the first-visit flyover: place name, what it's for,
 * progress dots and a skip button. Sits at the bottom so the aerial view
 * stays clear.
 */
export class TourOverlay {
  private root: HTMLElement | null = null;

  show(title: string, body: string, index: number, total: number, onSkip: () => void): void {
    this.root ??= document.body.appendChild(
      el(
        'div',
        'position:fixed;bottom:2.2rem;left:50%;transform:translateX(-50%);' +
          'z-index:15;display:flex;flex-direction:column;align-items:center;' +
          'gap:0.6rem;padding:1.1rem 1.6rem;max-width:34rem;width:calc(100% - 3rem);' +
          'background:rgb(10 14 24 / 85%);border:1px solid rgb(159 182 212 / 30%);' +
          'border-radius:18px;color:#f2f5fa;font-family:system-ui,sans-serif;' +
          'text-align:center;backdrop-filter:blur(6px)',
      ),
    );

    const dots = Array.from({ length: total }, (_, i) =>
      i === index ? '●' : '○',
    ).join(' ');
    const skip = actionButton(i18n.t('tour.skip'), onSkip);
    skip.style.background = 'transparent';
    skip.style.color = '#9fb6d4';
    skip.style.border = '1px solid #3a4a63';
    skip.style.fontSize = '0.92rem';
    skip.style.padding = '0.45rem 1.1rem';

    this.root.replaceChildren(
      el('div', 'font-size:1.35rem;font-weight:800', title),
      el('div', 'font-size:1rem;opacity:0.9;line-height:1.5', body),
      el('div', 'font-size:0.8rem;opacity:0.6;letter-spacing:0.3em', dots),
      skip,
    );
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }
}
