# Aimirah Signal — MI4, Inc | aimirah-systems

An evidence-first website review platform. Submit a public URL and receive a measured audit across six categories, with transparent checks, reproducible evidence, prioritized remediation, saved history, comparison, and exports.

This is an original implementation inspired by the **verified core purpose** of the reference site (`url-kilatis.vercel.app`): URL submission → analysis → a multi-category report dashboard with performance, SEO, accessibility, security/trust, content and mobile sections, recommendations, and recent scans. It is not a copy of that site's branding, assets, code, or data.

## What is implemented

| Capability | Detail |
| --- | --- |
| Live server-side analysis | Normalizes the URL, resolves DNS, validates public targets, follows up to 3 redirects with revalidation, bounds time/response size, parses HTML with Cheerio, inspects HTTP headers. |
| Transparent scoring | 6 weighted categories built from ~50 deterministic checks. Every check has a status, detail, evidence and weight. Manual-only items are labeled `info` and excluded from scores. |
| Executive summary | Deterministic summary derived from measured scores and findings. Optional AI narrative can be appended, never used to invent evidence. |
| Action plan | Prioritized recommendations with why / fix / impact / effort, plus a low-effort quick-win plan. |
| Report persistence | PostgreSQL via Drizzle ORM. UUID report links, anonymous browser workspace scoping, freshness cache (6h), re-scan with `force`. |
| History & comparison | Search, delete, select two reports, compare score deltas and changed check statuses. |
| Exports | Full JSON, checks CSV (localized), browser print / Save as PDF, copy share link. |
| Sample mode | A bundled HTML fixture analyzed by the **same engine**; works offline and is clearly labeled as a sample. |
| Report dashboard | Overview, category views, action plan, evidence/provenance, optional Lighthouse data, warnings and measurement limits. |
| Security controls | SSRF protections (protocol, port, DNS resolution, private/reserved ranges, redirect revalidation), request/response limits, rate limiting, server-side validation, no public DB writes from the browser, no secrets in client bundles. |
| Languages | English (EN) and Bahasa Melayu (BM) across the interface, validation, reports and CSV exports. |
| UX | Responsive desktop/tablet/mobile layouts on a 12-column grid, keyboard-visible focus states, semantic landmarks, reduced-motion support, print stylesheet, loading/error/empty states. |

## Design system

- **Ground:** `#050505` ink with `#ece9e2` bone text. The only raised surface is `#0d0d0c` coal (one step up); recessed tiles inside panels return to ink.
- **One accent:** signal orange `#ff4d00`, limited to the primary CTA, focus ring, text selection and a single 1px rule per page.
- **Type:** Anton for uppercase display headlines, Space Grotesk for UI and body, Space Mono for labels, indexes and prompt text. All three are self-hosted at build time through `next/font`.
- **Geometry:** sharp corners everywhere; 1px hairline borders at `rgba(236, 233, 226, 0.16)`; spacing on a 4-point scale from 4 to 96.
- **Motion:** `240ms cubic-bezier(0.16, 1, 0.3, 1)`, no bounce. Reduced-motion disables it.
- **Layout:** 12-column grid, 1440px max width, numbered mono section labels (`01`, `02`, `03`…). Each section states what it is in one line, then shows the work.
- **No gradients, no glass, no second accent colour.** Status and score magnitude are shown with type, border style, inversion and opacity — never hue. Branding is text-only.
- Two grounds share one token set: dark (ink `#050505` ground, coal `#0d0d0c` raised, bone `#ece9e2` text) and light (bone `#ece9e2` ground, paper `#f7f5f0` raised, ink `#0f0f0e` text). The header control offers Light, Dark and System (default, follows `prefers-color-scheme`); the choice persists in the `mi4-theme` cookie and localStorage and is applied server-side on `<html data-theme>` so there is no flash. Signal orange and `--signal-ink` stay constant across themes.

All tokens and components live in `src/app/globals.css`; the homepage layout is in `src/components/home-content.tsx`.

## Language

- **English (EN)** and **Bahasa Melayu (BM)** are available in the main header and report toolbar. BM uses the `ms` document locale and `ms-MY` date formatting.
- The interface, validation, scan progress, methodology, history, comparison, report categories, check explanations, recommendations and CSV exports are localized: typed UI translation keys plus presentation translations for all 48 engine check IDs.
- The choice persists for one year in a first-party cookie (`mi4-language`, `SameSite=Lax`, `Secure` on HTTPS) and local storage. Invalid values fall back to English. If cookies and storage are blocked, the language still works for the current session.
- Preferences are presentation-only: they do not alter URLs, scores, timestamps or stored evidence. JSON exports retain original evidence and stable IDs. Audited page titles/content and optional provider-generated AI narratives retain their original language; AI text is explicitly labeled when displayed in BM.
- No translation service, API key, account or database migration is needed.

Implementation: `src/lib/preferences.ts`, `src/components/preferences-provider.tsx`, `src/components/preferences-controls.tsx`, `src/lib/i18n/`.

