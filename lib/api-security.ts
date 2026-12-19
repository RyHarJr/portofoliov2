import type { NextRequest } from "next/server"

export const CHAT_SESSION_COOKIE = "ryhar_chat_session"
export const CHAT_SESSION_MAX_AGE = 60 * 60 * 24 * 90 // 90 days

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isValidSessionId(value: string | undefined): value is string {
  return typeof value === "string" && UUID_REGEX.test(value)
}

export function getClientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown-client"
}

export function isOriginAllowed(req: NextRequest): boolean {
  const origin = req.headers.get("origin")
  const host = req.headers.get("host") || req.nextUrl.host

  if (origin) {
    try {
      const originHost = new URL(origin).host
      if (originHost !== host) {
        return false
      }
    } catch {
      return false
    }
  }

  const referer = req.headers.get("referer")
  if (referer) {
    try {
      const refererHost = new URL(referer).host
      if (refererHost !== host) {
        return false
      }
    } catch {
      return false
    }
  }

  return true
}

interface RateLimitRecord {
  count: number
  resetTime: number
}

export function createRateLimiter(windowMs: number, maxRequests: number) {
  const records = new Map<string, RateLimitRecord>()

  return function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
    const now = Date.now()

    if (records.size > 2000) {
      for (const [key, value] of records.entries()) {
        if (now > value.resetTime) {
          records.delete(key)
        }
      }
    }

    const record = records.get(ip)
    if (!record || now > record.resetTime) {
      records.set(ip, {
        count: 1,
        resetTime: now + windowMs,
      })
      return { allowed: true }
    }

    if (record.count >= maxRequests) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000)
      return { allowed: false, retryAfter }
    }

    record.count += 1
    return { allowed: true }
  }
}

