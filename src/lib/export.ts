import type { FullReport } from "@/lib/types";
import type { Language } from "@/lib/preferences";
import { categoryLabel, effortLabel, message, statusLabel } from "@/lib/i18n/shared";
import { checkDetail, checkField, checkLabel } from "@/lib/i18n/audit";

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename;
  document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function fileBase(report: FullReport): string { return `aimirah-${report.host.replace(/[^a-z0-9.-]/gi, "-")}-${report.createdAt.slice(0, 10)}`; }

/** JSON intentionally preserves original, unmodified audit evidence and stable IDs. */
export function exportJson(report: FullReport) {
  download(`${fileBase(report)}.json`, JSON.stringify(report, null, 2), "application/json");
}
function csvCell(value: unknown): string {
  let text = String(value ?? "");
  if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
export function exportCsv(report: FullReport, language: Language = "en") {
  const rows = [
    [message(language, "category"), message(language, "check"), message(language, "status"), message(language, "overallWeight"), message(language, "detail"), message(language, "csvFix"), message(language, "effortColumn")],
    ...report.payload.checks.map((check) => [
      categoryLabel(language, check.category), checkLabel(language, check), statusLabel(language, check.status),
      String(check.weight), checkDetail(language, report.payload, check), checkField(language, report.payload, check, "fix"),
      check.effort ? effortLabel(language, check.effort) : "",
    ]),
  ];
  download(`${fileBase(report)}-checks-${language === "ms" ? "bm" : "en"}.csv`, `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`, "text/csv;charset=utf-8");
}
export async function copyText(value: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(value); return true; } catch { return false; }
}