## Technology stack

- **Next.js 16 App Router** (React 19, TypeScript, server components + route handlers)
- **Tailwind CSS 4** plus the MI4 design tokens in `src/app/globals.css`
- **PostgreSQL** with **Drizzle ORM** (`src/db/schema.ts`)
- **Cheerio** for HTML parsing, **lucide-react** for icons
- Node.js runtime for all audit API routes (`node:dns`, `fetch`, `AbortController`)

## Architecture

```
src/
  app/
    page.tsx                    Landing: live analysis form, readout, recent scans
    report/[id]/page.tsx        Server-rendered report lookup by UUID
    reports/page.tsx            Workspace report library
    compare/page.tsx            Side-by-side scan comparison
    methodology/page.tsx        Scoring, security, privacy, integration status
    api/analyze/route.ts        POST: validate → cache → audit → enrich → persist
    api/reports/route.ts        GET: workspace-scoped list
    api/reports/[id]/route.ts   GET by UUID / DELETE scoped to workspace
    api/health/route.ts         Healthcheck
  components/                   Brand, navigation, forms, scan overlay, report workspace,
                                history, comparison, score ring, preferences
  lib/
    audit-engine.ts             Deterministic checks, scores, recommendations, metrics
    crawler.ts                  Hardened fetch, probes, optional PageSpeed adapter, fixture
    url.ts                      URL normalization + SSRF protections
    reports.ts                  Drizzle persistence helpers
    narrative.ts                Optional OpenAI-compatible AI narrative
    fixture.ts                  Offline sample HTML document
    types.ts                    Shared domain types and score helpers
    workspace.ts                Anonymous workspace key + API header helpers
    export.ts                   Client-side JSON/CSV/clipboard helpers
    preferences.ts              Language cookie/storage store
    i18n/                       EN/BM dictionaries, error and audit presentation translation
  db/schema.ts                  reports table
tests/design.spec.ts            Playwright suite (design tokens, language, mobile, workflows)
```

## Database structure

`reports` table:

| Column | Type | Purpose |
| --- | --- | --- |
| `id` | `uuid` PK, `defaultRandom()` | Shareable capability URL |
| `workspace_key` | `text` | Anonymous browser workspace |
| `url`, `normalized_url`, `host` | `text` | Original + canonical address |
| `overall_score` | `integer` | Cached overall score |
| `scores` | `jsonb` | Six category scores |
| `payload` | `jsonb` | Full report: checks, evidence, recommendations, metrics, provenance |
| `source` | `text` | `live` / `fixture` |
| `duration_ms` | `integer` | Audit duration |
| `created_at` | `timestamptz` | Scan timestamp |

Indexes: `(workspace_key, created_at)` and `(normalized_url, created_at)`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string. Provided in `.env` for the local sandbox. |
| `PAGESPEED_API_KEY` | No | Google PageSpeed Insights v5 key. When set, official Lighthouse lab metrics appear **separately** from heuristic scores. |
| `PAGESPEED_STRATEGY` | No | `mobile` (default) or `desktop`. |
| `AI_API_KEY` | No | OpenAI-compatible API key for an optional narrative paragraph only. |
| `AI_API_BASE_URL` | No | Defaults to `https://api.openai.com/v1`. Compatible providers can be used. |
| `AI_MODEL` | No | Defaults to `gpt-4o-mini`. |

No external credentials are required for core functionality. Secrets are read only in server-side route handlers; nothing sensitive is exposed through `NEXT_PUBLIC_*`.

## Local setup

```bash
npm install
# .env: DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
npx drizzle-kit push        # create the reports table
npm run dev                 # http://localhost:3000
```

Production validation:

```bash
npx next typegen
npm exec tsc -- --noEmit --pretty false
npm run build
npm run start
```

Healthcheck: `GET /api/health` → `{ "ok": true }`.

## Deployment (Vercel)

Production runs on Vercel as project **`mi4inc-url-police`** (team `miii-ai`), connected to this repository through the Vercel Git integration: every push to `main` deploys to production, other branches and PRs get preview deployments.

- **Database:** a Neon Postgres store (`mi4-url-police-db`, region `iad1`) provisioned from the Vercel Marketplace and connected to Production, Preview and Development. It injects `DATABASE_URL` (plus `POSTGRES_URL` / `DATABASE_URL_UNPOOLED`, which the app also accepts as fallbacks).
- **Schema:** `src/db/index.ts` connects lazily and runs idempotent `CREATE TABLE/INDEX IF NOT EXISTS` DDL (mirroring `src/db/schema.ts`) once per server instance, so a fresh database needs no manual `drizzle-kit push`. Set `MI4_SKIP_AUTO_MIGRATE=1` to disable this if you manage migrations yourself.
- **Builds** do not need a database: `next build` succeeds with `DATABASE_URL` unset.
- **CI:** `.github/workflows/ci.yml` runs typecheck, lint and build on every push and PR. (The earlier GitHub Pages workflow was removed — this app has API routes and a database, so it cannot be a static export.)
- Optional `PAGESPEED_API_KEY` / `AI_API_KEY` can be added under Project → Settings → Environment Variables.

