"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { GlyphMatrix } from "@/components/ui/glyph-matrix"
import { GithubIcon } from "@/components/ui/social-icons"
import { SpotlightCard } from "@/components/ui/spotlight-card"
import {
  fetchGitHubSummary,
  type GitHubRepoSummary,
  type GitHubUserProfile,
  type ContributionDay,
} from "@/lib/github-client"
import {
  Star,
  GitCommit,
  Users,
  FolderGit2,
  Activity,
  ExternalLink,
  Flame,
} from "lucide-react"

interface GitHubSectionProps {
  username?: string
  fallbackStats?: {
    followers: number
    following: number
    publicRepos: number
    totalStars: number
    totalCommits: number
    accountCreated: string
  }
}

const FALLBACK_REPOS = [
  {
    id: 1,
    name: "PBL3_Cinema-Management",
    description: "A cinema management system with real-time booking and online payment integration",
    language: "TypeScript",
    stargazers_count: 52,
    forks_count: 8,
    html_url: "https://github.com/thanhnhat23/PBL3_Cinema-Management",
  },
  {
    id: 2,
    name: "Haruko-LN",
    description: "A modern platform for reading, discovering, and managing Light Novels.",
    language: "Go",
    stargazers_count: 19,
    forks_count: 2,
    html_url: "https://github.com/thanhnhat23/Haruko-LN",
  },
  {
    id: 3,
    name: "vora-ai",
    description: "Next-gen TypeScript autonomous AI agent workspace",
    language: "TypeScript",
    stargazers_count: 14,
    forks_count: 1,
    html_url: "https://github.com/thanhnhat23/vora-ai",
  },
  {
    id: 4,
    name: "trashnet",
    description: "Torch-based CNN for garbage image classification and environmental robotics",
    language: "Python",
    stargazers_count: 28,
    forks_count: 6,
    html_url: "https://github.com/thanhnhat23/trashnet",
  },
]

