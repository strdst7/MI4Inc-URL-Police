"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, ArrowRight, GitCompareArrows, TrendingDown, TrendingUp } from "lucide-react";
import { ScoreRing } from "@/components/score-ring";
import { usePreferences, usePageTitle } from "@/components/preferences-provider";
import { workspaceFetch } from "@/lib/workspace";
import { categoryLabel, statusLabel } from "@/lib/i18n/shared";
import { checkLabel, localizedRecommendation } from "@/lib/i18n/audit";
import { CATEGORY_KEYS, scoreColor, type FullReport, type ReportRow } from "@/lib/types";

async function loadReport(id: string): Promise<FullReport | null> {
  if (!id) return null;
  const response = await workspaceFetch(`/api/reports/${id}`);
  if (!response.ok) return null;
  const data = (await response.json()) as { report?: FullReport };
  return data.report ?? null;
}

export function CompareClient() {
  const { t, language, formatDate } = usePreferences();
  usePageTitle("compareTitle");
  const [options, setOptions] = useState<ReportRow[]>([]);
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [baseline, setBaseline] = useState<FullReport | null>(null);
  const [current, setCurrent] = useState<FullReport | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const requestKey = `${a}|${b}`;
  const loading = loadedKey !== requestKey;
  useEffect(() => {
    let active = true;
    workspaceFetch("/api/reports?limit=100").then((response) => response.json()).then((data: { items?: ReportRow[] }) => {
      if (!active) return;
      const items = data.items ?? [];
      setOptions(items);
      const params = new URLSearchParams(window.location.search);
      setA(params.get("a") || items[1]?.id || "");
      setB(params.get("b") || items[0]?.id || "");
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    Promise.all([loadReport(a), loadReport(b)]).then(([first, second]) => {
      if (!active) return;
      setBaseline(first); setCurrent(second); setError(false); setLoadedKey(requestKey);
    }).catch(() => { if (active) { setError(true); setLoadedKey(requestKey); } });
    return () => { active = false; };
  }, [a, b, requestKey]);
  const changedChecks = useMemo(() => {
    if (!baseline || !current) return [];
    const before = new Map(baseline.payload.checks.map((check) => [`${check.category}:${check.id}`, check]));
    const rank = { pass: 3, warn: 2, fail: 1, info: 0 } as const;
    return current.payload.checks.map((check) => ({ check, previous: before.get(`${check.category}:${check.id}`) }))
      .filter(({ check, previous }) => previous && previous.status !== check.status && check.status !== "info")
      .map(({ check, previous }) => ({ label: checkLabel(language, check), category: check.category, from: previous!.status, to: check.status, direction: (rank[check.status] > rank[previous!.status] ? "improved" : "regressed") as "improved" | "regressed" }))
      .sort((x, y) => (x.direction === "regressed" ? -1 : 1) - (y.direction === "regressed" ? -1 : 1));
  }, [baseline, current, language]);

  return (
    <div className="shell page-body">
      <div className="page-head">
        <div>
          <span className="label">{t("progressTracking")}</span>
          <h1>{t("compareTitle")}</h1>
          <p>{t("compareCopy")}</p>
        </div>
        <div className="page-head-actions"><Link href="/reports" className="btn-outline btn-sm">{t("manageReports")} <ArrowRight size={14} /></Link></div>
      </div>

      <div className="card selector">
        <div className="selector-grid">
          {([{ key: "baselineReport", value: a, set: setA }, { key: "currentReport", value: b, set: setB }] as const).map((field) => (
            <label className="selector-field" key={field.key}>
              <span className="label">{t(field.key)}</span>
              <select className="select-input" value={field.value} onChange={(event) => field.set(event.target.value)}>
                <option value="">{t("selectReport")}</option>
                {options.map((item) => <option key={item.id} value={item.id}>{item.host} · {formatDate(item.createdAt, { dateStyle: "short" })} · {item.overallScore}</option>)}
              </select>
            </label>
          ))}
        </div>
        <div className="row"><button className="btn-outline btn-sm" onClick={() => { setA(b); setB(a); }}><ArrowLeftRight size={14} />{t("swap")}</button></div>
      </div>

      {error ? <div className="form-error" role="alert">{t("loadReportsError")}</div> : loading ? <div className="card card-pad note" role="status">{t("loadingReports")}</div> : !baseline || !current ? (
        <div className="empty-state">
          <GitCompareArrows size={30} className="muted" />
          <h3>{t("selectTwo")}</h3>
          <p>{t("selectTwoCopy")}</p>
          <Link href="/#analyze" className="btn-primary btn-sm">{t("runAnalysis")} <ArrowRight size={14} /></Link>
        </div>
      ) : (
        <div className="report-stack">
          {baseline.host !== current.host && <div className="form-error">{t("differentHosts", { before: baseline.host, after: current.host })}</div>}
          <div className="grid-2">
            {([{ label: t("baseline"), report: baseline }, { label: t("current"), report: current }]).map(({ label, report }) => (
              <div className="panel" key={label}>
                <div className="row" style={{ gap: "var(--s-24)", flexWrap: "nowrap", alignItems: "flex-start" }}>
                  <ScoreRing score={report.overallScore} size={96} />
                  <div>
                    <span className="label">{label}</span>
                    <h2 style={{ marginTop: "var(--s-8)", fontSize: "var(--s-24)", overflowWrap: "anywhere" }}>{report.host}</h2>
                    <p className="panel-sub">{formatDate(report.createdAt)}</p>
                    <span className="pill" style={{ marginTop: "var(--s-12)" }}>{t(report.source === "fixture" ? "sampleFixture" : "liveScan")}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="panel">
            <div className="panel-head"><div><h2>{t("scoreMovement")}</h2><p className="panel-sub">{t("movementCopy")}</p></div><span className="pill">{t("overall")} {current.overallScore - baseline.overallScore >= 0 ? "+" : ""}{current.overallScore - baseline.overallScore}</span></div>
            <div className="stack">
              {CATEGORY_KEYS.map((key) => {
                const before = baseline.scores[key], after = current.scores[key], delta = after - before;
                return (
                  <div className="comparison-row" key={key}>
                    <span className="name">{categoryLabel(language, key)}</span>
                    <span className="bar-pair"><span className="bar-track"><i style={{ width: `${before}%`, background: "var(--fill-28)" }} /></span><span className="bar-track"><i style={{ width: `${after}%`, background: scoreColor(after) }} /></span></span>
                    <span className="delta">{delta > 0 ? "+" : ""}{delta} <span>({before}→{after})</span></span>
                  </div>
                );
              })}
            </div>
            <p className="panel-sub" style={{ marginTop: "var(--s-24)" }}>{t("movementLegend")}</p>
          </div>

          <div className="panel">
            <div className="panel-head"><div><h2>{t("changedChecks")}</h2><p className="panel-sub">{t("changedCount", { count: changedChecks.length })}</p></div></div>
            {changedChecks.length ? (
              <div className="check-list">
                {changedChecks.slice(0, 14).map((item) => (
                  <div className="check-row" key={`${item.category}-${item.label}`}>
                    <span className={`check-status ${item.direction === "improved" ? "pass" : "fail"}`}>{item.direction === "improved" ? <TrendingUp size={14} /> : <TrendingDown size={14} />}</span>
                    <div className="check-body"><strong>{item.label}</strong><p>{t("statusChanged", { category: categoryLabel(language, item.category), before: statusLabel(language, item.from), after: statusLabel(language, item.to) })}</p></div>
                    <span className={`pill ${item.direction === "improved" ? "" : "bad"}`}>{t(item.direction)}</span>
                  </div>
                ))}
              </div>
            ) : <p className="panel-sub">{t("noChanges")}</p>}
          </div>

          <div className="panel">
            <div className="panel-head"><div><h2>{t("nextPriorities")}</h2><p className="panel-sub">{t("nextPrioritiesCopy")}</p></div><Link href={`/report/${current.id}`} className="btn-outline btn-sm">{t("openReport")}</Link></div>
            <div className="check-list">
              {current.payload.recommendations.filter((item) => item.priority === "high").slice(0, 5).map((item) => (
                <div className="check-row" key={`${item.category}-${item.id}`}><div className="check-body"><p className="check-fix" style={{ marginTop: 0 }}>{localizedRecommendation(language, current.payload, item).fix}</p></div></div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
