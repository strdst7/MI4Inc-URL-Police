"use client";

import Link from "next/link";
import { ArrowRight, FileQuestion } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { usePreferences } from "@/components/preferences-provider";

export function NotFoundContent() {
  const { t } = usePreferences();
  return (
    <>
      <SiteHeader />
      <main className="shell not-found" id="main-content">
        <div className="empty-state">
          <FileQuestion size={32} className="muted" />
          <h3>{t("unavailable")}</h3>
          <p>{t("unavailableCopy")}</p>
          <div className="row">
            <Link href="/reports" className="btn-primary btn-sm">{t("viewHistory")}</Link>
            <Link href="/#analyze" className="btn-outline btn-sm">{t("startAnalysis")} <ArrowRight size={14} /></Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