export function GitHubSection({
  username = "thanhnhat23",
  fallbackStats,
}: GitHubSectionProps) {
  const [profile, setProfile] = useState<GitHubUserProfile | null>(null)
  const [repos, setRepos] = useState<GitHubRepoSummary[]>([])
  const [totalStars, setTotalStars] = useState<number>(fallbackStats?.totalStars ?? 60)
  const [totalContributions, setTotalContributions] = useState<number>(
    fallbackStats?.totalCommits ?? 279
  )
  const [streak, setStreak] = useState<number>(0)
  const [contributionWeeks, setContributionWeeks] = useState<ContributionDay[][]>([])

  useEffect(() => {
    let isMounted = true

    fetchGitHubSummary().then((data) => {
      if (!isMounted || !data) return

      if (data.profile) {
        setProfile(data.profile)
      }

      if (Array.isArray(data.repos) && data.repos.length > 0) {
        setRepos(data.repos)
        const stars = data.repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0)
        setTotalStars(stars)
      }

      const cData = data.contributions
      if (cData?.total?.lastYear !== undefined) {
        setTotalContributions(cData.total.lastYear)
      }

      if (Array.isArray(cData?.contributions) && cData.contributions.length > 0) {
        const rawDays = cData.contributions

        let currentStreak = 0
        for (let i = rawDays.length - 1; i >= 0; i--) {
          if (rawDays[i].count > 0) {
            currentStreak++
          } else if (i === rawDays.length - 1) {
            continue
          } else {
            break
          }
        }
        setStreak(currentStreak)

        const weeks: ContributionDay[][] = []
        for (let i = 0; i < rawDays.length; i += 7) {
          weeks.push(rawDays.slice(i, i + 7))
        }
        setContributionWeeks(weeks)
      }
    })

    return () => {
      isMounted = false
    }
  }, [username])

  const displayedRepos = repos.length > 0 ? repos.slice(0, 4) : FALLBACK_REPOS

  return (
    <section id="github" className="relative py-12 sm:py-14 border-t border-border/60">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="flex items-center gap-3 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            <Activity className="size-7 text-foreground/90" aria-hidden="true" />
            <span>GitHub Activity</span>
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
            Live contribution telemetry, repositories, and open-source momentum.
          </p>
        </div>

        <Link
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-border/80 bg-background hover:bg-muted dark:hover:bg-white/5 text-foreground transition-all shadow-xs self-start sm:self-auto group"
        >
          <GithubIcon className="size-3.5" />
          <span>Open GitHub Profile</span>
          <ExternalLink
            className="size-3 text-muted-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Main GitHub Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Card: Stats & Matrix background */}
        <SpotlightCard contentClassName="relative p-6 flex flex-col justify-between h-full">
          <div className="absolute inset-0 opacity-12 dark:opacity-22 pointer-events-none">
            <GlyphMatrix cellSize={16} mutationRate={0.03} fadeBottom={0.8} />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3.5 mb-6">
              <div className="size-11 rounded-xl bg-foreground text-background flex items-center justify-center font-bold shadow-sm">
                <GithubIcon className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-foreground leading-tight">
                  {profile?.name || "Thanh Nhat 野良"}
                </h3>
                <span className="text-xs font-mono text-muted-foreground">@{username}</span>
              </div>
            </div>

            {/* Profile Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 rounded-xl bg-muted/50 dark:bg-white/[0.04] border border-border/60 dark:border-white/[0.07]">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FolderGit2 className="size-3.5 text-sky-500" aria-hidden="true" />
                  <span>Public Repos</span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-foreground mt-1.5">
                  {profile?.public_repos ?? fallbackStats?.publicRepos ?? 19}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-muted/50 dark:bg-white/[0.04] border border-border/60 dark:border-white/[0.07]">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="size-3.5 text-emerald-500" aria-hidden="true" />
                  <span>Followers</span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-foreground mt-1.5">
                  {profile?.followers ?? fallbackStats?.followers ?? 7}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-muted/50 dark:bg-white/[0.04] border border-border/60 dark:border-white/[0.07]">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Star className="size-3.5 text-amber-500" aria-hidden="true" />
                  <span>Total Stars</span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-foreground mt-1.5">
                  {totalStars}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-muted/50 dark:bg-white/[0.04] border border-border/60 dark:border-white/[0.07]">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <GitCommit className="size-3.5 text-cyan-500" aria-hidden="true" />
                  <span>Commits</span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-foreground mt-1.5">
                  {totalContributions}
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-border/60 dark:border-white/[0.06] flex items-center justify-between text-xs text-muted-foreground">
            <span>Member since</span>
            <span className="font-mono text-foreground/85">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })
                : fallbackStats?.accountCreated || "March 2023"}
            </span>
          </div>
        </SpotlightCard>

        {/* Right 2 Columns: Contribution Heatmap + Recent Repositories */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Contribution Heatmap Card */}
          <SpotlightCard contentClassName="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Activity className="size-4 text-emerald-500" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-foreground">Contribution Heatmap</h4>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                {streak > 0 ? (
                  <>
                    <Flame className="size-3.5 text-amber-500" aria-hidden="true" />
                    <span className="tabular-nums">{streak} Day Streak</span>
                  </>
                ) : (
                  <span className="tabular-nums">{totalContributions} contributions in the last year</span>
                )}
              </span>
            </div>

            <div className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-1">
              <div className="w-full flex items-center justify-between gap-[2px] sm:gap-[3px]">
                {contributionWeeks.length > 0
                  ? contributionWeeks.map((week, wIdx) => (
                      <div key={`w-${wIdx}`} className="flex-1 flex flex-col gap-[2px] sm:gap-[3px]">
                        {week.map((day, dIdx) => {
                          const colorClass =
                            day.level === 4
                              ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.55)]"
                              : day.level === 3
                              ? "bg-emerald-500"
                              : day.level === 2
                              ? "bg-emerald-600/75 dark:bg-emerald-600/80"
                              : day.level === 1
                              ? "bg-emerald-800/45 dark:bg-emerald-900/60"
                              : "bg-muted/70 dark:bg-zinc-800/60"

                          return (
                            <div
                              key={`c-${wIdx}-${dIdx}`}
                              className={`w-full aspect-square rounded-[2px] ${colorClass} transition-transform hover:scale-125`}
                              title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                            />
                          )
                        })}
                        {Array.from({ length: 7 - week.length }).map((_, padIdx) => (
                          <div
                            key={`pad-${padIdx}`}
                            className="w-full aspect-square opacity-0 pointer-events-none"
                          />
                        ))}
                      </div>
                    ))
                  : Array.from({ length: 53 }).map((_, wIdx) => (
                      <div
                        key={`dummy-w-${wIdx}`}
                        className="flex-1 flex flex-col gap-[2px] sm:gap-[3px]"
                      >
                        {Array.from({ length: 7 }).map((_, dIdx) => (
                          <div
                            key={`dummy-c-${wIdx}-${dIdx}`}
                            className="w-full aspect-square rounded-[2px] bg-muted/40 dark:bg-zinc-800/40 animate-pulse"
                          />
                        ))}
                      </div>
                    ))}
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 text-[11px] text-muted-foreground font-mono">
              <span>Less</span>
              <div className="flex items-center gap-1">
                <div className="size-2.5 rounded-xs bg-muted/70 dark:bg-zinc-800/60" title="0 contributions" />
                <div className="size-2.5 rounded-xs bg-emerald-800/45 dark:bg-emerald-900/60" title="1-3 contributions" />
                <div className="size-2.5 rounded-xs bg-emerald-600/75" title="4-6 contributions" />
                <div className="size-2.5 rounded-xs bg-emerald-500" title="7-9 contributions" />
                <div className="size-2.5 rounded-xs bg-emerald-400" title="10+ contributions" />
              </div>
              <span>More</span>
            </div>
          </SpotlightCard>

          {/* Recent Live Repositories Stream */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {displayedRepos.map((repo) => (
              <Link
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <SpotlightCard
                  className="h-full"
                  contentClassName="p-4 sm:p-5 flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-semibold text-sm text-foreground group-hover/card:text-sky-600 dark:group-hover/card:text-sky-400 transition-colors font-mono truncate">
                        {repo.name}
                      </span>
                      <ExternalLink
                        className="size-3.5 shrink-0 text-muted-foreground/60 group-hover/card:text-foreground group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 transition-all"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {repo.description || "No description provided"}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/50 dark:border-white/[0.06] text-xs text-muted-foreground font-mono">
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-sky-500" />
                      <span>{repo.language || "TypeScript"}</span>
                    </span>
                    <span className="flex items-center gap-1 tabular-nums">
                      <Star className="size-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                      <span>{repo.stargazers_count}</span>
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
