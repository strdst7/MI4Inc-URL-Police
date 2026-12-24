"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Clock3, FileSearch } from "lucide-react";
import { SampleButton } from "@/components/scan";
import { ScoreRing } from "@/components/score-ring";
import { usePreferences } from "@/components/preferences-provider";
import { workspaceFetch } from "@/lib/workspace";
import { categoryLabel } from "@/lib/i18n/shared";
import type { ReportRow } from "@/lib/types";

const SCORE_KEYS = ["performance", "seo", "accessibility", "security"] as const;
const ABBREVIATIONS = {
  en: { performance: "Perf", seo: "SEO", accessibility: "A11y", security: "Sec" },
  ms: { performance: "Prest", seo: "SEO", accessibility: "Akses", security: "Selamat" },
};

export function RecentReports({ limit = 3 }: { limit?: number }) {
  const [items, setItems] = useState<ReportRow[] | null>(null);
  const [error, setError] = useState(false);
  const { t, language, formatDate } = usePreferences();
  useEffect(() => {
    let active = true;
    workspaceFetch(`/api/reports?limit=${limit}`).then((response) => response.json()).then((data: { items?: ReportRow[] }) => {
      if (!active) return;
      if (data.items) setItems(data.items); else setError(true);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [limit]);

  if (error) return <p className="note" role="alert">{t("loadReportsError")}</p>;
  if (!items) return <div className="loading-cards" aria-label={t("loadingReports")}>{[0, 1, 2].slice(0, limit).map((index) => <div key={index} className="card loading-card" />)}</div>;
  if (!items.length) return <div className="empty-state"><FileSearch size={28} className="muted" /><h3>{t("noScans")}</h3><p>{t("noScansCopy")}</p><SampleButton className="btn-primary btn-sm" labelKey="openSampleReport" /></div>;
  return (
    <div className="grid-3">
      {items.map((item) => (
        <Link key={item.id} href={`/report/${item.id}`} className="card recent-card fade-in">
          <div className="recent-top">
            <div className="recent-id">
              <span className="recent-host">{item.host}</span>
              <span className="recent-url">{item.normalizedUrl}</span>
              <span className="recent-meta">
                <Clock3 size={12} />{formatDate(item.createdAt, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                {item.source === "fixture" && <span className="pill">{t("sample")}</span>}
              </span>
            </div>
            <ScoreRing score={item.overallScore} size={64} stroke={5} label="" />
          </div>
          <div className="recent-stats">
            {SCORE_KEYS.map((key) => (
              <span className="recent-stat" key={key}>
                <span aria-hidden="true">{ABBREVIATIONS[language][key]}</span>
                <span className="sr-only">{categoryLabel(language, key)}</span>
                <strong>{item.scores[key]}</strong>
              </span>
            ))}
            <ArrowUpRight size={14} className="muted" />
          </div>
        </Link>
      ))}
    </div>
  );
}
