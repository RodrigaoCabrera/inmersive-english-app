import {
  DICTIONARIES,
  type Language,
  type TranslationKey,
} from './dictionaries';

type Params = Readonly<Record<string, string | number>>;

/**
 * Minimal typed i18n: `t()` resolves a key in the active language with
 * `{param}` interpolation. Language changes notify subscribers so open
 * UI re-renders without a page reload.
 */
export class I18n {
  private readonly listeners = new Set<() => void>();

  constructor(private lang: Language = 'es') {}

  get language(): Language {
    return this.lang;
  }

  t(key: TranslationKey, params?: Params): string {
    const template = DICTIONARIES[this.lang][key];
    if (!params) {
      return template;
    }
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in params ? String(params[name]) : match,
    );
  }

  setLanguage(lang: Language): void {
    if (lang === this.lang) {
      return;
    }
    this.lang = lang;
    for (const listener of [...this.listeners]) {
      listener();
    }
  }

  /** Subscribes to language changes; returns the unsubscribe function. */
  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

/** App-wide instance: UI components import this directly. */
export const i18n = new I18n();
