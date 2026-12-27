export interface GitHubRepoSummary {
  id: number
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  html_url: string
  updated_at: string
}

export interface GitHubUserProfile {
  login: string
  name: string
  avatar_url: string
  bio: string | null
  public_repos: number
  followers: number
  following: number
  html_url: string
  created_at: string
}

export interface ContributionDay {
  date: string
  count: number
  level: number
}

export interface GitHubApiResponse {
  profile: GitHubUserProfile | null
  repos: GitHubRepoSummary[]
  projectStars: Record<string, number>
  contributions: {
    total?: { lastYear?: number }
    contributions?: ContributionDay[]
  } | null
}

let expiresAt = 0
let cachedPromise: Promise<GitHubApiResponse | null> | null = null

export function fetchGitHubSummary(): Promise<GitHubApiResponse | null> {
  if (!cachedPromise || Date.now() >= expiresAt) {
    expiresAt = Date.now() + 60_000
    cachedPromise = fetch("/api/github")
      .then((res) => (res.ok ? (res.json() as Promise<GitHubApiResponse>) : null))
      .catch(() => null)
  }
  return cachedPromise
}
