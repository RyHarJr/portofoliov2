import { NextRequest, NextResponse } from "next/server"
import path from "path"
import fs from "fs/promises"
import crypto from "crypto"
import { isAdminRequest } from "@/lib/admin-auth"
import { isOriginAllowed } from "@/lib/api-security"

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"])
const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".m4a"])
const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
const MAX_AUDIO_BYTES = 15 * 1024 * 1024 // 15 MB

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
    const kind = String(formData.get("kind") || "image")

    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, message: "File tidak ditemukan." }, { status: 400 })
    }

    const ext = path.extname(file.name).toLowerCase()
    const isAudio = kind === "audio"
    const allowedExts = isAudio ? AUDIO_EXTENSIONS : IMAGE_EXTENSIONS
    const maxBytes = isAudio ? MAX_AUDIO_BYTES : MAX_IMAGE_BYTES

    if (!allowedExts.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          message: isAudio
            ? "Format audio harus .mp3, .wav, .ogg, atau .m4a."
            : "Format gambar harus .jpg, .jpeg, .png, .webp, atau .svg.",
        },
        { status: 400 },
      )
    }

    if (file.size <= 0 || file.size > maxBytes) {
      return NextResponse.json(
        {
          success: false,
          message: isAudio ? "Ukuran file audio maksimal 15 MB." : "Ukuran gambar maksimal 5 MB.",
        },
        { status: 413 },
      )
    }

    const baseName = sanitizeBaseName(path.basename(file.name, ext))
    const suffix = crypto.randomBytes(4).toString("hex")
    const fileName = `${baseName}-${suffix}${ext}`

    const subDir = isAudio ? path.join("public", "audio") : path.join("public", "images", "uploads")
    const targetDir = path.join(process.cwd(), subDir)
    await fs.mkdir(targetDir, { recursive: true })

    const buffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(path.join(targetDir, fileName), buffer)

    const publicUrl = isAudio ? `/audio/${fileName}` : `/images/uploads/${fileName}`
    return NextResponse.json({ success: true, url: publicUrl }, { status: 201 })
  } catch (err) {
    console.error("Admin upload error:", err)
    return NextResponse.json({ success: false, message: "Gagal mengunggah file." }, { status: 500 })
  }
}

