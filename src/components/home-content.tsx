"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, Check, Code2, FileSearch, Gauge, Globe2, Layers3, LockKeyhole, ScanSearch, ShieldCheck, Smartphone, type LucideIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AnalyzeForm, SampleButton } from "@/components/scan";
import { RecentReports } from "@/components/recent-reports";
import { usePreferences, usePageTitle } from "@/components/preferences-provider";
import { categoryLabel } from "@/lib/i18n/shared";
import { metricText } from "@/lib/i18n/audit";
import type { MessageKey } from "@/lib/i18n/messages";
import { CATEGORY_KEYS, CATEGORY_META, scoreColor, type AuditMetric, type CategoryKey, type Scores } from "@/lib/types";

const FEATURES: { key: CategoryKey; icon: LucideIcon; title: MessageKey; copy: MessageKey }[] = [
  { key: "performance", icon: Gauge, title: "featurePerf", copy: "featurePerfCopy" },
  { key: "seo", icon: FileSearch, title: "featureSeo", copy: "featureSeoCopy" },
  { key: "accessibility", icon: ScanSearch, title: "featureA11y", copy: "featureA11yCopy" },
  { key: "security", icon: ShieldCheck, title: "featureSecurity", copy: "featureSecurityCopy" },
  { key: "content", icon: Layers3, title: "featureContent", copy: "featureContentCopy" },
  { key: "mobile", icon: Smartphone, title: "featureMobile", copy: "featureMobileCopy" },
];
const STEPS: { icon: LucideIcon; title: MessageKey; copy: MessageKey }[] = [
  { icon: Globe2, title: "step1Title", copy: "step1Copy" },
  { icon: Code2, title: "step2Title", copy: "step2Copy" },
  { icon: Check, title: "step3Title", copy: "step3Copy" },
];
const INTEGRITY: MessageKey[] = ["integrity1", "integrity2", "integrity3", "integrity4"];

/** Numbered mono label, a one-line statement, then the work. */
function SectionHead({ index, title, action }: { index: string; title: string; action?: ReactNode }) {
  return (
    <header className="sec-head">
      <span className="sec-index">{index}</span>
      <h2 className="sec-title">{title}</h2>
      {action && <div className="sec-action">{action}</div>}
    </header>
  );
}

/**
 * Only the fields the hero readout renders. The full 26 kB fixture report used
 * to be serialized into the RSC payload, which bloated the HTML for no reason.
 */
export interface HomeSample {
  finalUrl: string;
  statusCode: number;
  scores: Scores;
  signals: number;
  fixes: number;
  metrics: AuditMetric[];
}

