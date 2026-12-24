import { HomeContent } from "@/components/home-content";
import { runFixtureAudit } from "@/lib/crawler";
import { pageMetadata, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
});

export default function HomePage() {
  return <HomeContent sample={runFixtureAudit()} />;
}
