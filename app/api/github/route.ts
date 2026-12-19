import { NextRequest, NextResponse } from "next/server"
import { fetchGitHubContributions } from "@/lib/github"
import { getSiteContent } from "@/lib/content-store"

export async function GET(req: NextRequest) {
  const rawYear = (req.nextUrl.searchParams.get("year") || "last").trim()
  const maxYear = Math.max(new Date().getFullYear(), 2026)

  const isValidYear =
    rawYear === "last" ||
    (/^\d{4}$/.test(rawYear) &&
      Number.parseInt(rawYear, 10) >= 2020 &&
      Number.parseInt(rawYear, 10) <= maxYear)

  if (!isValidYear) {
    return NextResponse.json(
      { success: false, message: "Parameter tahun tidak valid." },
      { status: 400 },
    )
  }

  const { github } = getSiteContent()
  const contributions = await fetchGitHubContributions(rawYear, github.username)

  return NextResponse.json(
    { success: true, contributions },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  )
}

