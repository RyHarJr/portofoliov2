import { NextRequest, NextResponse } from "next/server"
import { isAdminConfigured, isAdminRequest } from "@/lib/admin-auth"

export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  return NextResponse.json({
    success: true,
    configured: isAdminConfigured(),
    authenticated: isAdminRequest(req),
  })
}

