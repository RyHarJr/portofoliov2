import { NextRequest, NextResponse } from "next/server"
import path from "path"
import fs from "fs/promises"
import crypto from "crypto"
import { isAdminRequest } from "@/lib/admin-auth"
import { isOriginAllowed } from "@/lib/api-security"

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"])
const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".m4a"])
const FILE_EXTENSIONS = new Set([".pdf"])

const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
const MAX_AUDIO_BYTES = 15 * 1024 * 1024 // 15 MB
const MAX_FILE_BYTES = 10 * 1024 * 1024 // 10 MB

function sanitizeBaseName(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
  return cleaned || "asset"
}

export async function POST(req: NextRequest) {
  if (!isOriginAllowed(req)) {
    return NextResponse.json({ success: false, message: "Akses tidak diizinkan." }, { status: 403 })
  }

  if (!isAdminRequest(req)) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file")
    const rawKind = String(formData.get("kind") || "image")

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, message: "File tidak ditemukan." }, { status: 400 })
    }

    const ext = path.extname(file.name).toLowerCase()
    const folderKind =
      rawKind === "audio" ? "audio" : rawKind === "file" ? "files" : "images"

    const allowedExts =
      folderKind === "audio"
        ? AUDIO_EXTENSIONS
        : folderKind === "files"
          ? FILE_EXTENSIONS
          : IMAGE_EXTENSIONS

    const maxBytes =
      folderKind === "audio"
        ? MAX_AUDIO_BYTES
        : folderKind === "files"
          ? MAX_FILE_BYTES
          : MAX_IMAGE_BYTES

    if (!allowedExts.has(ext)) {
      const msg =
        folderKind === "audio"
          ? "Format audio harus .mp3, .wav, .ogg, atau .m4a."
          : folderKind === "files"
            ? "Format dokumen harus .pdf."
            : "Format gambar harus .jpg, .jpeg, .png, .webp, atau .svg."
      return NextResponse.json({ success: false, message: msg }, { status: 400 })
    }

    if (file.size <= 0 || file.size > maxBytes) {
      const msg =
        folderKind === "audio"
          ? "Ukuran file audio maksimal 15 MB."
          : folderKind === "files"
            ? "Ukuran dokumen maksimal 10 MB."
            : "Ukuran gambar maksimal 5 MB."
      return NextResponse.json({ success: false, message: msg }, { status: 413 })
    }

    const baseName = sanitizeBaseName(path.basename(file.name, ext))
    const suffix = crypto.randomBytes(4).toString("hex")
    const fileName = `${baseName}-${suffix}${ext}`

    // Simpan ke `data/uploads/<kind>` (di luar `public/`) agar langsung tayang di production tanpa `npm run build` ulang
    const targetDir = path.join(process.cwd(), "data", "uploads", folderKind)
    await fs.mkdir(targetDir, { recursive: true })

    const buffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(path.join(targetDir, fileName), buffer)

    const apiUrl = `/api/uploads/${folderKind}/${fileName}`
    return NextResponse.json({ success: true, url: apiUrl }, { status: 201 })
  } catch (err) {
    console.error("Admin upload error:", err)
    return NextResponse.json({ success: false, message: "Gagal mengunggah file." }, { status: 500 })
  }
}
