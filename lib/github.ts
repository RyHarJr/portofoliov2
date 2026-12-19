export const GITHUB_USERNAME = "RyHarJr"

export interface ContributionDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
  tooltip: string
}

export interface MonthMarker {
  label: string
  weekIndex: number
}

export interface ContributionCalendar {
  year: string
  headline: string
  total: number
  activeDays: number
  longestStreak: number
  bestDay: { date: string; count: number } | null
  weeks: ContributionDay[][]
  months: MonthMarker[]
}

export interface GitHubRepoSummary {
  name: string
  description: string
  language: string
  stars: number
  forks: number
  url: string
  updatedAt: string
}

export interface LanguageShare {
  name: string
  count: number
  percentage: number
}

export interface GitHubProfileData {
  username: string
  name: string
  bio: string
  htmlUrl: string
  publicRepos: number
  followers: number
  following: number
  totalStars: number
  createdYear: number
  availableYears: string[]
  topLanguages: LanguageShare[]
  featuredRepos: GitHubRepoSummary[]
}

interface RawGitHubUser {
  login?: string
  name?: string | null
  bio?: string | null
  html_url?: string
  public_repos?: number
  followers?: number
  following?: number
  created_at?: string
}

interface RawGitHubRepo {
  name?: string
  description?: string | null
  language?: string | null
  stargazers_count?: number
  forks_count?: number
  html_url?: string
  pushed_at?: string
  updated_at?: string
  fork?: boolean
  archived?: boolean
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const

function buildGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "User-Agent": "RyHar-Portfolio-v2",
    Accept: "application/vnd.github+json",
  }
  const token = process.env.GITHUB_TOKEN?.trim()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

export function getAvailableYears(createdYear = 2022): string[] {
  const currentYear = Math.max(new Date().getFullYear(), 2026)
  const years: string[] = ["last"]
  for (let y = currentYear; y >= createdYear; y--) {
    years.push(String(y))
  }
  return years
}

function parseCountFromTooltip(tooltipText: string): number {
  const match = tooltipText.match(/^(\d[\d,]*)\s+contribution/i)
  if (!match) return 0
  return Number.parseInt(match[1].replace(/,/g, ""), 10) || 0
}

function buildWeeksAndStats(
  days: ContributionDay[],
  year: string,
  headlineOverride?: string,
  totalOverride?: number,
): ContributionCalendar {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date))

  let sumCount = 0
  let activeDays = 0
  let currentStreak = 0
  let longestStreak = 0
  let bestDay: { date: string; count: number } | null = null

  for (const day of sorted) {
    sumCount += day.count
    if (day.count > 0) {
      activeDays += 1
      currentStreak += 1
      if (currentStreak > longestStreak) longestStreak = currentStreak
      if (!bestDay || day.count > bestDay.count) {
        bestDay = { date: day.date, count: day.count }
      }
    } else {
      currentStreak = 0
    }
  }

  // Group into Sunday-to-Saturday weekly columns matching GitHub's grid
  const weeks: ContributionDay[][] = []
  let currentWeek: ContributionDay[] = []

  if (sorted.length > 0) {
    const firstDate = new Date(`${sorted[0].date}T00:00:00Z`)
    const firstDow = firstDate.getUTCDay()
    for (let pad = 0; pad < firstDow; pad++) {
      currentWeek.push({ date: "", count: 0, level: 0, tooltip: "" })
    }
  }

  for (const day of sorted) {
    currentWeek.push(day)
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push({ date: "", count: 0, level: 0, tooltip: "" })
    }
    weeks.push(currentWeek)
  }

  // Compute month labels across week columns without overlapping adjacent labels
  const months: MonthMarker[] = []
  let lastMonth = -1
  let lastWeekIdx = -4

  weeks.forEach((week, weekIndex) => {
    const firstValidDay = week.find((d) => d.date !== "")
    if (!firstValidDay) return
    const monthIdx = Number.parseInt(firstValidDay.date.slice(5, 7), 10) - 1
    if (monthIdx !== lastMonth && weekIndex - lastWeekIdx >= 3) {
      months.push({ label: MONTH_SHORT[monthIdx] ?? "", weekIndex })
      lastMonth = monthIdx
      lastWeekIdx = weekIndex
    }
  })

  const total = typeof totalOverride === "number" && Number.isFinite(totalOverride) ? totalOverride : sumCount
  const headline =
    headlineOverride ||
    (year === "last"
      ? `${total.toLocaleString("en-US")} contributions in the last year`
      : `${total.toLocaleString("en-US")} contributions in ${year}`)

  return {
    year,
    headline,
    total,
    activeDays,
    longestStreak,
    bestDay,
    weeks,
    months,
  }
}

function createEmptyCalendar(year: string): ContributionCalendar {
  return {
    year,
    headline: year === "last" ? "Contributions in the last year" : `Contributions in ${year}`,
    total: 0,
    activeDays: 0,
    longestStreak: 0,
    bestDay: null,
    weeks: [],
    months: [],
  }
}