Local development against the same database: `vercel link` then `vercel env pull .env.local`.

## SEO and share metadata

- Every page sets a self-referencing canonical, Open Graph and Twitter tags through `pageMetadata()` in `src/lib/site.ts`. `NEXT_PUBLIC_SITE_URL` overrides the default origin (`https://mi4inc-url-police.vercel.app`) if the app moves to a custom domain.
- `GET /og` (`src/app/og/route.tsx`) renders the 1200×630 social card with `next/og`.
- `app/robots.ts` serves `/robots.txt` (allows `/`, disallows `/api/`, `/report/`, `/reports`, `/compare`, and points at the sitemap).
- `app/sitemap.ts` serves `/sitemap.xml` with the public indexable pages (`/` and `/methodology`).
- Workspace-scoped pages (`/reports`, `/compare`, `/report/[id]`) send `robots: noindex, nofollow`.

## Security headers, accessibility and audit heuristics

- `next.config.ts` sets a `headers()` block for every route: `Content-Security-Policy` (self-only scripts/styles/images/fonts, `frame-ancestors 'none'`, `object-src 'none'`, `upgrade-insecure-requests`; `'unsafe-inline'` is required for Next's inline RSC payload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and a `Permissions-Policy` that disables camera, microphone, geolocation, payment, USB, sensors and interest-based advertising.
- Every page renders a keyboard-only "Skip to main content" link (`src/components/skip-link.tsx`) that jumps to `<main id="main-content">`.
- `layout.tsx` emits one JSON-LD block (Organization + WebApplication) so search engines can read the product name, publisher and feature list without JavaScript.
- Audit-engine heuristics (`src/lib/audit-engine.ts`, engine 2.1.0):
  - Visible text is extracted with a space inserted at every block/inline element boundary, so adjacent labels no longer merge into fake mega-words.
  - Text-to-markup ratio compares visible text against HTML with `<script>`/`<style>` bodies removed — inline hydration payloads are not markup.
  - Reading ease (Flesch) is computed on the `<main>` region (or body minus header/nav/footer) because navigation labels and buttons are UI strings, not prose. The heuristic is English-specific; BM copy is translated but scored with the English formula.

## Browser tests

With the production app running on port 3000:

```bash
npx playwright install --with-deps chromium
npx playwright test
```

Set `PLAYWRIGHT_BASE_URL` to test another running deployment. The suite checks the design tokens (ground, coal surface, fonts, zero border radius, hairlines, no gradients, single accent), language persistence, 320px/375px layouts, localized validation, the report workflow and CSV export, comparison, history and deletion. Tests use isolated workspace keys and need no external credentials.

## Using the app

1. Open `/`, enter a public URL (e.g. `example.com`) and choose **Analyze**.
2. Or choose **Explore sample report** for an offline, reproducible fixture audit.
3. The report opens at `/report/{uuid}`. Use the sidebar to inspect categories, open the action plan, and review the evidence ledger.
4. Use **Export** for JSON, CSV, print/Save as PDF, or a shareable link.
5. Open `/reports` to search, delete, or select two reports; `/compare` shows deltas.
6. **Re-scan** creates a fresh live report (bypasses the 6-hour cache).

## Verified reference limitations addressed

- The reference app's live backend currently returns an error (`llama-3.3-70b-versatile` model unavailable), and its UI can silently fall back to hardcoded sample scores. This implementation never substitutes invented values for a failed analysis; it shows a clear error and offers an explicitly labeled offline sample.
- The reference's **Export PDF** button has no click handler. All export actions here are functional.
- The reference stores scans in a publicly configured Firebase client and exposes an API key in the shipped bundle. Here, all writes go through validated server routes into PostgreSQL.
- The reference labels static heuristics as AI design/UX judgments. Here, unmeasurable visual/touch-target/contrast items are explicitly marked as manual checks.

## Known limitations

- One server-side HTML fetch: no JavaScript rendering, full-site crawl, computed CSS contrast, real-user Core Web Vitals, or visual design judgment.
- Anonymous workspace keys are browser-local; clearing site data loses history access (shareable UUID links still work).
- Rate limiting is in-memory per server process; use Redis or an edge rate limiter for multi-instance production.
- Print-to-PDF relies on the browser's print dialog rather than a server-side PDF renderer.
- Cached reports are scoped per workspace for 6 hours; `force` bypasses the cache.
- Some sites block automated user agents or return client-only HTML; these produce a clear failure or a lower-confidence report with warnings.
- Score magnitude is conveyed by fill opacity rather than colour, so very low scores are intentionally quiet; the number and status label carry the value.

## Recommended future enhancements

Authenticated team workspaces and RBAC, scheduled monitoring with score trend alerts, headless-browser rendering for contrast/touch targets, multi-page crawling, server-generated PDF reports, webhook notifications, and a plugin framework for custom checks.