export function HomeContent({ sample }: { sample: HomeSample }) {
  const { t, language } = usePreferences();
  usePageTitle("navOverview");
  const { signals, fixes } = sample;
  const stats = [
    { value: signals, label: t("statSignals") },
    { value: CATEGORY_KEYS.length, label: t("statCategories") },
    { value: fixes, label: t("statFixes") },
    { value: 0, label: t("statFabricated") },
  ];
  const readoutMetrics = sample.metrics.map((metric) => ({ value: metric.value, ...metricText(language, metric) }));

  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <section className="hero">
          <div className="shell grid12 hero-grid">
            <div className="hero-main">
              <p className="label">MI4, Inc · aimirah-systems</p>
              <h1>{t("heroTitle1")}<em>{t("heroTitleAccent")}</em>{t("heroTitle2")}</h1>
              <p className="hero-line">{t("heroLine")}</p>
              <div id="analyze" className="hero-form"><AnalyzeForm /></div>
              <ul className="hero-notes">
                <li><BadgeCheck size={14} />{t("noAccount")}</li>
                <li><LockKeyhole size={14} />{t("ssrfFetch")}</li>
                <li><BarChart3 size={14} />{t("deterministicScoring")}</li>
              </ul>
              <div className="hero-sample"><SampleButton /></div>
            </div>

            <div className="readout-wrap">
              <aside className="readout" aria-label={t("samplePreview")}>
                <div className="readout-bar">
                  <span className="mono">GET {sample.finalUrl}</span>
                  <span className="readout-status">HTTP {sample.statusCode}</span>
                </div>
                <div className="readout-head">
                  <div>
                    <span className="label">{t("overallScore")}</span>
                    <div className="readout-score">{sample.scores.overall}<small>/100</small></div>
                  </div>
                  <span className="pill">{t("sampleFixture")}</span>
                </div>
                <ul className="readout-rows">
                  {CATEGORY_KEYS.map((key) => (
                    <li key={key}>
                      <span>{categoryLabel(language, key)}</span>
                      <span className="readout-track" aria-hidden="true"><i style={{ width: `${sample.scores[key]}%`, background: scoreColor(sample.scores[key]) }} /></span>
                      <strong>{sample.scores[key]}</strong>
                    </li>
                  ))}
                </ul>
                <dl className="readout-metrics">
                  {readoutMetrics.map((metric) => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}
                </dl>
                <p className="readout-foot">{t("previewEvidence", { signals, fixes })}</p>
              </aside>
            </div>
          </div>
          <div className="shell"><hr className="signal-rule" /></div>
        </section>

        <section className="stats-strip" aria-label={t("measuredSignals")}>
          <div className="shell stats-grid">
            {stats.map((stat) => <div className="stat" key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <SectionHead index="01" title={t("recentTitle")} action={<Link href="/reports" className="btn-outline btn-sm">{t("allReports")} <ArrowUpRight size={14} /></Link>} />
            <RecentReports limit={3} />
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <SectionHead index="02" title={t("worksTitle")} />
            <ol className="steps">
              {STEPS.map((step, index) => (
                <li className="step" key={step.title}>
                  <div className="step-meta"><span>{t("methodStep", { number: index + 1 })}</span><step.icon size={16} /></div>
                  <h3>{t(step.title)}</h3>
                  <p>{t(step.copy)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <SectionHead index="03" title={t("measuredTitle")} />
            <div className="tiles">
              {FEATURES.map((feature) => (
                <article className="tile" key={feature.key}>
                  <div className="tile-top"><feature.icon size={18} /><span>{t("weightPercent", { value: Math.round(CATEGORY_META[feature.key].weight * 100) })}</span></div>
                  <h3>{t(feature.title)}</h3>
                  <p>{t(feature.copy)}</p>
                  <span className="tile-foot">{categoryLabel(language, feature.key)} · {sample.scores[feature.key]}/100</span>
                </article>
              ))}
            </div>
            <div className="statement">
              <div className="statement-main">
                <span className="label">{t("integrity")}</span>
                <h3>{t("integrityTitle")}</h3>
                <p>{t("integrityCopy")}</p>
                <Link href="/methodology" className="btn-outline btn-sm">{t("readMethod")} <ArrowRight size={14} /></Link>
              </div>
              <ul className="integrity-list statement-side">
                {INTEGRITY.map((key) => <li key={key} className="integrity-item"><Check size={16} />{t(key)}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <SectionHead index="04" title={t("qaTitle")} />
            <div className="qa-list">
              <article className="qa-item">
                <h3>{t("qa1Q")}</h3>
                <p>{t("qa1A")}</p>
              </article>
              <article className="qa-item">
                <h3>{t("qa2Q")}</h3>
                <p>{t("qa2A")}</p>
              </article>
              <article className="qa-item">
                <h3>{t("qa3Q")}</h3>
                <p>{t("qa3A")}</p>
              </article>
              <article className="qa-item">
                <h3>{t("qa4Q")}</h3>
                <p>{t("qa4A")}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="cta-band">
          <div className="shell cta-inner">
            <div className="cta-copy">
              <span className="label">05 · {t("startEvidence")}</span>
              <h2>{t("bottomTitle")}</h2>
              <p className="cta-line">{t("bottomCopy")}</p>
            </div>
            <div className="cta-form">
              <AnalyzeForm />
              <div className="cta-links">
                <SampleButton labelKey="sampleReport" />
                <Link href="/compare" className="btn-ghost btn-sm">{t("compareReports")} <ArrowRight size={14} /></Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
