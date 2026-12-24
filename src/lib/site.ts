import type { Metadata } from "next";

/** Public origin of the deployment. Override with NEXT_PUBLIC_SITE_URL on a custom domain. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://mi4inc-url-police.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "Aimirah Signal";
export const SITE_TITLE = `${SITE_NAME} — Website Intelligence by MI4, Inc`;
export const SITE_DESCRIPTION =
  "Measured website audits for performance, SEO, accessibility, security, content and mobile readiness. Built by MI4, Inc | aimirah-systems.";

export const OG_IMAGE = {
  url: "/og",
  width: 1200,
  height: 630,
  alt: "Aimirah Signal — measured website audits by MI4, Inc",
};

interface PageMetadataInput {
  /** Full document title, e.g. "Methodology & privacy · Aimirah Signal". */
  title: string;
  description: string;
  /** Root-relative path, used for the self-referencing canonical and og:url. */
  path: string;
  /** Set false for workspace-scoped or user-generated pages. */
  indexable?: boolean;
}

/** Complete per-page metadata: self canonical, Open Graph and Twitter card. */
export function pageMetadata({
  title,
  description,
  path,
  indexable = true,
}: PageMetadataInput): Metadata {
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      locale: "en_US",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}
