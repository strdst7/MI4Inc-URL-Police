import { MethodologyContent, type IntegrationStatus } from "@/components/methodology-content";
import { pageMetadata } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Methodology & privacy · Aimirah Signal",
  description: "How Aimirah Signal scores websites, what it cannot measure, and how data is handled.",
  path: "/methodology",
});

export default function MethodologyPage() {
  const integrations: IntegrationStatus[] = [
    { name: "Google PageSpeed Insights / Lighthouse", configured: Boolean(process.env.PAGESPEED_API_KEY), purpose: "integrationLighthouseCopy", variable: "PAGESPEED_API_KEY" },
    { name: "OpenAI-compatible AI narrative", configured: Boolean(process.env.AI_API_KEY), purpose: "integrationAiCopy", variable: "AI_API_KEY" },
    { name: "PostgreSQL via Drizzle ORM", configured: Boolean(process.env.DATABASE_URL), purpose: "integrationDbCopy", variable: "DATABASE_URL" },
  ];
  return <MethodologyContent integrations={integrations} />;
}
