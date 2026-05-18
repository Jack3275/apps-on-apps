"use client";

interface AppIframeProps {
  slug: string;
  className?: string;
}

export function AppIframe({ slug, className = "" }: AppIframeProps) {
  return (
    <iframe
      src={`/apps/${slug}/files/index.html`}
      sandbox="allow-scripts allow-forms allow-popups allow-modals allow-same-origin"
      allow="clipboard-read; clipboard-write"
      referrerPolicy="no-referrer"
      className={`w-full border-0 ${className}`}
      title={slug}
    />
  );
}
