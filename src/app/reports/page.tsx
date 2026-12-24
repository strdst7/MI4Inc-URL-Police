import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HistoryClient } from "@/components/history-client";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Report history · Aimirah Signal",
  description: "Scans saved in this browser workspace.",
  path: "/reports",
  indexable: false,
});

export default function ReportsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content"><HistoryClient /></main>
      <SiteFooter />
    </>
  );
}
