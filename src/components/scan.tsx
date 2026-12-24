"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, RefreshCw, ScanLine, Sparkles, X } from "lucide-react";
import { workspaceFetch } from "@/lib/workspace";
import { usePreferences } from "@/components/preferences-provider";
import { translateError } from "@/lib/i18n/errors";
import type { MessageKey } from "@/lib/i18n/messages";

const STAGES: MessageKey[] = ["stage1", "stage2", "stage3", "stage4", "stage5", "stage6"];
interface LaunchOptions { url?: string; mode?: "live" | "fixture"; force?: boolean }

export function useScan() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setProgress((value) => Math.min(92, value + (value < 60 ? 7 : 3))), 650);
    return () => clearInterval(timer);
  }, [loading]);

  async function launch(options: LaunchOptions) {
    setError(null);
    if (options.mode !== "fixture" && !options.url?.trim()) { setError("Enter a website URL to analyze."); return; }
    setProgress(6);
    setLoading(true);
    try {
      const response = await workspaceFetch("/api/analyze", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: options.url ?? "", mode: options.mode ?? "live", force: options.force ?? false }),
      });
      const data = (await response.json()) as { id?: string; error?: string };
      if (!response.ok || !data.id) throw new Error(data.error ?? "Analysis failed.");
      setProgress(100);
      router.push(`/report/${data.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Analysis failed. Please try again.");
      setLoading(false);
    }
  }
  return { loading, progress, error, launch, dismissError: () => setError(null) };
}

export function ScanOverlay({ loading, progress, error, onDismiss }: { loading: boolean; progress: number; error: string | null; onDismiss: () => void }) {
  const { t } = usePreferences();
  if (!loading && !error) return null;
  const stageIndex = Math.min(STAGES.length - 1, Math.floor((progress / 100) * STAGES.length));
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={t("analysisStatus")}>
      <div className="overlay-card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span className="label">Aimirah Signal</span>
          {error && <button className="btn-outline btn-sm btn-icon" onClick={onDismiss} aria-label={t("dismissError")}><X size={15} /></button>}
        </div>
        {error ? (
          <div role="alert">
            <h2 className="overlay-title">{t("analysisFailed")}</h2>
            <p className="overlay-copy"><AlertCircle size={16} aria-hidden="true" /> {translateError(error, t)}</p>
            <button className="btn-primary overlay-close" onClick={onDismiss}>{t("tryAnother")}</button>
          </div>
        ) : (
          <>
            <h2 className="overlay-title">{t("auditing")}</h2>
            <p className="overlay-copy">{t("auditingCopy")}</p>
            <div className="progress-track" role="progressbar" aria-label={t("auditProgress", { progress })} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><i style={{ width: `${progress}%` }} /></div>
            <div className="scan-log" aria-live="polite">[{String(progress).padStart(3, "0")}%] {t(STAGES[stageIndex])}…</div>
          </>
        )}
      </div>
    </div>
  );
}

export function SampleButton({ className = "btn-outline btn-sm", labelKey = "exploreSample" }: { className?: string; labelKey?: MessageKey }) {
  const scan = useScan();
  const { t } = usePreferences();
  return <><button className={className} onClick={() => scan.launch({ mode: "fixture" })} disabled={scan.loading}><Sparkles size={14} /> {t(labelKey)}</button><ScanOverlay {...scan} onDismiss={scan.dismissError} /></>;
}
export function ReScanButton({ url, className = "btn-outline btn-sm" }: { url: string; className?: string }) {
  const scan = useScan();
  const { t } = usePreferences();
  return <><button className={className} onClick={() => scan.launch({ mode: "live", url, force: true })} disabled={scan.loading} title={t("rescanHint")}><RefreshCw size={14} /> {t("rescan")}</button><ScanOverlay {...scan} onDismiss={scan.dismissError} /></>;
}
export function AnalyzeForm({ id }: { id?: string }) {
  const [url, setUrl] = useState("");
  const [localError, setLocalError] = useState<MessageKey | null>(null);
  const scan = useScan();
  const { t } = usePreferences();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = url.trim();
    if (!value) { setLocalError("errorEmptyUrl"); return; }
    const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`;
    try {
      const parsed = new URL(candidate);
      if (!["http:", "https:"].includes(parsed.protocol)) { setLocalError("errorProtocol"); return; }
    } catch { setLocalError("errorInvalidUrl"); return; }
    setLocalError(null);
    void scan.launch({ url: value });
  }
  return (
    <>
      <form id={id} className="analyze-form" onSubmit={submit}>
        <div className="input-shell">
          <ScanLine size={18} aria-hidden="true" />
          <input className="field-input" type="text" inputMode="url" autoComplete="url" placeholder={t("urlPlaceholder")} aria-label={t("websiteUrl")} aria-invalid={Boolean(localError || scan.error)} value={url} onChange={(event) => { setUrl(event.target.value); if (localError) setLocalError(null); }} />
          <button className="btn-primary" type="submit" disabled={scan.loading}>{t("analyze")} <ArrowRight size={16} /></button>
        </div>
        {(localError || scan.error) && <div className="form-error" role="alert">{localError ? t(localError) : translateError(scan.error!, t)}</div>}
        {!localError && !scan.error && <p className="form-hint">{t("urlHint")}</p>}
      </form>
      <ScanOverlay {...scan} onDismiss={scan.dismissError} />
    </>
  );
}
