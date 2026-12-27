import { NextResponse } from "next/server"
import portfolioData from "@/data/portfolio.json"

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
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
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

  const projectStars: Record<string, number> = {}
  const urls = portfolioData.projects.flatMap(p => p.githubUrl ? [p.githubUrl.toLowerCase()] : [])
  await Promise.all(urls.map(async url => {
    const owned = repos.find(repo => repo.html_url.toLowerCase() === url)
    if (owned) {
      projectStars[url] = owned.stargazers_count
      return
    }

    // Include contributions without adding other owners' stars to the profile total.
    const response = await fetch(`https://api.github.com/repos${new URL(url).pathname}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    }).catch(() => null)
    const repo = response?.ok ? await response.json().catch(() => null) : null
    if (repo?.private === false && Number.isInteger(repo.stargazers_count)) {
      projectStars[url] = repo.stargazers_count
    }
  }))
  const contributions = resContrib?.ok ? await resContrib.json().catch(() => null) : null

  return NextResponse.json(
    {
      profile,
      repos,
      projectStars,
      contributions,
      cachedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": Object.keys(projectStars).length === urls.length
          ? "public, s-maxage=300, stale-while-revalidate=60"
          : "public, s-maxage=60",
      },
    }
  )
}
