"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, FileSpreadsheet, Info, XCircle, type LucideIcon } from "lucide-react";
import { ScoreRing } from "@/components/score-ring";
import { usePreferences } from "@/components/preferences-provider";
import { categoryDescription, categoryLabel, effortLabel, priorityLabel, scoreLabel, statusLabel } from "@/lib/i18n/shared";
import { headerLabel, localizedCheck, localizedRecommendation, metricText, quickWins, reportLimitation, reportSummary, reportWarning } from "@/lib/i18n/audit";
import { exportCsv } from "@/lib/export";
import { CATEGORY_KEYS, CATEGORY_META, scoreColor, type AuditCheck, type AuditMetric, type CategoryKey, type CheckStatus, type FullReport, type Scores } from "@/lib/types";

export type ReportTab = "overview" | "recommendations" | CategoryKey | "evidence";
const STATUS_ICON: Record<CheckStatus, LucideIcon> = { pass: CheckCircle2, warn: AlertTriangle, fail: XCircle, info: Info };
const TONE: Record<CheckStatus, string> = { pass: "good", warn: "warn", fail: "bad", info: "info" };

function CheckRow({ report, check }: { report: FullReport; check: AuditCheck }) {
  const { t, language } = usePreferences();
  const Icon = STATUS_ICON[check.status];
  const localized = localizedCheck(language, report.payload, check);
  return (
    <div className="check-row">
      <span className={`check-status ${check.status}`}><Icon size={14} /></span>
      <div className="check-body">
        <strong>{localized.label}</strong>
        <p>{localized.detail}</p>
        {check.evidence && <p><code>{check.evidence}</code></p>}
        {localized.fix && check.status !== "pass" && <p className="check-fix"><b>{t("suggestedFixLabel")}</b> {localized.fix}</p>}
      </div>
      <div className="check-right">
        <span className={`pill ${TONE[check.status]}`}>{statusLabel(language, check.status)}</span>
        {check.status !== "info" && <span className="note">{t("weight", { value: check.weight })}</span>}
      </div>
    </div>
  );
}

function Metrics({ metrics }: { metrics: AuditMetric[] }) {
  const { language } = usePreferences();
  return (
    <div className="metric-grid">
      {metrics.map((metric) => {
        const text = metricText(language, metric);
        return (
          <div className="metric-tile" key={metric.label}>
            <div className="metric-label">{text.label}</div>
            <div className="metric-value">{metric.value}</div>
            <div className="metric-note">{text.note}</div>
          </div>
        );
      })}
    </div>
  );
}

function RadarChart({ scores }: { scores: Scores }) {
  const { t, language } = usePreferences();
  const center = { x: 165, y: 138 }, radius = 88;
  const point = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / CATEGORY_KEYS.length - Math.PI / 2;
    const distance = (radius * value) / 100;
    return `${(center.x + Math.cos(angle) * distance).toFixed(1)},${(center.y + Math.sin(angle) * distance).toFixed(1)}`;
  };
  const polygon = (value: number) => CATEGORY_KEYS.map((_, index) => point(index, value)).join(" ");
  return (
    <svg viewBox="0 0 330 280" width="100%" height="260" role="img" aria-label={t("radarLabel")}>
      {[25, 50, 75, 100].map((level) => <polygon key={level} points={polygon(level)} fill="none" stroke="var(--hairline)" strokeWidth="1" />)}
      {CATEGORY_KEYS.map((key, index) => {
        const [x, y] = point(index, 100).split(",").map(Number);
        return <line key={key} x1={center.x} y1={center.y} x2={x} y2={y} stroke="var(--hairline)" strokeWidth="1" />;
      })}
      <polygon points={CATEGORY_KEYS.map((key, index) => point(index, scores[key])).join(" ")} fill="rgba(236, 233, 226, 0.06)" stroke="var(--bone)" strokeWidth="1.5" />
      {CATEGORY_KEYS.map((key, index) => {
        const angle = (Math.PI * 2 * index) / CATEGORY_KEYS.length - Math.PI / 2;
        return <text key={key} x={center.x + Math.cos(angle) * (radius + 26)} y={center.y + Math.sin(angle) * (radius + 20)} textAnchor="middle" dominantBaseline="middle" fontSize="9" fill="var(--bone-2)" fontFamily="var(--font-mono)">{categoryLabel(language, key)} {scores[key]}</text>;
      })}
    </svg>
  );
}

