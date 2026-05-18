import { getAllApps } from "@/lib/db";
import { Dashboard } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const apps = getAllApps();

  return <Dashboard apps={apps} />;
}
