"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { bm, en, type MessageKey, type TranslationParams } from "@/lib/i18n/messages";
import { getLanguageSnapshot, getThemeSnapshot, isLanguage, isTheme, LOCALE, persistLanguagePreference, persistThemePreference, subscribeLanguage, subscribeTheme, type Language, type Theme } from "@/lib/preferences";

export type Translate = (key: MessageKey, params?: TranslationParams) => string;
interface PreferencesContextValue {
  language: Language;
  locale: string;
  setLanguage: (value: Language) => void;
  theme: Theme;
  setTheme: (value: Theme) => void;
  t: Translate;
  formatDate: (value: string | Date, options?: Intl.DateTimeFormatOptions) => string;
}
const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children, initialLanguage = "en", initialTheme = "system" }: { children: ReactNode; initialLanguage?: Language; initialTheme?: Theme }) {
  const serverSnapshot = useMemo(() => ({ language: initialLanguage }), [initialLanguage]);
  const getServerSnapshot = useCallback(() => serverSnapshot, [serverSnapshot]);
  const { language } = useSyncExternalStore(subscribeLanguage, getLanguageSnapshot, getServerSnapshot);
  const themeServerSnapshot = useMemo(() => ({ theme: initialTheme }), [initialTheme]);
  const getThemeServerSnapshot = useCallback(() => themeServerSnapshot, [themeServerSnapshot]);
  const { theme } = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => { document.documentElement.lang = language; }, [language]);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  const setLanguage = useCallback((value: Language) => {
    if (!isLanguage(value)) return;
    persistLanguagePreference(value);
    setAnnouncement(value === "ms" ? "Bahasa Melayu dipilih." : "English selected.");
  }, []);
  const setTheme = useCallback((value: Theme) => {
    if (!isTheme(value)) return;
    persistThemePreference(value);
    setAnnouncement(value === "light" ? "Light theme selected." : value === "dark" ? "Dark theme selected." : "System theme selected.");
  }, []);

  const value = useMemo<PreferencesContextValue>(() => {
    const t: Translate = (key, params) => {
      const template = language === "ms" ? bm[key] : en[key];
      return template.replace(/\{(\w+)\}/g, (match, name: string) => params?.[name] === undefined ? match : String(params[name]));
    };
    return {
      language, locale: LOCALE[language], setLanguage, theme, setTheme, t,
      formatDate: (date, options) => new Date(date).toLocaleString(LOCALE[language], options ?? { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
    };
  }, [language, setLanguage, theme, setTheme]);

  return <PreferencesContext.Provider value={value}>{children}<span className="sr-only" role="status" aria-live="polite">{announcement}</span></PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences must be used within PreferencesProvider");
  return context;
}
export function usePageTitle(key: MessageKey) {
  const { t } = usePreferences();
  useEffect(() => { document.title = `${t(key)} · Aimirah Signal`; }, [key, t]);
}
