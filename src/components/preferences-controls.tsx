"use client";

import { useId } from "react";
import { Languages, Monitor, Moon, Sun } from "lucide-react";
import { usePreferences } from "@/components/preferences-provider";
import type { Language, Theme } from "@/lib/preferences";

export function PreferencesControls({ className = "" }: { className?: string }) {
  const { language, setLanguage, theme, setTheme, t } = usePreferences();
  const id = useId();
  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  return (
    <div className={`preferences-controls ${className}`}>
      <div className="language-control">
        <Languages size={14} aria-hidden="true" />
        <label className="sr-only" htmlFor={`${id}-language`}>{t("language")}</label>
        <select id={`${id}-language`} value={language} onChange={(event) => setLanguage(event.target.value as Language)} aria-label={t("language")} title={t("language")}>
          <option value="en" lang="en">EN</option>
          <option value="ms" lang="ms">BM</option>
        </select>
      </div>
      <div className="theme-control">
        <ThemeIcon size={14} aria-hidden="true" />
        <label className="sr-only" htmlFor={`${id}-theme`}>{t("theme")}</label>
        <select id={`${id}-theme`} value={theme} onChange={(event) => setTheme(event.target.value as Theme)} aria-label={t("theme")} title={t("theme")}>
          <option value="system">{t("themeSystem")}</option>
          <option value="light">{t("themeLight")}</option>
          <option value="dark">{t("themeDark")}</option>
        </select>
      </div>
    </div>
  );
}
