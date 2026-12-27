"use client"

import React, { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, FolderGit2, Search, X, Star, SlidersHorizontal } from "lucide-react"
import {
  ProjectCard,
  ProjectDetailModal,
  useLiveProjectStars,
  getProjectStars,
  type ProjectItem,
} from "@/components/projects/project-card"

interface ProjectsArchiveProps {
  projects: ProjectItem[]
}

type SortMode = "default" | "stars" | "featured"

const TAG_ALIASES: Record<string, string> = {
  nextjs: "Next.js",
  "next.js": "Next.js",
  nodejs: "Node.js",
  "node.js": "Node.js",
  javascript: "JavaScript",
  js: "JavaScript",
  typescript: "TypeScript",
  ts: "TypeScript",
  dotnet: ".NET",
  ".net": ".NET",
}

function normalizeTag(tag: string) {
  const trimmed = tag.trim()
  return TAG_ALIASES[trimmed.toLowerCase()] ?? trimmed
}

export function ProjectsArchive({ projects }: ProjectsArchiveProps) {
  const liveStars = useLiveProjectStars()
  const [contributedOnly, setContributedOnly] = useState(false)
  const [query, setQuery] = useState("")
  const [selectedTag, setSelectedTag] = useState("All")
  const [sortBy, setSortBy] = useState<SortMode>("default")
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null)

  // Derive top tech filter pills by frequency
  const filterTags = useMemo(() => {
    const counts = new Map<string, number>()
    projects.forEach((p) => {
      const seen = new Set<string>()
      p.tags.forEach((t) => {
        const norm = normalizeTag(t)
        if (!seen.has(norm)) {
          seen.add(norm)
          counts.set(norm, (counts.get(norm) ?? 0) + 1)
        }
      })
    })

    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([tag]) => tag)

    return ["All", ...sorted]
  }, [projects])

  const totalStars = useMemo(() => {
    let total = 0
    for (const project of projects) {
      if (!project.githubUrl) continue
      const count = getProjectStars(project, liveStars)
      if (count === undefined) return "—"
      total += count
    }
    return total
  }, [projects, liveStars])

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()

    const matches = projects.filter((p) => {
      if (contributedOnly && !p.commits) return false
      const matchesTag =
        selectedTag === "All" ||
        p.tags.some((t) => normalizeTag(t).toLowerCase() === selectedTag.toLowerCase())

      if (!matchesTag) return false
      if (!q) return true

      return (
        p.githubUrl?.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.challenges.some(({ problem, solution }) =>
          problem.toLowerCase().includes(q) || solution.toLowerCase().includes(q)
        ) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      )
    })

    if (sortBy === "stars") {
      return [...matches].sort(
        (a, b) => (getProjectStars(b, liveStars) ?? -1) - (getProjectStars(a, liveStars) ?? -1)
      )
    }

    if (sortBy === "featured") {
      return [...matches].sort((a, b) => Number(b.featured) - Number(a.featured))
    }

    return matches
  }, [projects, contributedOnly, query, selectedTag, sortBy, liveStars])

  const resetFilters = () => {
    setContributedOnly(false)
    setQuery("")
    setSelectedTag("All")
    setSortBy("default")
  }

  return (
    <div className="pt-28 sm:pt-32 pb-12">
      {/* Back Navigation */}
      <div className="mb-8">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft
            className="size-3.5 transition-transform group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back to Portfolio</span>
        </Link>
      </div>

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border/60">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-muted/70 dark:bg-white/[0.06] border border-border/70 text-[11px] font-mono text-muted-foreground mb-3">
            <FolderGit2 className="size-3.5 text-sky-500" aria-hidden="true" />
            <span>Project Archive</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            All Projects
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-2xl leading-relaxed">
            My projects and contributions to other teams.
          </p>
        </div>

        {/* Compact Stats */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="px-3.5 py-2 rounded-xl bg-card border border-border/80 dark:border-white/[0.08] text-xs font-mono">
            <span className="text-muted-foreground">Projects </span>
            <span className="font-semibold text-foreground tabular-nums">{projects.length}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-card border border-border/80 dark:border-white/[0.08] text-xs font-mono">
            <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="font-semibold text-foreground tabular-nums">{totalStars}</span>
          </div>
        </div>
      </div>

      {/* Search + Sort + Filter Controls */}
      <div className="py-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects by name, stack, or keyword..."
              aria-label="Search projects"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-card border border-border/80 dark:border-white/[0.08] text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Sort Segmented Control */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-muted/50 dark:bg-white/[0.04] border border-border/70 self-start sm:self-auto shrink-0">
            <span className="inline-flex items-center gap-1 px-2 text-[11px] font-mono text-muted-foreground">
              <SlidersHorizontal className="size-3" aria-hidden="true" />
              <span className="hidden md:inline">Sort</span>
            </span>
            {(
              [
                { id: "default", label: "All" },
                { id: "featured", label: "Featured" },
                { id: "stars", label: "Stars" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                aria-pressed={sortBy === opt.id}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  sortBy === opt.id
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tech Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button
            type="button"
            aria-pressed={contributedOnly}
            onClick={() => setContributedOnly(!contributedOnly)}
            className="shrink-0 cursor-pointer rounded-full border border-sky-500/40 px-3 py-1 text-xs text-sky-700 dark:text-sky-300 aria-pressed:bg-sky-700 aria-pressed:text-white"
          >
            Contributions ({projects.filter((p) => p.commits).length})
          </button>
          {filterTags.map((tag) => {
            const isSelected = selectedTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                aria-pressed={isSelected}
                className={`px-3 py-1.5 rounded-full text-xs font-mono whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? "bg-foreground text-background shadow-xs"
                    : "bg-muted/50 dark:bg-white/[0.04] border border-border/70 text-muted-foreground hover:text-foreground"
                }`}
              >
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-5 text-xs font-mono text-muted-foreground">
        <span>
          Showing <span className="text-foreground font-medium tabular-nums">{filteredProjects.length}</span> of{" "}
          <span className="tabular-nums">{projects.length}</span> projects
        </span>
        {(contributedOnly || query || selectedTag !== "All" || sortBy !== "default") && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              starsCount={getProjectStars(project, liveStars)}
              index={index}
              onInspect={setActiveProject}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card/50 p-12 text-center">
          <p className="text-sm font-medium text-foreground">No matching projects found</p>
          <p className="text-xs text-muted-foreground mt-1">
            Try clearing your search keyword or selecting another technology filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Detail Modal */}
      <ProjectDetailModal
        project={activeProject}
        starsCount={activeProject ? getProjectStars(activeProject, liveStars) : 0}
        onClose={() => setActiveProject(null)}
      />
    </div>
  )
}
