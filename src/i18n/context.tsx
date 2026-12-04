import { createContext, useContext } from 'react';
import { MESSAGES, type Messages } from './messages';
import { tr, type Lang, type Text } from './lang';

interface I18n {
  lang: Lang;
  /** UI strings of the current language. */
  t: Messages;
  /** Resolves a language-neutral or localized text (action labels, profile notes…). */
  tx: (text: Text) => string;
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18n>({
  lang: 'en',
  t: MESSAGES.en,
  tx: (text) => tr(text, 'en'),
  setLang: () => {},
});

export const I18nProvider = I18nContext.Provider;

export function makeI18n(lang: Lang, setLang: (lang: Lang) => void): I18n {
  return { lang, t: MESSAGES[lang], tx: (text) => tr(text, lang), setLang };
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}