export function OverviewPanel({ report, onTab }: { report: FullReport; onTab: (tab: ReportTab) => void }) {
  const { t, language } = usePreferences();
  const p = report.payload, wins = quickWins(language, p);
  const failing = p.checks.filter((check) => check.status === "fail").sort((a, b) => b.weight - a.weight);
  const warnings = p.checks.filter((check) => check.status === "warn");
  const passing = p.checks.filter((check) => check.status === "pass");
  return (
    <div className="report-stack">
      <div className="panel report-summary">
        <ScoreRing score={p.scores.overall} size={128} stroke={8} label={t("overall")} />
        <div>
          <span className="label">{t("signalSummary")} · {t(p.summarySource === "ai" ? "aiNarrative" : "deterministicEngine")}</span>
          <p className="summary-text">{reportSummary(language, p)}</p>
          <div className="summary-pills">
            <span className="pill">{t(p.source === "fixture" ? "sourceFixture" : "sourceLive")}</span>
            <span className="pill">{t("engineVersion", { version: p.engineVersion })}</span>
            <span className="pill">HTTP {p.statusCode}</span>
            <span className="pill">{t("scoredChecks", { count: p.checks.filter((c) => c.status !== "info").length })}</span>
          </div>
        </div>
      </div>

      <div className="category-grid">
        {CATEGORY_KEYS.map((key) => (
          <button key={key} className="card score-card" onClick={() => onTab(key)}>
            <ScoreRing score={p.scores[key]} size={64} stroke={5} label="" />
            <div className="score-meta">
              <strong>{categoryLabel(language, key)}</strong>
              <span>{scoreLabel(language, p.scores[key])} · {t("weightPercent", { value: Math.round(CATEGORY_META[key].weight * 100) })}</span>
              <div className="bar-track"><i style={{ width: `${p.scores[key]}%`, background: scoreColor(p.scores[key]) }} /></div>
            </div>
          </button>
        ))}
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head"><div><h2>{t("categoryProfile")}</h2><p className="panel-sub">{t("categoryProfileCopy")}</p></div></div>
          <RadarChart scores={p.scores} />
        </div>
        <div className="panel">
          <div className="panel-head"><div><h2>{t("measuredSignals")}</h2><p className="panel-sub">{t("measuredSignalsCopy")}</p></div></div>
          <Metrics metrics={p.metrics.slice(0, 8)} />
          <div className="metric-grid-status">
            <span className="pill">{t("passedCount", { count: passing.length })}</span>
            <span className="pill warn">{t("warnCount", { count: warnings.length })}</span>
            <span className="pill bad">{t("failCount", { count: failing.length })}</span>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-head"><div><h2>{t("criticalFindings")}</h2><p className="panel-sub">{t("criticalCopy")}</p></div><XCircle size={18} className="panel-head-icon" /></div>
          {failing.length ? <div className="check-list">{failing.slice(0, 4).map((check) => <CheckRow key={check.id} check={check} report={report} />)}</div> : <p className="panel-sub">{t("noFailing")}</p>}
        </div>
        <div className="panel">
          <div className="panel-head"><div><h2>{t("quickWins")}</h2><p className="panel-sub">{t("quickWinsCopy")}</p></div><CheckCircle2 size={18} className="panel-head-icon" /></div>
          {wins.length ? <ol className="quick-wins">{wins.map((item, index) => <li className="quick-win" key={index}><span className="rec-index">{index + 1}</span><span>{item}</span></li>)}</ol> : <p className="panel-sub">{t("noQuickWins")}</p>}
          <button className="btn-outline btn-sm" style={{ marginTop: "var(--s-24)" }} onClick={() => onTab("recommendations")}>{t("fullActionPlan")}</button>
        </div>
      </div>
    </div>
  );
}

