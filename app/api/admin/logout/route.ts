import { NextRequest, NextResponse } from "next/server"
import { buildAdminCookieHeader } from "@/lib/admin-auth"
import { isOriginAllowed } from "@/lib/api-security"

export async function POST(req: NextRequest) {
  if (!isOriginAllowed(req)) {
    return NextResponse.json({ success: false, message: "Akses tidak diizinkan." }, { status: 403 })
  }

  return NextResponse.json(
    { success: true, message: "Logout berhasil." },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildAdminCookieHeader("", 0),
      },
    },
  )
}

