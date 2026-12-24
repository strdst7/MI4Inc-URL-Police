import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Anton, Space_Grotesk, Space_Mono } from "next/font/google";
import { PreferencesProvider } from "@/components/preferences-provider";
import { SkipLink } from "@/components/skip-link";
import { isLanguage, isTheme, LANGUAGE_COOKIE, THEME_COOKIE, type Theme } from "@/lib/preferences";
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: `${SITE_URL}/`,
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION, images: [OG_IMAGE.url] },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050505" },
    { media: "(prefers-color-scheme: light)", color: "#ece9e2" },
  ],
};

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono", display: "swap" });

export default async function RootLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  const language = jar.get(LANGUAGE_COOKIE)?.value;
  const initialLanguage = isLanguage(language) ? language : "en";
  const theme = jar.get(THEME_COOKIE)?.value;
  const initialTheme: Theme = isTheme(theme) ? theme : "system";
  return (
    <html lang={initialLanguage} data-theme={initialTheme} className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="app-body">
        <PreferencesProvider initialLanguage={initialLanguage} initialTheme={initialTheme}>
          <SkipLink />
          {children}
        </PreferencesProvider>
        <script
          type="application/ld+json"
          // Static, trusted JSON-LD: describes the application, not user input.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  name: "MI4, Inc",
                  alternateName: "aimirah-systems",
                  url: SITE_URL,
                  email: "miii@aimirah.com",
                  contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "customer support",
                    email: "miii@aimirah.com",
                    url: `${SITE_URL}/contact`,
                  },
                },
                {
                  "@type": "WebApplication",
                  name: SITE_NAME,
                  url: `${SITE_URL}/`,
                  description: SITE_DESCRIPTION,
                  applicationCategory: "BusinessApplication",
                  operatingSystem: "Any",
                  browserRequirements: "Requires JavaScript",
                  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
                  publisher: { "@type": "Organization", name: "MI4, Inc", alternateName: "aimirah-systems" },
                  featureList: [
                    "Performance audit",
                    "SEO audit",
                    "Accessibility audit",
                    "Security and trust header audit",
                    "Content clarity audit",
                    "Mobile readiness audit",
                  ],
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
