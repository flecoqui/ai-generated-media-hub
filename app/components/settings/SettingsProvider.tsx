'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import de from '../../translations/de.json';
import en from '../../translations/en.json';
import es from '../../translations/es.json';
import fr from '../../translations/fr.json';
import it from '../../translations/it.json';
import ja from '../../translations/ja.json';
import ka from '../../translations/ka.json';
import ko from '../../translations/ko.json';
import nl from '../../translations/nl.json';
import pt from '../../translations/pt.json';
import ta from '../../translations/ta.json';
import sv from '../../translations/sv.json';
import zhHant from '../../translations/zh-Hant.json';

export type ThemeId = 'blue' | 'green' | 'grey' | 'orange' | 'purple';

export type LanguageId =
  | 'en'
  | 'fr'
  | 'de'
  | 'it'
  | 'es'
  | 'pt'
  | 'nl'
  | 'zh-Hant'
  | 'ja'
  | 'ko'
  | 'ta'
  | 'sv'
  | 'ka';

interface ThemeOption {
  id: ThemeId;
  labelKey: string;
}

interface LanguageOption {
  id: LanguageId;
  labelKey: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  { id: 'blue', labelKey: 'settings.themes.blue' },
  { id: 'green', labelKey: 'settings.themes.green' },
  { id: 'grey', labelKey: 'settings.themes.grey' },
  { id: 'orange', labelKey: 'settings.themes.orange' },
  { id: 'purple', labelKey: 'settings.themes.purple' },
];

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'en', labelKey: 'languages.en' },
  { id: 'fr', labelKey: 'languages.fr' },
  { id: 'de', labelKey: 'languages.de' },
  { id: 'it', labelKey: 'languages.it' },
  { id: 'es', labelKey: 'languages.es' },
  { id: 'pt', labelKey: 'languages.pt' },
  { id: 'nl', labelKey: 'languages.nl' },
  { id: 'zh-Hant', labelKey: 'languages.zh-Hant' },
  { id: 'ja', labelKey: 'languages.ja' },
  { id: 'ko', labelKey: 'languages.ko' },
  { id: 'ta', labelKey: 'languages.ta' },
  { id: 'sv', labelKey: 'languages.sv' },
  { id: 'ka', labelKey: 'languages.ka' },
];

type TranslationDictionary = Record<string, unknown>;

const DICTIONARIES: Record<LanguageId, TranslationDictionary> = {
  en,
  fr,
  de,
  it,
  es,
  pt,
  nl,
  'zh-Hant': zhHant,
  ja,
  ko,
  ta,
  sv,
  ka,
};

interface SettingsContextValue {
  theme: ThemeId;
  language: LanguageId;
  themes: ThemeOption[];
  languages: LanguageOption[];
  setTheme: (theme: ThemeId) => void;
  setLanguage: (language: LanguageId) => void;
  t: (key: string, values?: Record<string, string | number>, defaultMessage?: string) => string;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

const THEME_STORAGE_KEY = 'mediahub.theme';
const LANGUAGE_STORAGE_KEY = 'mediahub.language';

function getFromDictionary(dictionary: TranslationDictionary, key: string): string | undefined {
  return key.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in acc) {
      return (acc as TranslationDictionary)[part];
    }
    return undefined;
  }, dictionary) as string | undefined;
}

function interpolate(message: string, values?: Record<string, string | number>) {
  if (!values) {
    return message;
  }

  return message.replace(/\{\{(\w+)\}\}/g, (match, token) => {
    const replacement = values[token];
    return replacement !== undefined ? String(replacement) : match;
  });
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>('blue');
  const [language, setLanguageState] = useState<LanguageId>('en');

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageId | null;
    const browserLanguage = window.navigator?.language?.toLowerCase();

    if (storedTheme && THEME_OPTIONS.some((option) => option.id === storedTheme)) {
      setThemeState(storedTheme);
    }

    if (storedLanguage && LANGUAGE_OPTIONS.some((option) => option.id === storedLanguage)) {
      setLanguageState(storedLanguage);
      return;
    }

    if (browserLanguage) {
      const match = LANGUAGE_OPTIONS.find((option) => browserLanguage.startsWith(option.id));
      if (match) {
        setLanguageState(match.id);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.dataset.theme = theme;

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.lang = language;

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    }
  }, [language]);

  const dictionary = useMemo(() => DICTIONARIES[language] ?? DICTIONARIES.en, [language]);
  const fallbackDictionary = DICTIONARIES.en;

  const translate = useCallback(
    (key: string, values?: Record<string, string | number>, defaultMessage?: string) => {
      const message =
        getFromDictionary(dictionary, key) ??
        (language !== 'en' ? getFromDictionary(fallbackDictionary, key) : undefined) ??
        defaultMessage ??
        key;

      return interpolate(message, values);
    },
    [dictionary, fallbackDictionary, language],
  );

  const handleThemeChange = useCallback((nextTheme: ThemeId) => {
    setThemeState(nextTheme);
  }, []);

  const handleLanguageChange = useCallback((nextLanguage: LanguageId) => {
    setLanguageState(nextLanguage);
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      theme,
      language,
      themes: THEME_OPTIONS,
      languages: LANGUAGE_OPTIONS,
      setTheme: handleThemeChange,
      setLanguage: handleLanguageChange,
      t: translate,
    }),
    [handleLanguageChange, handleThemeChange, language, theme, translate],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }

  return context;
}
