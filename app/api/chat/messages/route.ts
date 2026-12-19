import { NextRequest, NextResponse } from "next/server"
import { getSessionMessages, clearSessionMessages } from "@/lib/db"
import {
  CHAT_SESSION_COOKIE,
  CHAT_SESSION_MAX_AGE,
  isOriginAllowed,
  isValidSessionId,
} from "@/lib/api-security"
import crypto from "crypto"

export async function GET(req: NextRequest) {
  try {
    if (!isOriginAllowed(req)) {
      return NextResponse.json({ success: false, message: "Akses tidak diizinkan." }, { status: 403 })
    }

    const cookieSessionId = req.cookies.get(CHAT_SESSION_COOKIE)?.value
    let sessionId: string
    let isNewSession = false

    if (isValidSessionId(cookieSessionId)) {
      sessionId = cookieSessionId
    } else {
      sessionId = crypto.randomUUID()
      isNewSession = true
    }

    const records = getSessionMessages(sessionId)
    const messages = records.map((r) => ({
      id: r.id,
      sender: r.sender,
      text: r.text,
      timestamp: new Date(r.created_at).toISOString(),
    }))

    const res = NextResponse.json({
      success: true,
      messages,
    })

    if (isNewSession) {
      res.cookies.set({
        name: CHAT_SESSION_COOKIE,
        value: sessionId,
        path: "/",
        maxAge: CHAT_SESSION_MAX_AGE,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      })
    }

    return res
  } catch (error) {
    console.error("Failed to get messages:", error)
    return NextResponse.json(
      { success: false, message: "Gagal memuat pesan dari database." },
      { status: 500 },
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!isOriginAllowed(req)) {
      return NextResponse.json({ success: false, message: "Akses tidak diizinkan." }, { status: 403 })
    }

    const sessionId = req.cookies.get(CHAT_SESSION_COOKIE)?.value

    if (isValidSessionId(sessionId)) {
      clearSessionMessages(sessionId)
    }

    return NextResponse.json({
      success: true,
      message: "Riwayat chat berhasil dihapus.",
    })
  } catch (error) {
    console.error("Failed to delete messages:", error)
    return NextResponse.json(
      { success: false, message: "Gagal menghapus riwayat chat." },
      { status: 500 },
    )
  }
}
