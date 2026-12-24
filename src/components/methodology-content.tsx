"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, LockKeyhole, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SampleButton } from "@/components/scan";
import { usePreferences, usePageTitle } from "@/components/preferences-provider";
import { categoryDescription, categoryLabel } from "@/lib/i18n/shared";
import type { MessageKey } from "@/lib/i18n/messages";
import { CATEGORY_KEYS, CATEGORY_META } from "@/lib/types";

export interface IntegrationStatus { name: string; configured: boolean; purpose: MessageKey; variable: string }
const PIPELINE: MessageKey[] = ["pipeline1", "pipeline2", "pipeline3", "pipeline4", "pipeline5", "pipeline6", "pipeline7"];
const MEASURED: MessageKey[] = ["measured1", "measured2", "measured3", "measured4", "measured5", "measured6"];
const EXCLUDED: MessageKey[] = ["excluded1", "excluded2", "excluded3", "excluded4", "excluded5"];
const SECURITY: [MessageKey, MessageKey][] = [["security1", "security1Copy"], ["security2", "security2Copy"], ["security3", "security3Copy"]];

export function MethodologyContent({ integrations }: { integrations: IntegrationStatus[] }) {
  const { t, language } = usePreferences();
  usePageTitle("methodTitle");
  return (
    <>
      <SiteHeader />
      <main className="shell page-body" id="main-content">
        <div className="page-head">
          <div>
            <span className="label">{t("methodEyebrow")}</span>
            <h1>{t("methodTitle")}</h1>
            <p>{t("methodCopy")}</p>
          </div>
        </div>
        <div className="report-stack">
          <section className="panel">
            <span className="label">01</span>
            <h2 className="panel-title-lg">{t("methodScan")}</h2>
            <p className="panel-sub">{t("methodScanCopy")}</p>
            <div className="metric-grid" style={{ marginTop: "var(--s-24)" }}>
              {PIPELINE.map((step, index) => <div className="metric-tile" key={step}><div className="metric-label">{t("methodStep", { number: index + 1 })}</div><div className="metric-note" style={{ color: "var(--bone)", fontSize: "14px", marginTop: "var(--s-8)" }}>{t(step)}</div></div>)}
            </div>
          </section>

          <section className="panel">
            <span className="label">02</span>
            <h2 className="panel-title-lg">{t("methodArithmetic")}</h2>
            <p className="panel-sub">{t("methodArithmeticCopy")}</p>
            <div className="table-wrap" style={{ marginTop: "var(--s-24)" }}>
              <table className="data-table">
                <thead><tr><th>{t("category")}</th><th>{t("overallWeight")}</th><th>{t("coverage")}</th></tr></thead>
                <tbody>{CATEGORY_KEYS.map((key) => <tr key={key}><td className="cell-strong">{categoryLabel(language, key, true)}</td><td className="mono">{Math.round(CATEGORY_META[key].weight * 100)}%</td><td className="muted">{categoryDescription(language, key)}</td></tr>)}</tbody>
              </table>
            </div>
          </section>

          <div className="grid-2">
            <section className="panel"><div className="panel-head"><div><h2>{t("methodMeasured")}</h2></div><CheckCircle2 size={18} className="panel-head-icon" /></div><ul className="limitation-list">{MEASURED.map((key) => <li key={key}>{t(key)}</li>)}</ul></section>
            <section className="panel"><div className="panel-head"><div><h2>{t("methodNotFabricated")}</h2></div><ShieldCheck size={18} className="panel-head-icon" /></div><ul className="limitation-list">{EXCLUDED.map((key) => <li key={key}>{t(key)}</li>)}</ul></section>
          </div>

          <section className="panel">
            <div className="panel-head"><div><h2>{t("securityControls")}</h2></div><LockKeyhole size={18} className="panel-head-icon" /></div>
            <div className="metric-grid">{SECURITY.map(([title, copy]) => <div className="metric-tile" key={title}><div className="metric-label">{t(title)}</div><div className="metric-note" style={{ color: "var(--bone)", fontSize: "14px", marginTop: "var(--s-8)" }}>{t(copy)}</div></div>)}</div>
          </section>

          <section className="panel anchor-offset" id="privacy">
            <span className="label">03</span>
            <h2 className="panel-title-lg">{t("methodPrivacy")}</h2>
            <p className="panel-sub">{t("methodPrivacyCopy")}</p>
          </section>

          <section className="panel">
            <span className="label">04</span>
            <h2 className="panel-title-lg">{t("methodIntegrations")}</h2>
            <div className="table-wrap" style={{ marginTop: "var(--s-24)" }}>
              <table className="data-table">
                <thead><tr><th>{t("integration")}</th><th>{t("status")}</th><th>{t("purpose")}</th><th>{t("variable")}</th></tr></thead>
                <tbody>{integrations.map((item) => <tr key={item.name}><td className="cell-strong">{item.name === "OpenAI-compatible AI narrative" ? t("integrationAi") : item.name}</td><td><span className={`pill ${item.configured ? "bad" : ""}`}>{t(item.configured ? "configured" : "notConfigured")}</span></td><td className="muted">{t(item.purpose)}</td><td className="mono">{item.variable}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="panel-sub">{t("noKeyRequired")}</p>
          </section>

          <section className="panel">
            <span className="label">{t("practice")}</span>
            <h2 className="panel-title-lg">{t("practiceTitle")}</h2>
            <p className="panel-sub">{t("practiceCopy")}</p>
            <div className="row" style={{ marginTop: "var(--s-24)" }}>
              <SampleButton className="btn-primary btn-sm" labelKey="openSampleReport" />
              <Link href="/#analyze" className="btn-outline btn-sm">{t("runLive")} <ExternalLink size={14} /></Link>
              <Link href="/reports" className="btn-ghost btn-sm">{t("navReports")} <ArrowRight size={14} /></Link>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
