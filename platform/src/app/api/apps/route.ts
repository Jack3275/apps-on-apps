import { NextRequest, NextResponse } from "next/server";
import { getAllApps, createApp, getAppBySlug, getAppDir } from "@/lib/db";
import AdmZip from "adm-zip";
import fs from "fs";
import path from "path";

export async function GET() {
  const apps = getAllApps();
  return NextResponse.json(apps);
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const title = formData.get("title") as string;
  const slug = formData.get("slug") as string;
  const description = (formData.get("description") as string) || "";
  const icon = (formData.get("icon") as string) || "📱";
  const category = (formData.get("category") as string) || "Productivity";

  if (!file || !title || !slug) {
    return NextResponse.json({ error: "Missing required fields: file, title, slug" }, { status: 400 });
  }

  // Validate slug format
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Slug must contain only lowercase letters, numbers, and hyphens" }, { status: 400 });
  }

  // Check slug uniqueness
  if (getAppBySlug(slug)) {
    return NextResponse.json({ error: "An app with this slug already exists" }, { status: 409 });
  }

  // Validate file is a zip
  if (!file.name.endsWith(".zip")) {
    return NextResponse.json({ error: "File must be a .zip" }, { status: 400 });
  }

  // Size limit: 50MB
  if (file.size > 50 * 1024 * 1024) {
    return NextResponse.json({ error: "File must be under 50MB" }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const zip = new AdmZip(buffer);
    const entries = zip.getEntries();

    // Check for index.html (at root or one level deep)
    const hasIndex = entries.some((entry) => {
      const name = entry.entryName;
      return name === "index.html" || name.match(/^[^/]+\/index\.html$/);
    });

    if (!hasIndex) {
      return NextResponse.json({ error: "Zip must contain an index.html file" }, { status: 400 });
    }

    // Validate no path traversal
    for (const entry of entries) {
      if (entry.entryName.includes("..")) {
        return NextResponse.json({ error: "Invalid file paths in zip" }, { status: 400 });
      }
    }

    const appDir = getAppDir(slug);
    fs.mkdirSync(appDir, { recursive: true });

    // Extract zip
    zip.extractAllTo(appDir, true);

    // If all files are inside a single subdirectory, move them up
    const topLevel = fs.readdirSync(appDir);
    if (topLevel.length === 1) {
      const subDir = path.join(appDir, topLevel[0]);
      if (fs.statSync(subDir).isDirectory()) {
        const subFiles = fs.readdirSync(subDir);
        for (const f of subFiles) {
          fs.renameSync(path.join(subDir, f), path.join(appDir, f));
        }
        fs.rmdirSync(subDir);
      }
    }

    // Verify index.html exists after extraction
    if (!fs.existsSync(path.join(appDir, "index.html"))) {
      // Clean up
      fs.rmSync(appDir, { recursive: true, force: true });
      return NextResponse.json({ error: "Could not find index.html after extraction" }, { status: 400 });
    }

    const app = createApp(slug, title, description, icon, category);
    return NextResponse.json(app, { status: 201 });
  } catch (error) {
    // Clean up on failure
    const appDir = getAppDir(slug);
    if (fs.existsSync(appDir)) {
      fs.rmSync(appDir, { recursive: true, force: true });
    }
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to process zip file" }, { status: 500 });
  }
}
