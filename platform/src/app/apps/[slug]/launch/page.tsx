import { notFound } from "next/navigation";
import Link from "next/link";
import { getAppBySlug } from "@/lib/db";
import { AppIframe } from "@/components/app-iframe";

export const dynamic = "force-dynamic";

export default async function LaunchPage({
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
    <div className="h-screen flex flex-col">
      <div className="bg-background border-b px-4 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span>{app.icon}</span>
          <span className="font-medium text-sm">{app.title}</span>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/apps/${slug}`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Details
          </Link>
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Dashboard
          </Link>
        </div>
      </div>
      <AppIframe slug={slug} className="flex-1" />
    </div>
  );
}
