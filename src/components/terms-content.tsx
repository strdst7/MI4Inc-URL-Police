"use client";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { usePreferences, usePageTitle } from "@/components/preferences-provider";
import type { MessageKey } from "@/lib/i18n/messages";

const SECTIONS: [MessageKey, MessageKey][] = [
  ["terms1Title", "terms1Copy"],
  ["terms2Title", "terms2Copy"],
  ["terms3Title", "terms3Copy"],
  ["terms4Title", "terms4Copy"],
  ["terms5Title", "terms5Copy"],
  ["terms6Title", "terms6Copy"],
];

export function TermsContent() {
  const { t } = usePreferences();
  usePageTitle("termsTitle");
  return (
    <>
      <SiteHeader />
      <main className="shell page-body" id="main-content">
        <div className="page-head">
          <div>
            <span className="label">{t("termsEyebrow")}</span>
            <h1>{t("termsTitle")}</h1>
            <p>{t("termsCopy")}</p>
          </div>
        </div>
        <div className="report-stack">
          {SECTIONS.map(([title, copy], index) => (
            <section className="panel" key={title}>
              <span className="label">{String(index + 1).padStart(2, "0")}</span>
              <h2 className="panel-title-lg">{t(title)}</h2>
              <p className="panel-sub">{t(copy)}</p>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
