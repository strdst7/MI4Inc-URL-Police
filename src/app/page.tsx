import { HomeContent, type HomeSample } from "@/components/home-content";
import { runFixtureAudit } from "@/lib/crawler";
import { pageMetadata, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function HomePage() {
  const fixture = runFixtureAudit();
  const sample: HomeSample = {
    finalUrl: fixture.finalUrl,
    statusCode: fixture.statusCode,
    scores: fixture.scores,
    signals: fixture.checks.filter((check) => check.status !== "info").length,
    fixes: fixture.recommendations.length,
    metrics: fixture.metrics.slice(0, 3),
  };
  return <HomeContent sample={sample} />;
}