export function CategoryPanel({ report, category }: { report: FullReport; category: CategoryKey }) {
  const { t, language } = usePreferences();
  const p = report.payload, checks = p.checks.filter((check) => check.category === category);
  return (
    <div className="report-stack">
      <div className="panel">
        <div className="panel-head">
          <div className="row" style={{ gap: "var(--s-24)", flexWrap: "nowrap", alignItems: "flex-start" }}>
            <ScoreRing score={p.scores[category]} size={88} />
            <div>
              <h2>{categoryLabel(language, category, true)}</h2>
              <p className="panel-sub">{categoryDescription(language, category)}</p>
              <p className="panel-sub">{t("categoryWeighted", { checks: checks.filter((c) => c.status !== "info").length, weight: Math.round(CATEGORY_META[category].weight * 100) })}</p>
            </div>
          </div>
        </div>
        <div className="check-list">{checks.map((check) => <CheckRow key={`${category}-${check.id}`} check={check} report={report} />)}</div>
      </div>

      {category === "performance" && (
        <div className="panel"><div className="panel-head"><div><h2>{t("deliveryMetrics")}</h2><p className="panel-sub">{t("deliveryCopy")}</p></div></div><Metrics metrics={p.metrics} /></div>
      )}
      {category === "security" && (
        <div className="panel">
          <div className="panel-head"><div><h2>{t("headerEvidence")}</h2><p className="panel-sub">{t("headerEvidenceCopy")}</p></div></div>
          <div className="metric-grid">
            {Object.entries(p.securityHeaders).map(([key, value]) => (
              <div className="metric-tile" key={key}>
                <div className="metric-label">{headerLabel(language, key)}</div>
                <div className="metric-value" style={{ fontSize: "var(--s-20)" }}>{typeof value === "boolean" ? t(value ? "present" : "absent") : String(value || t("notDisclosed"))}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      {(category === "seo" || category === "content") && (
        <div className="panel">
          <div className="panel-head"><div><h2>{t("pageFacts")}</h2><p className="panel-sub">{t("pageFactsCopy")}</p></div></div>
          <div className="table-wrap">
            <table className="data-table">
              <tbody>
                <tr><th>{t("fieldTitle")}</th><td>{p.page.title || "—"}</td></tr>
                <tr><th>{t("fieldDescription")}</th><td>{p.page.description || "—"}</td></tr>
                <tr><th>{t("fieldCanonical")}</th><td className="mono">{p.page.canonical || "—"}</td></tr>
                <tr><th>{t("fieldLanguage")}</th><td>{p.page.language || "—"} · {p.page.h1[0] || "—"}</td></tr>
                <tr><th>{t("fieldStructure")}</th><td>{t("structureValue", { headings: p.page.headingCount, links: p.page.linkCount, images: p.page.imageCount, scripts: p.page.scriptCount })}</td></tr>
                <tr><th>{t("categoryContent")}</th><td>{t("contentValue", { words: p.page.wordCount, ratio: p.page.textRatio, blocks: p.page.jsonLdBlocks, tags: p.page.ogTags })}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function ActionPlanPanel({ report }: { report: FullReport }) {
  const { t, language } = usePreferences();
  const [openRec, setOpenRec] = useState<string | null>(null);
  const p = report.payload, wins = quickWins(language, p);
  return (
    <div className="report-stack">
      <div className="panel">
        <span className="label">{t("twoHour")}</span>
        <h2 className="panel-title-lg">{t("twoHourTitle")}</h2>
        <p className="panel-sub">{t("twoHourCopy")}</p>
        <ol className="quick-wins">
          {wins.map((item, index) => <li className="quick-win" key={index}><span className="rec-index">{index + 1}</span><span>{item}</span></li>)}
        </ol>
      </div>
      <div className="panel">
        <div className="panel-head">
          <div><h2>{t("remediation")}</h2><p className="panel-sub">{t("remediationCopy", { count: p.recommendations.length })}</p></div>
          <button className="btn-outline btn-sm" onClick={() => exportCsv(report, language)}><FileSpreadsheet size={14} />CSV</button>
        </div>
        {p.recommendations.map((original, index) => {
          const item = localizedRecommendation(language, p, original), id = `${item.category}-${item.id}`;
          return (
            <div className="rec-item" key={id}>
              <button className="rec-trigger" aria-expanded={openRec === id} aria-controls={`rec-${id}`} onClick={() => setOpenRec(openRec === id ? null : id)}>
                <span className="rec-index">{index + 1}</span>
                <span className="rec-main">
                  <span className="rec-title">{item.title}</span>
                  <span className="rec-meta">
                    <span className={`pill ${item.priority === "high" ? "bad" : item.priority === "medium" ? "warn" : ""}`}>{t("prioritySuffix", { value: priorityLabel(language, item.priority) })}</span>
                    <span className="pill">{t("effortSuffix", { value: effortLabel(language, item.effort) })}</span>
                    <span className="pill">{categoryLabel(language, item.category)}</span>
                  </span>
                </span>
                <ChevronDown size={16} className={`rec-chevron${openRec === id ? " open" : ""}`} />
              </button>
              {openRec === id && (
                <div className="rec-detail" id={`rec-${id}`}>
                  <div><strong>{t("whyMatters")}</strong><p>{item.why}</p></div>
                  <div><strong>{t("suggestedFix")}</strong><p>{item.fix}</p></div>
                  <div><strong>{t("expectedImpact")}</strong><p>{item.impact}</p></div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EvidencePanel({ report }: { report: FullReport }) {
  const { t, language, formatDate } = usePreferences();
  const p = report.payload;
  return (
    <div className="report-stack">
      <div className="panel">
        <div className="panel-head"><div><h2>{t("provenance")}</h2><p className="panel-sub">{t("provenanceCopy")}</p></div></div>
        <div className="table-wrap">
          <table className="data-table">
            <tbody>
              <tr><th>{t("requestedUrl")}</th><td className="mono">{p.normalizedUrl}</td></tr>
              <tr><th>{t("finalUrl")}</th><td className="mono">{p.finalUrl}</td></tr>
              <tr><th>{t("analyzedAt")}</th><td>{formatDate(p.analyzedAt)}</td></tr>
              <tr><th>{t("redirectsLabel")}</th><td>HTTP {p.statusCode} · {t("hops", { count: p.metrics.find((m) => m.label === "Redirects")?.value ?? "0" })}</td></tr>
              <tr><th>{t("metricResponse")}</th><td>{p.metrics.find((m) => m.label === "Response time")?.value ?? "—"}</td></tr>
              <tr><th>{t("engineSource")}</th><td>v{p.engineVersion} · {t(p.source === "fixture" ? "sourceFixture" : "sourceLive")}</td></tr>
              <tr><th>{t("reportId")}</th><td className="mono">{report.id}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><div><h2>{t("optionalLighthouse")}</h2><p className="panel-sub">{t("lighthouseCopy")}</p></div></div>
        {p.lighthouse ? (
          <>
            <div className="category-grid">
              {(["performance", "accessibility", "seo", "bestPractices"] as const).map((key) => (
                <div className="metric-tile" key={key}>
                  <div className="metric-label">{key === "bestPractices" ? t("bestPractices") : categoryLabel(language, key)}</div>
                  <div className="metric-value">{p.lighthouse![key]}</div>
                  <div className="metric-note">{t("strategy", { value: p.lighthouse!.strategy })}</div>
                </div>
              ))}
            </div>
            <div className="check-list" style={{ marginTop: "var(--s-24)" }}>
              {p.lighthouse.metrics.map((metric) => (
                <div className="check-row" key={metric.label}>
                  <span className="check-status"><Info size={14} /></span>
                  <div className="check-body"><strong>{metric.label}</strong><p>{t("displayValue", { value: metric.value })}</p></div>
                  <span className="pill">{metric.score ?? "—"}/100</span>
                </div>
              ))}
            </div>
          </>
        ) : <p className="panel-sub">{t("lighthouseMissing")}</p>}
      </div>

      {p.warnings.length > 0 && (
        <div className="panel">
          <div className="panel-head"><div><h2>{t("scanNotes")}</h2><p className="panel-sub">{t("scanNotesCopy")}</p></div><AlertTriangle size={18} className="panel-head-icon" /></div>
          <div className="scan-notes">{p.warnings.map((note, index) => <div key={index} className="scan-note">{reportWarning(language, note)}</div>)}</div>
        </div>
      )}

      <div className="panel">
        <div className="panel-head"><div><h2>{t("boundaries")}</h2><p className="panel-sub">{t("boundariesCopy")}</p></div></div>
        <ul className="limitation-list">{p.limitations.map((item, index) => <li key={index}>{reportLimitation(language, item, index)}</li>)}</ul>
      </div>

      <div className="panel">
        <div className="panel-head"><div><h2>{t("checkLedger")}</h2><p className="panel-sub">{t("checkLedgerCopy", { count: p.checks.length })}</p></div></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>{t("category")}</th><th>{t("check")}</th><th>{t("status")}</th><th>{t("weightColumn")}</th><th>{t("detail")}</th></tr></thead>
            <tbody>
              {p.checks.map((check) => {
                const localized = localizedCheck(language, p, check);
                return (
                  <tr key={`${check.category}-${check.id}`}>
                    <td>{categoryLabel(language, check.category)}</td>
                    <td className="cell-strong">{localized.label}</td>
                    <td><span className={`pill ${TONE[check.status]}`}>{statusLabel(language, check.status)}</span></td>
                    <td className="mono">{check.weight}</td>
                    <td className="muted">{localized.detail}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
