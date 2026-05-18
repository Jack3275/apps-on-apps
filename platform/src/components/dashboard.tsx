"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import type { App } from "@/lib/db";
import { AppIcon } from "@/components/app-icon";

const APPS_PER_PAGE = 9; // 3x3 grid, exactly like iOS

export function Dashboard({ apps }: { apps: App[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState(0);

  // Split apps into pages of 9
  const appPages: App[][] = [];
  for (let i = 0; i < apps.length; i += APPS_PER_PAGE) {
    appPages.push(apps.slice(i, i + APPS_PER_PAGE));
  }
  // Always have at least 1 app page (even if empty) + the add page
  const totalPages = Math.max(appPages.length, 1) + 1;

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const pageWidth = el.offsetWidth;
    const page = Math.round(el.scrollLeft / pageWidth);
    setActivePage(page);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  return (
    <div className="wallpaper-bg min-h-[100dvh] flex flex-col items-center justify-center select-none">
      {/* Folder title — iOS style: light weight, white, centered above folder */}
      <h1
        className="relative z-10 text-white text-[28px] font-light mb-5 tracking-[0.01em]"
        style={{ fontFamily: "-apple-system, 'SF Pro Display', 'Helvetica Neue', sans-serif" }}
      >
        AppLaunch
      </h1>

      {/* Folder container — square like iOS */}
      <div className="folder-glass w-[calc(100%-48px)] max-w-[300px] aspect-square flex flex-col">
        {/* Scrollable pages */}
        <div
          ref={scrollRef}
          className="folder-scroll flex flex-1"
        >
          {/* App grid pages */}
          {appPages.length > 0 ? (
            appPages.map((pageApps, pageIdx) => (
              <div
                key={pageIdx}
                className="folder-page min-w-full"
              >
                {/* iOS folder has ~24px padding, icons in a 3-col grid */}
                <div className="px-[22px] pt-[22px] pb-[8px]">
                  <div className="grid grid-cols-3 gap-y-[18px]" style={{ justifyItems: "center" }}>
                    {pageApps.map((app) => (
                      <Link
                        key={app.id}
                        href={`/apps/${app.slug}`}
                        className="flex flex-col items-center w-[76px] active:scale-95 transition-transform"
                      >
                        <AppIcon app={app} size="xl" className="shadow-sm" />
                        <span
                          className="text-white text-[11px] mt-[5px] truncate w-full text-center leading-[1.15]"
                          style={{
                            fontFamily: "-apple-system, 'SF Pro Text', 'Helvetica Neue', sans-serif",
                            fontWeight: 500,
                            textShadow: "0 0.5px 2px rgba(0,0,0,0.3)",
                          }}
                        >
                          {app.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))
          ) : (
            // Empty state — still show one empty page before the add page
            <div className="folder-page min-w-full">
              <div className="px-[22px] pt-[22px] pb-[8px] h-full flex items-center justify-center">
                <p
                  className="text-white/40 text-[13px] text-center"
                  style={{ fontFamily: "-apple-system, 'SF Pro Text', 'Helvetica Neue', sans-serif" }}
                >
                  No apps yet
                </p>
              </div>
            </div>
          )}

          {/* Add app page — second swipe page */}
          <div className="folder-page min-w-full">
            <div className="px-[22px] pt-[22px] pb-[8px] h-full flex flex-col items-center justify-center">
              <Link
                href="/upload"
                className="flex flex-col items-center active:scale-95 transition-transform"
              >
                <div
                  className="w-[60px] h-[60px] rounded-[13.5px] flex items-center justify-center"
                  style={{
                    background: "rgba(255, 255, 255, 0.15)",
                    border: "1.5px dashed rgba(255, 255, 255, 0.35)",
                  }}
                >
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,0.5)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
                <span
                  className="text-white/50 text-[11px] mt-[5px]"
                  style={{
                    fontFamily: "-apple-system, 'SF Pro Text', 'Helvetica Neue', sans-serif",
                    fontWeight: 500,
                  }}
                >
                  Add App
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Pagination dots — iOS style */}
        <div className="flex items-center justify-center gap-[6px] pb-[14px]">
          {Array.from({ length: totalPages }).map((_, i) => (
            <div
              key={i}
              className={`folder-dot ${
                i === activePage ? "folder-dot-active" : "folder-dot-inactive"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
