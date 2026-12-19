import crypto from "crypto"
import type { NextRequest } from "next/server"

export const ADMIN_SESSION_COOKIE = "ryhar_admin_session"
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 days

function getAdminPassword(): string | null {
  const pwd = process.env.ADMIN_PASSWORD?.trim()
  return pwd && pwd.length > 0 ? pwd : null
}

function getSigningSecret(): string | null {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim()
  if (explicit && explicit.length >= 16) return explicit

  const pwd = getAdminPassword()
  if (!pwd) return null

  return crypto
    .createHash("sha256")
    .update(`ryhar-admin-session-v1:${pwd}`)
    .digest("hex")
}

export function isAdminConfigured(): boolean {
  return getAdminPassword() !== null
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword()
  if (!expected || typeof candidate !== "string") return false

  const expectedBuf = crypto.createHash("sha256").update(expected).digest()
  const candidateBuf = crypto.createHash("sha256").update(candidate).digest()
  return crypto.timingSafeEqual(expectedBuf, candidateBuf)
}

export function createAdminSessionToken(): string | null {
  const secret = getSigningSecret()
  if (!secret) return null

  const expiresAt = Date.now() + ADMIN_SESSION_MAX_AGE * 1000
  const nonce = crypto.randomBytes(16).toString("hex")
  const payload = `${expiresAt}.${nonce}`
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex")
  return `${payload}.${sig}`
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false
  const secret = getSigningSecret()
  if (!secret) return false

  const parts = token.split(".")
  if (parts.length !== 3) return false

  const [expiresAtStr, nonce, providedSig] = parts
  const expiresAt = Number.parseInt(expiresAtStr, 10)
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false
  if (!nonce || !providedSig) return false

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${expiresAtStr}.${nonce}`)
    .digest("hex")

  const expectedBuf = Buffer.from(expectedSig, "utf8")
  const providedBuf = Buffer.from(providedSig, "utf8")
  if (expectedBuf.length !== providedBuf.length) return false

  return crypto.timingSafeEqual(expectedBuf, providedBuf)
}

export function isAdminRequest(req: NextRequest): boolean {
  const token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value
  return verifyAdminSessionToken(token)
}

export function buildAdminCookieHeader(token: string, maxAge = ADMIN_SESSION_MAX_AGE): string {
  const secureFlag = process.env.NODE_ENV === "production" ? "; Secure" : ""
  return `${ADMIN_SESSION_COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secureFlag}`
}

