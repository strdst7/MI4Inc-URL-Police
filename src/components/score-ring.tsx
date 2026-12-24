"use client";

import { usePreferences } from "@/components/preferences-provider";
import { scoreColor } from "@/lib/types";

export function ScoreRing({ score, size = 84, stroke = 6, label = "/100" }: { score: number; size?: number; stroke?: number; label?: string }) {
  const { t } = usePreferences();
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  return (
    <div className="score-ring" style={{ width: size, height: size }} role="img" aria-label={t("scoreOutOf", { score: clamped })}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--hairline)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={scoreColor(clamped)} strokeWidth={stroke} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - clamped / 100)} />
      </svg>
      <div className="score-ring-value">
        <strong style={{ fontSize: size > 100 ? 44 : size < 50 ? 16 : size < 70 ? 20 : 28 }}>{clamped}</strong>
        {label && <small>{label}</small>}
      </div>
    </div>
  );
}
