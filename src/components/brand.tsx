"use client";

import Link from "next/link";
import { usePreferences } from "@/components/preferences-provider";

/** Text-only company identity, shared by the header, footer and report toolbar. */
export function Brand({ inverse = false, compact = false, link = true }: { inverse?: boolean; compact?: boolean; link?: boolean }) {
  const { t } = usePreferences();
  const content = <span className="brand-text"><span className="brand-name">MI4, Inc</span><span className="brand-sub">aimirah-systems</span></span>;
  const className = `brand${inverse ? " inverse" : ""}${compact ? " brand-compact" : ""}`;
  return link ? <Link href="/" className={className} aria-label={t("homeLabel")}>{content}</Link> : <span className={className}>{content}</span>;
}
