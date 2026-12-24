"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, ChevronDown, Copy, Database, Download, ExternalLink, FileSpreadsheet, FileText, Globe2, Info, LayoutDashboard, Lightbulb, ListChecks, Printer, ShieldAlert, type LucideIcon } from "lucide-react";
import { Brand } from "@/components/brand";
import { PreferencesControls } from "@/components/preferences-controls";
import { usePreferences } from "@/components/preferences-provider";
import { ReScanButton, SampleButton } from "@/components/scan";
import { ActionPlanPanel, CategoryPanel, EvidencePanel, OverviewPanel, type ReportTab } from "@/components/report-panels";
import { exportCsv, exportJson, copyText } from "@/lib/export";
import { categoryLabel } from "@/lib/i18n/shared";
import type { MessageKey } from "@/lib/i18n/messages";
import { CATEGORY_KEYS, type CategoryKey, type FullReport } from "@/lib/types";

const TABS: { id: ReportTab; label: MessageKey; icon: LucideIcon }[] = [
  { id: "overview", label: "navOverview", icon: LayoutDashboard },
  { id: "recommendations", label: "actionPlan", icon: ListChecks },
  { id: "performance", label: "categoryPerformance", icon: Lightbulb },
  { id: "seo", label: "categorySeo", icon: Globe2 },
  { id: "accessibility", label: "categoryAccessibility", icon: CheckCircle2 },
  { id: "security", label: "categorySecurity", icon: ShieldAlert },
  { id: "content", label: "categoryContent", icon: FileText },
  { id: "mobile", label: "categoryMobile", icon: Database },
  { id: "evidence", label: "evidenceLimits", icon: Info },
];

