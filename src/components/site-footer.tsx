"use client";

import Link from "next/link";
import { Brand } from "@/components/brand";
import { usePreferences } from "@/components/preferences-provider";

export function SiteFooter() {
  const { t } = usePreferences();
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand />
            <p className="footer-product">Aimirah Signal</p>
            <p className="footer-copy">{t("footerCopy")}</p>
          </div>
          <nav className="footer-links">
            <Link href="/#analyze">{t("newAnalysis")}</Link>
            <Link href="/reports">{t("reportHistory")}</Link>
            <Link href="/compare">{t("compareScans")}</Link>
            <Link href="/methodology">{t("navMethodology")}</Link>
            <Link href="/methodology#privacy">{t("navPrivacy")}</Link>
            <Link href="/terms">{t("footerTerms")}</Link>
            <Link href="/contact">{t("footerContact")}</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>{t("rights", { year: new Date().getFullYear() })}</span>
          <span>{t("footerDisclaimer")}</span>
        </div>
      </div>
    </footer>
  );
}
