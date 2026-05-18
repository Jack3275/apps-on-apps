import Link from "next/link";
import type { App } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/app-icon";

export function AppCard({ app }: { app: App }) {
  return (
    <div className="bg-white border border-border/60 rounded-2xl p-5 hover:shadow-md hover:border-border transition-all group">
      <div className="flex items-start gap-3.5 mb-3">
        <AppIcon app={app} size="md" />
        <div className="min-w-0">
          <h3 className="font-semibold text-[15px] leading-tight">{app.title}</h3>
          <p className="text-muted-foreground text-xs mt-0.5">{app.category}</p>
        </div>
      </div>

      {app.description && (
        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-4">
          {app.description}
        </p>
      )}

      <Link href={`/apps/${app.slug}`}>
        <Button
          variant="outline"
          className="w-full rounded-lg text-sm font-medium h-9 hover:bg-muted/50"
        >
          Open
        </Button>
      </Link>
    </div>
  );
}
