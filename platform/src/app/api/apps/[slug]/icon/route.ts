import { NextRequest, NextResponse } from "next/server";
import { getAppBySlug } from "@/lib/db";
import fs from "fs";
import path from "path";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const ICONS_DIR = path.join(DATA_DIR, "icons");

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const app = getAppBySlug(slug);
  if (!app || !app.icon_url) {
    return NextResponse.json({ error: "Icon not found" }, { status: 404 });
  }

  const iconPath = path.join(ICONS_DIR, app.icon_url);
  if (!fs.existsSync(iconPath)) {
    return NextResponse.json({ error: "Icon file not found" }, { status: 404 });
  }

  const ext = path.extname(app.icon_url).toLowerCase();
  const mimeTypes: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
  };

  const contentType = mimeTypes[ext] || "application/octet-stream";
  const fileBuffer = fs.readFileSync(iconPath);

  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const app = getAppBySlug(slug);
  if (!app) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const file = formData.get("icon") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No icon file provided" }, { status: 400 });
  }

  // Validate file type
  const allowedTypes = ["image/png", "image/jpeg", "image/gif", "image/svg+xml", "image/webp", "image/x-icon"];
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: "Invalid image type. Use PNG, JPG, GIF, SVG, or WebP." }, { status: 400 });
  }

  // Validate size (2MB max for icons)
  if (file.size > 2 * 1024 * 1024) {
    return NextResponse.json({ error: "Icon must be under 2MB" }, { status: 400 });
  }

  fs.mkdirSync(ICONS_DIR, { recursive: true });

  // Delete old icon if exists
  if (app.icon_url) {
    const oldPath = path.join(ICONS_DIR, app.icon_url);
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  const ext = path.extname(file.name).toLowerCase() || ".png";
  const filename = `${slug}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(ICONS_DIR, filename), buffer);

  // Update DB
  const { updateApp } = await import("@/lib/db");
  updateApp(slug, { icon_url: filename });

  return NextResponse.json({ icon_url: filename, src: `/api/apps/${slug}/icon` });
}
