import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const APPS_DIR = path.join(DATA_DIR, "apps");
const ICONS_DIR = path.join(DATA_DIR, "icons");
const DB_PATH = path.join(DATA_DIR, "apps.db");

// Ensure directories exist
fs.mkdirSync(APPS_DIR, { recursive: true });
fs.mkdirSync(ICONS_DIR, { recursive: true });

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
// Force WAL checkpoints on every write so data survives ungraceful shutdowns
db.pragma("wal_autocheckpoint = 1");

// Graceful shutdown: checkpoint WAL before exit
function shutdown() {
  try {
    db.pragma("wal_checkpoint(TRUNCATE)");
    db.close();
  } catch {
    // Already closed
  }
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS apps (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    slug        TEXT UNIQUE NOT NULL,
    title       TEXT NOT NULL,
    description TEXT DEFAULT '',
    icon        TEXT DEFAULT '📱',
    category    TEXT DEFAULT 'Productivity',
    created_at  TEXT DEFAULT (datetime('now')),
    updated_at  TEXT DEFAULT (datetime('now'))
  );
`);

// Migration: add category column if missing
try {
  db.exec(`ALTER TABLE apps ADD COLUMN category TEXT DEFAULT 'Productivity'`);
} catch {
  // Column already exists
}

// Migration: add icon_url column if missing
try {
  db.exec(`ALTER TABLE apps ADD COLUMN icon_url TEXT DEFAULT ''`);
} catch {
  // Column already exists
}

export interface App {
  id: number;
  slug: string;
  title: string;
  description: string;
  icon: string;
  icon_url: string;
  category: string;
  created_at: string;
  updated_at: string;
}

export function getAllApps(): App[] {
  return db.prepare("SELECT * FROM apps ORDER BY updated_at DESC").all() as App[];
}

export function getAppBySlug(slug: string): App | undefined {
  return db.prepare("SELECT * FROM apps WHERE slug = ?").get(slug) as App | undefined;
}

export function createApp(slug: string, title: string, description: string, icon: string, category: string = "Productivity"): App {
  const stmt = db.prepare(
    "INSERT INTO apps (slug, title, description, icon, category) VALUES (?, ?, ?, ?, ?)"
  );
  stmt.run(slug, title, description, icon, category);
  return getAppBySlug(slug)!;
}

export function updateApp(slug: string, data: { title?: string; description?: string; icon?: string; icon_url?: string; category?: string }): App | undefined {
  const fields: string[] = [];
  const values: (string | undefined)[] = [];

  if (data.title !== undefined) { fields.push("title = ?"); values.push(data.title); }
  if (data.description !== undefined) { fields.push("description = ?"); values.push(data.description); }
  if (data.icon !== undefined) { fields.push("icon = ?"); values.push(data.icon); }
  if (data.icon_url !== undefined) { fields.push("icon_url = ?"); values.push(data.icon_url); }
  if (data.category !== undefined) { fields.push("category = ?"); values.push(data.category); }

  if (fields.length === 0) return getAppBySlug(slug);

  fields.push("updated_at = datetime('now')");
  values.push(slug);

  db.prepare(`UPDATE apps SET ${fields.join(", ")} WHERE slug = ?`).run(...values);
  return getAppBySlug(slug);
}

export function deleteApp(slug: string): boolean {
  const result = db.prepare("DELETE FROM apps WHERE slug = ?").run(slug);
  return result.changes > 0;
}

export function getAppsDir(): string {
  return APPS_DIR;
}

export function getAppDir(slug: string): string {
  return path.join(APPS_DIR, slug);
}
