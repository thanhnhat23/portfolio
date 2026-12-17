import { NextResponse } from "next/server"
import portfolioData from "@/data/portfolio.json"

export const revalidate = 3600

interface GitHubRepoSummary {
  id: number
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  html_url: string
  updated_at: string
}

export async function GET() {
  const username = portfolioData.github.username || "thanhnhat23"
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "thanhnhat-portfolio",
  }

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  const [resUser, resRepos, resContrib] = await Promise.all([
    fetch(`https://api.github.com/users/${username}`, {
      headers,
      next: { revalidate: 3600 },
    }).catch(() => null),
    fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
      headers,
      next: { revalidate: 3600 },
    }).catch(() => null),
    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
      next: { revalidate: 3600 },
    }).catch(() => null),
  ])

  const profile = resUser?.ok ? await resUser.json().catch(() => null) : null
  const rawRepos = resRepos?.ok ? await resRepos.json().catch(() => null) : null
  const repos: GitHubRepoSummary[] = Array.isArray(rawRepos)
    ? rawRepos.map((r: GitHubRepoSummary) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        language: r.language,
        stargazers_count: r.stargazers_count ?? 0,
        forks_count: r.forks_count ?? 0,
        html_url: r.html_url,
        updated_at: r.updated_at,
      }))
    : []

  const contributions = resContrib?.ok ? await resContrib.json().catch(() => null) : null

  return NextResponse.json(
    {
      profile,
      repos,
      contributions,
      cachedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  )
}
