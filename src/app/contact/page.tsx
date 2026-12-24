import { ContactContent } from "@/components/contact-content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact · Aimirah Signal",
  description: "Contact the Aimirah Signal team by email for report questions, bug reports and data requests.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactContent />;
}
