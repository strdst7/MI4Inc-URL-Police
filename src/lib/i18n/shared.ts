import type { CategoryKey, CheckStatus, Effort, Priority } from "@/lib/types";
import type { Language } from "@/lib/preferences";
import { bm, en, type MessageKey, type TranslationParams } from "./messages";

export function message(language: Language, key: MessageKey, params?: TranslationParams): string {
  return (language === "ms" ? bm[key] : en[key]).replace(/\{(\w+)\}/g, (match, name: string) => params?.[name] === undefined ? match : String(params[name]));
}
const CATEGORY_MESSAGES: Record<CategoryKey, { short: MessageKey; full: MessageKey; description: MessageKey }> = {
  performance: { short: "categoryPerformance", full: "categoryPerformanceFull", description: "categoryPerfDesc" },
  seo: { short: "categorySeo", full: "categorySeoFull", description: "categorySeoDesc" },
  accessibility: { short: "categoryAccessibility", full: "categoryAccessibilityFull", description: "categoryA11yDesc" },
  security: { short: "categorySecurity", full: "categorySecurityFull", description: "categorySecurityDesc" },
  content: { short: "categoryContent", full: "categoryContentFull", description: "categoryContentDesc" },
  mobile: { short: "categoryMobile", full: "categoryMobileFull", description: "categoryMobileDesc" },
};
export function categoryLabel(language: Language, key: CategoryKey, full = false) { return message(language, CATEGORY_MESSAGES[key][full ? "full" : "short"]); }
export function categoryDescription(language: Language, key: CategoryKey) { return message(language, CATEGORY_MESSAGES[key].description); }
export function statusLabel(language: Language, status: CheckStatus) { return message(language, { pass: "statusPass", warn: "statusWarn", fail: "statusFail", info: "statusInfo" }[status] as MessageKey); }
export function priorityLabel(language: Language, value: Priority) { return message(language, { high: "priorityHigh", medium: "priorityMedium", low: "priorityLow" }[value] as MessageKey); }
export function effortLabel(language: Language, value: Effort) { const keys = { Easy: "effortEasy", Moderate: "effortModerate", Involved: "effortInvolved" } as const; return message(language, keys[value]); }
export function scoreLabel(language: Language, score: number) { return message(language, score >= 85 ? "scoreStrong" : score >= 70 ? "scorePolish" : score >= 50 ? "scoreAttention" : "scoreCritical"); }
