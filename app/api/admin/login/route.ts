import { NextRequest, NextResponse } from "next/server"
import {
  buildAdminCookieHeader,
  createAdminSessionToken,
  isAdminConfigured,
  verifyAdminPassword,
} from "@/lib/admin-auth"
import { createRateLimiter, getClientIp, isOriginAllowed } from "@/lib/api-security"

const checkLoginRateLimit = createRateLimiter(15 * 60 * 1000, 8) // Maks 8 percobaan / 15 menit per IP

export async function POST(req: NextRequest) {
  if (!isOriginAllowed(req)) {
    return NextResponse.json({ success: false, message: "Akses tidak diizinkan." }, { status: 403 })
  }

  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        success: false,
        message: "ADMIN_PASSWORD belum diatur di file .env. Tambahkan ADMIN_PASSWORD lalu restart server.",
      },
      { status: 503 },
    )
  }

  const clientIp = getClientIp(req)
  const rate = checkLoginRateLimit(clientIp)
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Terlalu banyak percobaan login. Coba lagi beberapa menit lagi.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfter || 900) },
      },
    )
  }

  let body: { password?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ success: false, message: "Format request tidak valid." }, { status: 400 })
  }

  if (typeof body.password !== "string" || !body.password) {
    return NextResponse.json({ success: false, message: "Password wajib diisi." }, { status: 400 })
  }

  if (!verifyAdminPassword(body.password)) {
    return NextResponse.json({ success: false, message: "Password admin salah." }, { status: 401 })
  }

  const token = createAdminSessionToken()
  if (!token) {
    return NextResponse.json({ success: false, message: "Gagal membuat sesi admin." }, { status: 500 })
  }

  return NextResponse.json(
    { success: true, message: "Login berhasil." },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildAdminCookieHeader(token),
      },
    },
  )
}

