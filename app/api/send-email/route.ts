import { NextRequest, NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { createRateLimiter, getClientIp, isOriginAllowed } from "@/lib/api-security"

const checkRateLimit = createRateLimiter(60 * 1000, 5) // Maksimal 5 email per menit per IP
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_NAME_LENGTH = 120
const MAX_EMAIL_LENGTH = 254
const MAX_MESSAGE_LENGTH = 3000

export async function POST(req: NextRequest) {
  try {
    if (!isOriginAllowed(req)) {
      return NextResponse.json({ success: false, message: "Akses tidak diizinkan." }, { status: 403 })
    }

    const rateLimit = checkRateLimit(getClientIp(req))
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, message: "Terlalu banyak permintaan. Silakan coba lagi nanti." },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfter || 60) },
        },
      )
    }

    let body: { name?: unknown; timestamp?: unknown; message?: unknown; email?: unknown }
    try {
      body = await req.json()
    } catch {
      return NextResponse.json({ success: false, message: "Format request tidak valid." }, { status: 400 })
    }

    const { name, timestamp, message, email } = body

    if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
      return NextResponse.json({ success: false, message: "name, email, and message must be strings." }, { status: 400 })
    }

    const cleanName = name.replace(/[\r\n]+/g, " ").trim()
    const cleanEmail = email.replace(/[\r\n]+/g, "").trim()
    const cleanMessage = message.trim()

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return NextResponse.json({ success: false, message: "name, email, and message are required." }, { status: 400 })
    }

    if (cleanName.length > MAX_NAME_LENGTH || cleanEmail.length > MAX_EMAIL_LENGTH || cleanMessage.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json({ success: false, message: "Input exceeds maximum allowed length." }, { status: 400 })
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json({ success: false, message: "Invalid email address." }, { status: 400 })
    }

    const emailUser = process.env.EMAIL_USER
    const emailPass = process.env.EMAIL_PASS

    if (!emailUser || !emailPass) {
      console.error("EMAIL_USER or EMAIL_PASS is missing in environment variables")
      return NextResponse.json({ success: false, message: "Konfigurasi layanan email tidak ditemukan." }, { status: 500 })
    }

    const parsedTimestamp = typeof timestamp === "string" || typeof timestamp === "number" ? new Date(timestamp) : new Date()
    const safeTimestamp = Number.isNaN(parsedTimestamp.getTime()) ? new Date().toISOString() : parsedTimestamp.toISOString()

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    })

    await transporter.sendMail({
      from: emailUser,
      to: emailUser,
      replyTo: cleanEmail,
      subject: `Message from ${cleanName}`,
      text: `Name: ${cleanName}\nTimestamp: ${safeTimestamp}\nEmail: ${cleanEmail}\n\n${cleanMessage}`,
    })

    return NextResponse.json({ success: true, data: "Email sent successfully" }, { status: 200 })
  } catch (error) {
    console.error("Send Email API Error:", error)
    return NextResponse.json({ success: false, message: "Gagal mengirim email." }, { status: 500 })
  }
}