export function ReportWorkspace({ report }: { report: FullReport }) {
  const { t, language, formatDate } = usePreferences();
  const [tab, setTab] = useState<ReportTab>("overview");
  const [exportOpen, setExportOpen] = useState(false);
  const [toast, setToast] = useState<MessageKey | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const exportButton = useRef<HTMLButtonElement>(null);
  const payload = report.payload;
  const isCategory = CATEGORY_KEYS.includes(tab as CategoryKey);
  const activeTab = TABS.find((item) => item.id === tab)!;
  const tabLabel = (id: ReportTab) => CATEGORY_KEYS.includes(id as CategoryKey) ? categoryLabel(language, id as CategoryKey) : t(TABS.find((item) => item.id === id)!.label);
  useEffect(() => { document.title = `${t("reportFor", { host: report.host })} · Aimirah Signal`; }, [t, report.host]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 3000); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => {
    if (!exportOpen) return;
    const menu = exportRef.current;
    menu?.querySelector<HTMLButtonElement>(".menu-item")?.focus();
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setExportOpen(false); exportButton.current?.focus(); }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const items = Array.from(menu?.querySelectorAll<HTMLButtonElement>(".menu-item") ?? []);
        const index = items.indexOf(document.activeElement as HTMLButtonElement);
        items[(index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
      }
    };
    document.addEventListener("keydown", keyboard);
    return () => document.removeEventListener("keydown", keyboard);
  }, [exportOpen]);
  function exportAction(action: () => void, message: MessageKey) { action(); setExportOpen(false); setToast(message); exportButton.current?.focus(); }
  function tabButton(id: ReportTab, score = false) {
    const item = TABS.find((entry) => entry.id === id)!;
    return (
      <button key={id} className={`tab-button${tab === id ? " active" : ""}`} aria-pressed={tab === id} onClick={() => setTab(id)}>
        <item.icon size={15} />{tabLabel(id)}{score && <span className="tab-score">{payload.scores[id as CategoryKey]}</span>}
      </button>
    );
  }

  return (
    <div className="report-page">
      <div className="report-topbar no-print">
        <div className="shell report-topbar-inner">
          <Brand compact />
          <span className="report-divider" />
          <div className="report-url"><Globe2 size={14} /><strong>{report.host}</strong><span className="pill">{t(payload.source === "fixture" ? "sample" : "live")}</span></div>
          <PreferencesControls className="report-preferences" />
          <div className="report-actions">
            <Link href="/reports" className="btn-outline btn-sm btn-icon" title={t("allReports")} aria-label={t("allReports")}><ArrowLeft size={15} /></Link>
            {payload.source === "live" ? <ReScanButton url={payload.normalizedUrl} /> : <SampleButton labelKey="newSample" />}
            <div style={{ position: "relative" }} ref={exportRef}>
              <button ref={exportButton} className="btn-primary btn-sm" onClick={() => setExportOpen((value) => !value)} aria-expanded={exportOpen} aria-haspopup="menu"><Download size={14} />{t("export")}<ChevronDown size={13} /></button>
              {exportOpen && (
                <div className="export-popover" role="menu" aria-label={t("export")}>
                  <button className="menu-item" role="menuitem" onClick={() => exportAction(() => exportJson(report), "jsonDownloaded")}><FileText size={15} />{t("exportJson")}</button>
                  <button className="menu-item" role="menuitem" onClick={() => exportAction(() => exportCsv(report, language), "csvDownloaded")}><FileSpreadsheet size={15} />{t("exportCsv")}</button>
                  <button className="menu-item" role="menuitem" onClick={() => exportAction(() => window.print(), "printOpening")}><Printer size={15} />{t("exportPrint")}</button>
                  <button className="menu-item" role="menuitem" onClick={() => { setExportOpen(false); void copyText(window.location.href).then((ok) => setToast(ok ? "linkCopied" : "copyFailed")); }}><Copy size={15} />{t("exportLink")}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="shell report-layout">
        <aside className="report-sidebar no-print">
          <nav aria-label={t("analysisLabel")}>
            <div className="sidebar-title">01 · {t("analysisLabel")}</div>
            {TABS.slice(0, 2).map((item) => tabButton(item.id))}
            <div className="sidebar-title">02 · {t("scoreCategories")}</div>
            {CATEGORY_KEYS.map((key) => tabButton(key, true))}
            <div className="sidebar-title">03 · {t("auditTrail")}</div>
            {tabButton("evidence")}
            <div className="sidebar-foot note">{formatDate(report.createdAt)}<br />{t("reportNumber", { id: report.id.slice(0, 8) })}</div>
          </nav>
        </aside>

        <main className="report-main" id="main-content" tabIndex={-1}>
          <div className="mobile-tabs no-print">{TABS.map((item) => tabButton(item.id))}</div>
          <div className="report-heading">
            <div>
              <span className="label">{t(isCategory ? activeTab.label : tab === "overview" ? "executiveView" : tab === "recommendations" ? "actionPlan" : "auditTrail")}</span>
              <h1>{tab === "overview" ? t("reportFor", { host: report.host }) : tab === "recommendations" ? t("actionTitle") : tab === "evidence" ? t("evidenceTitle") : categoryLabel(language, tab as CategoryKey, true)}</h1>
              <p>{tab === "overview" ? t("reportMeta", { source: t(payload.source === "fixture" ? "sourceFixture" : "sourceLive"), date: formatDate(report.createdAt), count: payload.checks.length }) : tab === "recommendations" ? t("recDerived", { count: payload.recommendations.length }) : tab === "evidence" ? t("evidenceCopy") : t("categoryMeta", { count: payload.checks.filter((c) => c.category === tab).length, score: payload.scores[tab as CategoryKey] })}</p>
            </div>
            <a className="btn-outline btn-sm no-print" href={payload.finalUrl} target="_blank" rel="noopener noreferrer">{t("visitSite")} <ExternalLink size={13} /></a>
          </div>
          <div className="fade-in" key={tab}>
            {tab === "overview" && <OverviewPanel report={report} onTab={setTab} />}
            {tab === "recommendations" && <ActionPlanPanel report={report} />}
            {tab === "evidence" && <EvidencePanel report={report} />}
            {isCategory && <CategoryPanel report={report} category={tab as CategoryKey} />}
          </div>
        </main>
      </div>

      {toast && <div className="toast no-print" role="status">{t(toast)}</div>}
      {exportOpen && <button className="export-backdrop no-print" tabIndex={-1} aria-label={t("closeExport")} onClick={() => setExportOpen(false)} />}
    </div>
  );
}
