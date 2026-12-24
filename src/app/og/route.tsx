import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const revalidate = 3600;

const INK = "#050505";
const COAL = "#0d0d0c";
const BONE = "#ece9e2";
const HAIRLINE = "rgba(236, 233, 226, 0.16)";
const SIGNAL = "#ff4d00";

/** Social preview card in the MI4 design system: ink ground, bone type, one orange rule. */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: INK,
          color: BONE,
          padding: "72px",
          border: `1px solid ${HAIRLINE}`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, letterSpacing: 2 }}>
          <span>MI4, INC · AIMIRAH-SYSTEMS</span>
          <span style={{ color: BONE, opacity: 0.55 }}>ENGINE V2.0</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: "100%", height: 1, background: SIGNAL, marginBottom: 36 }} />
          <div style={{ fontSize: 108, lineHeight: 1, fontWeight: 700, letterSpacing: -1 }}>
            AIMIRAH SIGNAL
          </div>
          <div style={{ fontSize: 38, marginTop: 24, color: BONE, opacity: 0.82 }}>
            Measured website audits. Reproducible evidence.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
            fontSize: 24,
            padding: "24px 28px",
            background: COAL,
            border: `1px solid ${HAIRLINE}`,
          }}
        >
          <span>PERFORMANCE</span>
          <span>SEO</span>
          <span>ACCESSIBILITY</span>
          <span>SECURITY</span>
          <span>CONTENT</span>
          <span>MOBILE</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
