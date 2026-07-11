import { i18n } from '../i18n/I18n';
import type { Language } from '../i18n/dictionaries';
import { actionButton, el, PANEL_CSS } from './dom';

/**
 * Full-screen start menu. Also hosts the language toggle; switching
 * re-renders in place (no reload) and reports the change upward so it
 * can be persisted in settings.
 */
export class MainMenu {
  private root: HTMLElement | null = null;
  private onStart: (() => void) | null = null;
  private onLanguageChange: ((lang: Language) => void) | null = null;

  show(onStart: () => void, onLanguageChange: (lang: Language) => void): void {
    this.onStart = onStart;
    this.onLanguageChange = onLanguageChange;
    this.root ??= document.body.appendChild(el('div', PANEL_CSS));
    this.render();
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }

  private render(): void {
    if (!this.root) {
      return;
    }
    const title = el(
      'div',
      'font-size:3rem;font-weight:800;letter-spacing:0.02em',
      i18n.t('menu.title'),
    );
    const tagline = el(
      'div',
      'font-size:1.15rem;opacity:0.85;margin-bottom:1rem',
      i18n.t('menu.tagline'),
    );
    const start = actionButton(i18n.t('menu.start'), () => this.onStart?.());
    const language = actionButton(
      i18n.t('menu.language', { lang: i18n.language.toUpperCase() }),
      () => {
        const next: Language = i18n.language === 'es' ? 'en' : 'es';
        i18n.setLanguage(next);
        this.onLanguageChange?.(next);
        this.render();
      },
    );
    language.style.background = 'transparent';
    language.style.color = '#9fb6d4';
    language.style.border = '1px solid #3a4a63';

    this.root.replaceChildren(title, tagline, start, language);
  }
}
