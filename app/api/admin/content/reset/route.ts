import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { isAdminRequest } from "@/lib/admin-auth"
import { isOriginAllowed } from "@/lib/api-security"
import {
  getSiteContentWithMeta,
  isValidSectionKey,
  resetSectionContent,
} from "@/lib/content-store"

export async function POST(req: NextRequest) {
  if (!isOriginAllowed(req)) {
    return NextResponse.json({ success: false, message: "Akses tidak diizinkan." }, { status: 403 })
  }

  if (!isAdminRequest(req)) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 })
  }

  let body: { section?: unknown } = {}
  try {
    body = await req.json()
  } catch {
    // Allow empty body to reset all
  }

  if (body.section !== undefined && !isValidSectionKey(body.section)) {
    return NextResponse.json({ success: false, message: "Section tidak dikenali." }, { status: 400 })
  }

  resetSectionContent(body.section)
  revalidatePath("/", "layout")

  const { content, updatedAt } = getSiteContentWithMeta()
  return NextResponse.json({
    success: true,
    content,
    updatedAt,
  })
}

