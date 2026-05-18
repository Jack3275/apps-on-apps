import { NextRequest, NextResponse } from "next/server";
import { getAppBySlug, updateApp, deleteApp, getAppDir } from "@/lib/db";
import fs from "fs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const app = getAppBySlug(slug);
  if (!app) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }
  return NextResponse.json(app);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const app = getAppBySlug(slug);
  if (!app) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  const body = await request.json();
  const updated = updateApp(slug, {
    title: body.title,
    description: body.description,
    icon: body.icon,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const app = getAppBySlug(slug);
  if (!app) {
    return NextResponse.json({ error: "App not found" }, { status: 404 });
  }

  // Delete files
  const appDir = getAppDir(slug);
  if (fs.existsSync(appDir)) {
    fs.rmSync(appDir, { recursive: true, force: true });
  }

  deleteApp(slug);
  return NextResponse.json({ success: true });
}
