import { HomeContent } from "@/components/home-content";
import { runFixtureAudit } from "@/lib/crawler";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return <HomeContent sample={runFixtureAudit()} />;
}
