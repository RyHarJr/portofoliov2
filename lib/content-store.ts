import { db } from "@/lib/db"
import {
  DEFAULT_SITE_CONTENT,
  SECTION_KEYS,
  type SectionKey,
  type SiteContent,
} from "@/lib/site-content"

// Reuse existing SQLite WAL database (`data/chat.db`) with dedicated `site_sections` table
db.exec(`
  CREATE TABLE IF NOT EXISTS site_sections (
    section_key TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
`)

interface SectionRow {
  section_key: string
  payload: string
  updated_at: number
}

const getAllSectionsStmt = db.prepare(`
  SELECT section_key, payload, updated_at FROM site_sections
`)

const upsertSectionStmt = db.prepare(`
  INSERT INTO site_sections (section_key, payload, updated_at)
  VALUES (@sectionKey, @payload, @updatedAt)
  ON CONFLICT(section_key) DO UPDATE SET
    payload = excluded.payload,
    updated_at = excluded.updated_at
`)

const deleteSectionStmt = db.prepare(`
  DELETE FROM site_sections WHERE section_key = ?
`)

const deleteAllSectionsStmt = db.prepare(`
  DELETE FROM site_sections
`)

export function isValidSectionKey(value: unknown): value is SectionKey {
  return typeof value === "string" && (SECTION_KEYS as string[]).includes(value)
}

function mergeWithDefault<K extends SectionKey>(key: K, raw: unknown): SiteContent[K] {
  const fallback = DEFAULT_SITE_CONTENT[key]
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return fallback
  }
  return {
    ...fallback,
    ...(raw as Partial<SiteContent[K]>),
  }
}

export function getSiteContentWithMeta(): {
  content: SiteContent
  updatedAt: Partial<Record<SectionKey, number>>
} {
  const rows = getAllSectionsStmt.all() as SectionRow[]
  const content: SiteContent = {
    hero: DEFAULT_SITE_CONTENT.hero,
    about: DEFAULT_SITE_CONTENT.about,
    experience: DEFAULT_SITE_CONTENT.experience,
    skills: DEFAULT_SITE_CONTENT.skills,
    projects: DEFAULT_SITE_CONTENT.projects,
    github: DEFAULT_SITE_CONTENT.github,
    playground: DEFAULT_SITE_CONTENT.playground,
    contact: DEFAULT_SITE_CONTENT.contact,
    music: DEFAULT_SITE_CONTENT.music,
  }
  const updatedAt: Partial<Record<SectionKey, number>> = {}

  for (const row of rows) {
    if (!isValidSectionKey(row.section_key)) continue
    try {
      const parsed: unknown = JSON.parse(row.payload)
      const key = row.section_key
      switch (key) {
        case "hero":
          content.hero = mergeWithDefault("hero", parsed)
          break
        case "about":
          content.about = mergeWithDefault("about", parsed)
          break
        case "experience":
          content.experience = mergeWithDefault("experience", parsed)
          break
        case "skills":
          content.skills = mergeWithDefault("skills", parsed)
          break
        case "projects":
          content.projects = mergeWithDefault("projects", parsed)
          break
        case "github":
          content.github = mergeWithDefault("github", parsed)
          break
        case "playground":
          content.playground = mergeWithDefault("playground", parsed)
          break
        case "contact":
          content.contact = mergeWithDefault("contact", parsed)
          break
        case "music":
          content.music = mergeWithDefault("music", parsed)
          break
      }
      updatedAt[key] = row.updated_at
    } catch {
      // Fall back to default section if JSON is corrupted
    }
  }

  return { content, updatedAt }
}

export function getSiteContent(): SiteContent {
  return getSiteContentWithMeta().content
}

export function saveSectionContent<K extends SectionKey>(
  key: K,
  data: unknown,
): { saved: SiteContent[K]; updatedAt: number } {
  const merged = mergeWithDefault(key, data)
  const updatedAt = Date.now()
  upsertSectionStmt.run({
    sectionKey: key,
    payload: JSON.stringify(merged),
    updatedAt,
  })
  return { saved: merged, updatedAt }
}

export function resetSectionContent(key?: SectionKey): void {
  if (key) {
    deleteSectionStmt.run(key)
  } else {
    deleteAllSectionsStmt.run()
  }
}

