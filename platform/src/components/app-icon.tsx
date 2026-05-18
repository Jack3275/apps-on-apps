"use client";

import { useState } from "react";
import type { App } from "@/lib/db";

const iconColors: Record<string, string> = {
  Productivity: "bg-blue-100 text-blue-700",
  Analytics: "bg-emerald-100 text-emerald-700",
  Design: "bg-pink-100 text-pink-700",
  Communication: "bg-purple-100 text-purple-700",
  Developer: "bg-amber-100 text-amber-700",
  Other: "bg-gray-100 text-gray-700",
};

interface AppIconProps {
  app: App;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  sm: "w-9 h-9 rounded-lg text-base",
  md: "w-11 h-11 rounded-xl text-xl",
  lg: "w-14 h-14 rounded-2xl text-3xl",
  xl: "w-[60px] h-[60px] rounded-[13.5px] text-3xl",
};

export function AppIcon({ app, size = "md", className = "" }: AppIconProps) {
  const [imgError, setImgError] = useState(false);
  const sizeClass = sizeClasses[size];
  const colorClass = iconColors[app.category] || iconColors.Other;

  if (app.icon_url && !imgError) {
    return (
      <div className={`${sizeClass} shrink-0 overflow-hidden ${className}`}>
        <img
          src={`/api/apps/${app.slug}/icon?t=${encodeURIComponent(app.updated_at || "")}`}
          alt={`${app.title} icon`}
          className="w-full h-full object-cover"
          style={{ borderRadius: "inherit" }}
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} flex items-center justify-center shrink-0 ${colorClass} ${className}`}
    >
      {app.icon || app.title?.charAt(0)?.toUpperCase() || "?"}
    </div>
  );
}
