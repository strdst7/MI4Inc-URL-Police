import { TermsContent } from "@/components/terms-content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of service · Aimirah Signal",
  description: "Plain terms for using Aimirah Signal: what the audit does, no warranty, acceptable use and how reports are stored.",
  path: "/terms",
});

export default function TermsPage() {
  return <TermsContent />;
}
