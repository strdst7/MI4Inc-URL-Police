import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Anton, Space_Grotesk, Space_Mono } from "next/font/google";
import { PreferencesProvider } from "@/components/preferences-provider";
import { isLanguage, LANGUAGE_COOKIE } from "@/lib/preferences";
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
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#050505" };

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-space-mono", display: "swap" });

export default async function RootLayout({ children }: { children: ReactNode }) {
  const language = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  const initialLanguage = isLanguage(language) ? language : "en";
  return (
    <html lang={initialLanguage} className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="app-body">
        <PreferencesProvider initialLanguage={initialLanguage}>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
