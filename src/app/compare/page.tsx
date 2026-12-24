import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CompareClient } from "@/components/compare-client";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Compare scans · Aimirah Signal",
  description: "Side-by-side comparison of two saved scans.",
  path: "/compare",
  indexable: false,
});

export default function ComparePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content"><CompareClient /></main>
      <SiteFooter />
    </>
  );
}
