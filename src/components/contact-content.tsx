"use client";

import { Mail } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { usePreferences, usePageTitle } from "@/components/preferences-provider";

const EMAIL = "miii@aimirah.com";

export function ContactContent() {
  const { t } = usePreferences();
  usePageTitle("contactTitle");
  return (
    <>
      <SiteHeader />
      <main className="shell page-body" id="main-content">
        <div className="page-head">
          <div>
            <span className="label">{t("contactEyebrow")}</span>
            <h1>{t("contactTitle")}</h1>
            <p>{t("contactCopy")}</p>
          </div>
        </div>
        <div className="report-stack">
          <section className="panel">
            <span className="label">01</span>
            <h2 className="panel-title-lg">{t("contact1Title")}</h2>
            <p className="panel-sub">{t("contact1Copy")}</p>
            <a className="btn-primary" href={`mailto:${EMAIL}`} style={{ marginTop: "var(--s-24)", display: "inline-flex" }}>
              <Mail size={16} /> {t("contactAction")}
            </a>
          </section>
          <section className="panel">
            <span className="label">02</span>
            <h2 className="panel-title-lg">{t("contact2Title")}</h2>
            <p className="panel-sub">{t("contact2Copy")}</p>
          </section>
          <section className="panel">
            <span className="label">03</span>
            <h2 className="panel-title-lg">{t("contact3Title")}</h2>
            <p className="panel-sub">{t("contact3Copy")}</p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
