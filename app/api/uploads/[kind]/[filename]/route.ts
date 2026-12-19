import { NextRequest, NextResponse } from "next/server"
import path from "path"
import fs from "fs/promises"
import { createReadStream } from "fs"
import { Readable } from "stream"

export const dynamic = "force-dynamic"

const ALLOWED_KINDS = new Set(["images", "audio", "files"])
const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9._-]+$/

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".pdf": "application/pdf",
}

function getCandidatePaths(kind: string, filename: string): string[] {
  const cwd = process.cwd()
  const primaryDir = path.resolve(cwd, "data", "uploads", kind)
  const primaryPath = path.resolve(primaryDir, filename)

  const candidates: string[] = []
  if (primaryPath.startsWith(primaryDir + path.sep)) {
    candidates.push(primaryPath)
  }

  // Backward-compatible fallback for files previously placed under `public/`
  if (kind === "images") {
    const legacyDir = path.resolve(cwd, "public", "images", "uploads")
    const legacyPath = path.resolve(legacyDir, filename)
    if (legacyPath.startsWith(legacyDir + path.sep)) {
      candidates.push(legacyPath)
    }
  } else if (kind === "audio") {
    const legacyDir = path.resolve(cwd, "public", "audio")
    const legacyPath = path.resolve(legacyDir, filename)
    if (legacyPath.startsWith(legacyDir + path.sep)) {
      candidates.push(legacyPath)
    }
  }

  return candidates
}

async function resolveExistingFile(kind: string, filename: string): Promise<{
  filePath: string
  size: number
} | null> {
  const candidates = getCandidatePaths(kind, filename)
  for (const filePath of candidates) {
    try {
      const stat = await fs.stat(filePath)
      if (stat.isFile()) {
        return { filePath, size: stat.size }
      }
    } catch {
      // Try next candidate
    }
  }
  return null
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ kind: string; filename: string }> },
) {
  const { kind, filename } = await context.params

  if (!ALLOWED_KINDS.has(kind)) {
    return NextResponse.json({ success: false, message: "Not found." }, { status: 404 })
  }

  if (
    !filename ||
    filename.length > 180 ||
    !SAFE_FILENAME_REGEX.test(filename) ||
    filename.includes("..")
  ) {
    return NextResponse.json({ success: false, message: "Invalid filename." }, { status: 400 })
  }

  const ext = path.extname(filename).toLowerCase()
  const contentType = MIME_BY_EXT[ext]
  if (!contentType) {
    return NextResponse.json({ success: false, message: "Unsupported file type." }, { status: 404 })
  }

  const found = await resolveExistingFile(kind, filename)
  if (!found) {
    return NextResponse.json({ success: false, message: "File not found." }, { status: 404 })
  }

  const baseHeaders: Record<string, string> = {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  }

  // Prevent script execution if an SVG is opened directly
  if (ext === ".svg") {
    baseHeaders["Content-Security-Policy"] =
      "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox"
  }

  // Support HTTP Range requests (essential for smooth audio seeking in <audio>)
  const rangeHeader = req.headers.get("range")
  if (rangeHeader && found.size > 0) {
    const match = rangeHeader.match(/^bytes=(\d*)-(\d*)$/)
    if (!match) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${found.size}` },
      })
    }

    const start = match[1] ? Number.parseInt(match[1], 10) : 0
    const end = match[2] ? Math.min(Number.parseInt(match[2], 10), found.size - 1) : found.size - 1

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      start > end ||
      start >= found.size
    ) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${found.size}` },
      })
    }

    const chunkSize = end - start + 1
    const nodeStream = createReadStream(found.filePath, { start, end })
    const webStream = Readable.toWeb(nodeStream) as ReadableStream

    return new Response(webStream, {
      status: 206,
      headers: {
        ...baseHeaders,
        "Content-Range": `bytes ${start}-${end}/${found.size}`,
        "Content-Length": String(chunkSize),
      },
    })
  }

  const nodeStream = createReadStream(found.filePath)
  const webStream = Readable.toWeb(nodeStream) as ReadableStream

  return new Response(webStream, {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(found.size),
    },
  })
}

