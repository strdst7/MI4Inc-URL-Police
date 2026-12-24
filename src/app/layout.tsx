import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Anton, Space_Grotesk, Space_Mono } from "next/font/google";
import { PreferencesProvider } from "@/components/preferences-provider";
import { isLanguage, LANGUAGE_COOKIE } from "@/lib/preferences";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aimirah Signal — Website Intelligence by MI4, Inc",
  description: "Measured website audits for performance, SEO, accessibility, security, content and mobile readiness. Built by MI4, Inc | aimirah-systems.",
  applicationName: "Aimirah Signal",
  robots: { index: true, follow: true },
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
