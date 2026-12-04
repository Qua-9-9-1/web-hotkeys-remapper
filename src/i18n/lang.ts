/** Interface languages. English is the default; French is picked for French browsers. */
export type Lang = 'en' | 'fr';

export const LANGS: Lang[] = ['en', 'fr'];

export const LANG_NAMES: Record<Lang, string> = { en: 'English', fr: 'Français' };

/** Text available in every language. Plain strings are language-neutral (names, symbols). */
export type Localized = Record<Lang, string>;
export type Text = string | Localized;

export function tr(text: Text, lang: Lang): string {
  return typeof text === 'string' ? text : text[lang];
}

const STORAGE_KEY = 'keyboard-remapper:lang';

export function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

/** Saved choice first, then the browser language. */
export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    // Storage unavailable: fall back to the browser language.
  }
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((l) => l?.toLowerCase().startsWith('fr')) ? 'fr' : 'en';
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Not persisted: the choice still applies to this session.
  }
}