export async function fetchGitHubContributions(
  year = "last",
  username = GITHUB_USERNAME,
): Promise<ContributionCalendar> {
  const safeUser = username.trim() || GITHUB_USERNAME
  const query =
    year === "last" ? "" : `?from=${encodeURIComponent(year)}-01-01&to=${encodeURIComponent(year)}-12-31`
  const url = `https://github.com/users/${encodeURIComponent(safeUser)}/contributions${query}`

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "RyHar-Portfolio-v2",
        Accept: "text/html",
      },
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      return createEmptyCalendar(year)
    }

    const html = await res.text()

    // Extract official heading count e.g. "958 contributions in the last year"
    const headingMatch = html.match(
      /<h2[^>]*id="js-contribution-activity-description"[^>]*>([\s\S]*?)<\/h2>/i,
    )
    const rawHeadline = headingMatch
      ? headingMatch[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
      : undefined
    const totalMatch = rawHeadline?.match(/([\d,]+)/)
    const parsedTotal = totalMatch
      ? Number.parseInt(totalMatch[1].replace(/,/g, ""), 10)
      : undefined

    // Map tooltip `for="<td-id>"` -> text ("7 contributions on July 14th.")
    const tooltipMap = new Map<string, string>()
    const tooltipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/gi
    let tipMatch: RegExpExecArray | null
    while ((tipMatch = tooltipRegex.exec(html)) !== null) {
      tooltipMap.set(tipMatch[1], tipMatch[2].trim())
    }

    // Parse every day cell `<td ... data-date="YYYY-MM-DD" ... data-level="0..4" ...>`
    const days: ContributionDay[] = []
    const tdRegex = /<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*>/gi
    let tdMatch: RegExpExecArray | null

    while ((tdMatch = tdRegex.exec(html)) !== null) {
      const tag = tdMatch[0]
      const date = tdMatch[1]
      const idMatch = tag.match(/\bid="([^"]+)"/i)
      const levelMatch = tag.match(/\bdata-level="([0-4])"/i)
      const level = (levelMatch ? Number.parseInt(levelMatch[1], 10) : 0) as 0 | 1 | 2 | 3 | 4

      const tooltip = (idMatch ? tooltipMap.get(idMatch[1]) : undefined) || `${date}`
      const count = tooltipMap.has(idMatch?.[1] ?? "")
        ? parseCountFromTooltip(tooltip)
        : level > 0
          ? level
          : 0

      days.push({
        date,
        count,
        level,
        tooltip,
      })
    }

    if (days.length === 0) {
      return createEmptyCalendar(year)
    }

    return buildWeeksAndStats(days, year, rawHeadline, parsedTotal)
  } catch (err) {
    console.error("Failed to fetch GitHub contributions:", err)
    return createEmptyCalendar(year)
  }
}

export async function fetchGitHubProfile(username = GITHUB_USERNAME): Promise<GitHubProfileData> {
  const safeUser = username.trim() || GITHUB_USERNAME
  const fallback: GitHubProfileData = {
    username: safeUser,
    name: "Ahmad Rizki Hartawan",
    bio: "Full-Stack Web Developer building scalable APIs, real-time platforms, and modern web applications.",
    htmlUrl: `https://github.com/${safeUser}`,
    publicRepos: 30,
    followers: 22,
    following: 10,
    totalStars: 16,
    createdYear: 2022,
    availableYears: getAvailableYears(2022),
    topLanguages: [
      { name: "TypeScript", count: 10, percentage: 38 },
      { name: "JavaScript", count: 8, percentage: 31 },
      { name: "Go", count: 4, percentage: 15 },
      { name: "PHP", count: 4, percentage: 16 },
    ],
    featuredRepos: [],
  }

  try {
    const headers = buildGitHubHeaders()
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(safeUser)}`, {
        headers,
        next: { revalidate: 3600 },
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(safeUser)}/repos?sort=pushed&per_page=100`, {
        headers,
        next: { revalidate: 3600 },
      }),
    ])

    if (!userRes.ok) {
      return fallback
    }

    const user = (await userRes.json()) as RawGitHubUser
    const repos: RawGitHubRepo[] = reposRes.ok ? ((await reposRes.json()) as RawGitHubRepo[]) : []

    const createdYear = user.created_at
      ? Math.max(2015, new Date(user.created_at).getUTCFullYear())
      : 2022

    let totalStars = 0
    const langCounts = new Map<string, number>()

    for (const repo of repos) {
      totalStars += repo.stargazers_count ?? 0
      if (!repo.fork && repo.language) {
        langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1)
      }
    }

    const totalLangRepos = Array.from(langCounts.values()).reduce((acc, n) => acc + n, 0)
    const topLanguages: LanguageShare[] = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        count,
        percentage: totalLangRepos > 0 ? Math.round((count / totalLangRepos) * 100) : 0,
      }))

    const featuredRepos: GitHubRepoSummary[] = repos
      .filter(
        (r) =>
          !r.fork &&
          !r.archived &&
          r.name &&
          r.name.toLowerCase() !== safeUser.toLowerCase(),
      )
      .sort((a, b) => {
        const starDiff = (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0)
        if (starDiff !== 0) return starDiff
        return (b.pushed_at ?? "").localeCompare(a.pushed_at ?? "")
      })
      .slice(0, 4)
      .map((r) => ({
        name: r.name ?? "repository",
        description:
          r.description?.trim() || "Open-source software & engineering project maintained by RyHar.",
        language: r.language || "Code",
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        url: r.html_url || `https://github.com/${safeUser}/${r.name}`,
        updatedAt: (r.pushed_at || r.updated_at || "").slice(0, 10),
      }))

    return {
      username: user.login || safeUser,
      name: user.name || fallback.name,
      bio: user.bio || fallback.bio,
      htmlUrl: user.html_url || fallback.htmlUrl,
      publicRepos: user.public_repos ?? fallback.publicRepos,
      followers: user.followers ?? fallback.followers,
      following: user.following ?? fallback.following,
      totalStars,
      createdYear,
      availableYears: getAvailableYears(createdYear),
      topLanguages: topLanguages.length > 0 ? topLanguages : fallback.topLanguages,
      featuredRepos,
    }
  } catch (err) {
    console.error("Failed to fetch GitHub profile:", err)
    return fallback
  }
}

