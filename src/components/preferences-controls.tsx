"use client";

import { useId } from "react";
import { Languages } from "lucide-react";
import { usePreferences } from "@/components/preferences-provider";
import type { Language } from "@/lib/preferences";

export function PreferencesControls({ className = "" }: { className?: string }) {
  const { language, setLanguage, t } = usePreferences();
  const id = useId();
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
    </div>
  );
}
