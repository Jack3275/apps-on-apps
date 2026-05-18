import { notFound } from "next/navigation";
import Link from "next/link";
import { getAppBySlug } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { AppIframe } from "@/components/app-iframe";
import { AppIcon } from "@/components/app-icon";
import { DeleteAppButton } from "./delete-button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const app = getAppBySlug(slug);

  if (!app) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60 bg-white/60 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-2.5">
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-80">
            <div className="w-8 h-8 rounded-lg bg-[#2d2040] flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </div>
            <h1 className="text-lg font-semibold tracking-tight">AppLaunch</h1>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <AppIcon app={app} size="lg" />
            <div>
              <h2 className="text-2xl font-bold">{app.title}</h2>
              {app.description && (
                <p className="text-muted-foreground mt-1">{app.description}</p>
              )}
              <Badge variant="secondary" className="mt-2">
                /{app.slug}
              </Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`/apps/${app.slug}/launch`}>
              <Button size="lg">Launch App</Button>
            </Link>
            <Link href={`/apps/${app.slug}/edit`}>
              <Button variant="outline">Edit</Button>
            </Link>
            <DeleteAppButton slug={app.slug} />
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <div className="bg-muted px-4 py-2 text-sm text-muted-foreground border-b">
            Preview
          </div>
          <AppIframe slug={app.slug} className="h-[500px]" />
        </div>
      </main>
    </div>
  );
}
