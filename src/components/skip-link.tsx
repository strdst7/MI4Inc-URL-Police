"use client";

import { usePreferences } from "@/components/preferences-provider";

/** First focusable element on every page: jumps keyboard and screen-reader users past the header. */
export function SkipLink() {
  const { t } = usePreferences();
  return <a className="skip-link" href="#main-content">{t("skipToContent")}</a>;
}
