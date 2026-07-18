import { describe, expect, it, vi } from 'vitest';
import { I18n } from '../../src/ui/i18n/I18n';
import { DICTIONARIES, en, es } from '../../src/ui/i18n/dictionaries';

describe('I18n', () => {
  it('defaults to Spanish', () => {
    const i18n = new I18n();
    expect(i18n.language).toBe('es');
    expect(i18n.t('menu.start')).toBe('Jugar');
  });

  it('interpolates {params} and leaves unknown placeholders visible', () => {
    const i18n = new I18n();
    expect(i18n.t('results.score', { correct: 3, total: 12 })).toBe(
      'Aciertos: 3/12',
    );
    expect(i18n.t('hud.xp', {})).toBe('{xp} XP');
  });

  it('switches language at runtime and notifies subscribers', () => {
    const i18n = new I18n();
    const listener = vi.fn();
    const unsubscribe = i18n.onChange(listener);

    i18n.setLanguage('en');
    expect(i18n.t('menu.start')).toBe('Play');
    expect(listener).toHaveBeenCalledTimes(1);

    i18n.setLanguage('en'); // no-op: same language
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    i18n.setLanguage('es');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('dictionaries', () => {
  it('every language covers exactly the same keys as es', () => {
    const reference = Object.keys(es).sort();
    for (const [language, dictionary] of Object.entries(DICTIONARIES)) {
      expect(Object.keys(dictionary).sort(), `language: ${language}`).toEqual(
        reference,
      );
    }
  });

  it('en has no untranslated Spanish leftovers', () => {
    expect(en['menu.start']).not.toBe(es['menu.start']);
    expect(en['hint.interact']).not.toBe(es['hint.interact']);
  });

  it('strings carry no emojis or symbol arrows (icons are SVG, in components)', () => {
    const banned = /[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}]/u;
    for (const [language, dictionary] of Object.entries(DICTIONARIES)) {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(banned.test(value), `${language}:${key} → "${value}"`).toBe(
          false,
        );
      }
    }
  });
});
