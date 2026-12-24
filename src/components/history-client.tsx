"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, FileSearch, Search, Trash2 } from "lucide-react";
import { SampleButton } from "@/components/scan";
import { ScoreRing } from "@/components/score-ring";
import { usePreferences, usePageTitle } from "@/components/preferences-provider";
import { workspaceFetch } from "@/lib/workspace";
import { translateError } from "@/lib/i18n/errors";
import type { ReportRow } from "@/lib/types";

export function HistoryClient() {
  const router = useRouter();
  const { t, formatDate } = usePreferences();
  usePageTitle("reportHistory");
  const [items, setItems] = useState<ReportRow[] | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const load = useCallback(() => {
    workspaceFetch("/api/reports?limit=100").then((response) => response.json()).then((data: { items?: ReportRow[]; error?: string }) => {
      if (data.items) setItems(data.items); else setError(data.error ?? "Could not load reports.");
    }).catch(() => setError("Could not load reports."));
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(false), 2400); return () => clearTimeout(timer); }, [notice]);
  function toggle(id: string) { setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : current.length >= 2 ? [current[1], id] : [...current, id]); }
  async function remove(id: string) {
    if (!window.confirm(t("deleteConfirm"))) return;
    setDeleting(id); setError(null);
    try {
      const response = await workspaceFetch(`/api/reports/${id}`, { method: "DELETE" });
      if (response.ok) {
        setItems((current) => (current ?? []).filter((item) => item.id !== id));
        setSelected((current) => current.filter((value) => value !== id));
        setNotice(true);
      } else { const data = (await response.json()) as { error?: string }; setError(data.error ?? "Could not delete report."); }
    } catch { setError("Could not delete report."); }
    finally { setDeleting(null); }
  }
  const filtered = (items ?? []).filter((item) => `${item.host} ${item.normalizedUrl}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="shell page-body">
      <div className="page-head">
        <div>
          <span className="label">{t("library")}</span>
          <h1>{t("reportHistory")}</h1>
          <p>{t("historyCopy")}</p>
        </div>
        <div className="page-head-actions">
          <SampleButton labelKey="openSample" />
          <Link href="/#analyze" className="btn-primary btn-sm">{t("newAnalysis")} <ArrowRight size={14} /></Link>
        </div>
      </div>

      <div className="card toolbar">
        <div className="search-shell">
          <Search size={16} />
          <input className="field-input" placeholder={t("searchPlaceholder")} aria-label={t("searchReports")} value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <span className="pill">{t("reportCount", { count: filtered.length })}</span>
        <button className="btn-outline btn-sm" disabled={selected.length !== 2} onClick={() => router.push(`/compare?a=${selected[0]}&b=${selected[1]}`)}>{t("compareSelected", { count: selected.length })} <ArrowRight size={14} /></button>
      </div>

      {error && <div className="form-error" role="alert" style={{ marginBottom: "var(--s-16)" }}>{translateError(error, t)}</div>}
      {!items ? <div className="card card-pad note" role="status">{t("loadingReports")}</div> : filtered.length === 0 ? (
        <div className="empty-state">
          <FileSearch size={30} className="muted" />
          <h3>{t(items.length ? "noMatches" : "emptyWorkspace")}</h3>
          <p>{t(items.length ? "noMatchesCopy" : "emptyWorkspaceCopy")}</p>
          <SampleButton className="btn-primary btn-sm" labelKey="openSampleReport" />
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead><tr><th>{t("pick")}</th><th>{t("domain")}</th><th>{t("scanned")}</th><th>{t("overall")}</th><th>{t("scoreColumns")}</th><th>{t("source")}</th><th>{t("actions")}</th></tr></thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td><input className="checkbox" type="checkbox" aria-label={t("selectReportFor", { host: item.host })} checked={selected.includes(item.id)} onChange={() => toggle(item.id)} /></td>
                  <td><span className="cell-strong">{item.host}</span><span className="cell-url muted mono">{item.normalizedUrl}</span></td>
                  <td className="note">{formatDate(item.createdAt, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
                  <td><ScoreRing score={item.overallScore} size={44} stroke={4} label="" /></td>
                  <td className="mono">{(["performance", "seo", "accessibility", "security"] as const).map((key) => item.scores[key]).join(" / ")}</td>
                  <td><span className={`pill ${item.source === "fixture" ? "" : "good"}`}>{t(item.source === "fixture" ? "sample" : "live")}</span></td>
                  <td>
                    <div className="cell-actions">
                      <Link className="btn-outline btn-sm" href={`/report/${item.id}`}>{t("open")}</Link>
                      <button className="btn-outline btn-sm btn-icon" disabled={deleting === item.id} onClick={() => void remove(item.id)} aria-label={t("deleteReportFor", { host: item.host })} title={t("deleteReport")}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="note page-note">{t("historyPrivacy")}</p>
      {notice && <div className="toast" role="status">{t("deleted")}</div>}
    </div>
  );
}
