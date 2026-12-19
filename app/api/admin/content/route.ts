import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { isAdminRequest } from "@/lib/admin-auth"
import { isOriginAllowed } from "@/lib/api-security"
import {
  getSiteContentWithMeta,
  isValidSectionKey,
  saveSectionContent,
} from "@/lib/content-store"

export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 })
  }

  const { content, updatedAt } = getSiteContentWithMeta()
  return NextResponse.json({ success: true, content, updatedAt })
}

export async function PUT(req: NextRequest) {
  if (!isOriginAllowed(req)) {
    return NextResponse.json({ success: false, message: "Akses tidak diizinkan." }, { status: 403 })
  }

  if (!isAdminRequest(req)) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 })
  }

  let body: { section?: unknown; data?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ success: false, message: "Format JSON tidak valid." }, { status: 400 })
  }

  if (!isValidSectionKey(body.section)) {
    return NextResponse.json({ success: false, message: "Section tidak dikenali." }, { status: 400 })
  }

  if (!body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
    return NextResponse.json({ success: false, message: "Data section tidak valid." }, { status: 400 })
  }

  try {
    const { saved, updatedAt } = saveSectionContent(body.section, body.data)
    revalidatePath("/", "layout")
    return NextResponse.json({
      success: true,
      section: body.section,
      data: saved,
      updatedAt,
    })
  } catch (err) {
    console.error("Admin save section error:", err)
    return NextResponse.json(
      { success: false, message: "Gagal menyimpan perubahan ke database." },
      { status: 500 },
    )
  }
}

