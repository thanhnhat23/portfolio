"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "motion/react"
import { TechIcon } from "@/components/ui/tech-icons"
import { GithubIcon } from "@/components/ui/social-icons"
import { SpotlightCard } from "@/components/ui/spotlight-card"
import { Lock, Star, ArrowUpRight, X } from "lucide-react"
import { fetchGitHubSummary } from "@/lib/github-client"

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  status?: string
  description: string
  challenges: { problem: string; solution: string }[]
  featured: boolean
  tags: string[]
  githubUrl?: string
  liveUrl?: string
  image?: string
  widescreen?: boolean
  fork?: boolean
  commits?: number
}

const MAX_VISIBLE_TAGS = 3

export function getProjectStars(
  project: ProjectItem,
  liveStars: Record<string, number>
): number | undefined {
  if (!project.githubUrl) return undefined
  return liveStars[project.githubUrl.toLowerCase()]
}

export function useLiveProjectStars() {
  const [liveStars, setLiveStars] = useState<Record<string, number>>({})

  useEffect(() => {
    let isMounted = true
    async function refresh() {
      const data = await fetchGitHubSummary()
      if (isMounted && data?.projectStars) setLiveStars(data.projectStars)
    }

    void refresh()
    const timer = window.setInterval(refresh, 300_000)
    return () => {
      window.clearInterval(timer)
      isMounted = false
    }
  }, [])

  return liveStars
}

function ProjectCover({ project }: { project: ProjectItem }) {
  const [owner, repo] = project.githubUrl?.split("/").slice(-2) ?? [project.title, project.liveUrl && new URL(project.liveUrl).hostname]
  return (
    <>
      {project.image ? (
        <Image
          src={project.image}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 420px"
          className="object-cover object-top transition-transform duration-500 group-hover/card:scale-[1.03]"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-linear-to-br from-sky-500/15 via-background to-indigo-500/10 font-mono">
          <TechIcon name={project.tags[0]} className="size-12 text-sky-500" />
          <div className="text-center">
            <div className="text-xs text-muted-foreground">{owner}{project.githubUrl && " /"}</div>
            <div className="text-sm font-semibold">{repo}</div>
          </div>
        </div>
      )}
      {project.status && (
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-md bg-black/85 px-2 py-1 text-xs font-medium text-white">
          <span className="size-1.5 rounded-full bg-amber-400" />
          {project.status}
        </span>
      )}
      {(project.fork || project.commits) && (
        <span className="absolute top-2 left-2 rounded-md bg-black/80 px-2 py-1 text-xs text-white">
          {project.fork ? "Fork" : project.commits === 1 ? "1 commit" : project.commits + " commits"}
        </span>
      )}
    </>
  )
}

interface ProjectCardProps {
  project: ProjectItem
  starsCount: number | undefined
  index?: number
  onInspect: (project: ProjectItem) => void
}

export function ProjectCard({
  project,
  starsCount,
  index = 0,
  onInspect,
}: ProjectCardProps) {
  const visibleTags = project.tags.slice(0, MAX_VISIBLE_TAGS)
  const overflowCount = Math.max(0, project.tags.length - MAX_VISIBLE_TAGS)
  const hasValidDemo = Boolean(
    project.liveUrl && project.liveUrl !== "#" && project.liveUrl.trim() !== ""
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{
        duration: 0.35,
        delay: (index % 3) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="h-full"
    >
      <SpotlightCard
        onClick={() => onInspect(project)}
        className="h-full"
        contentClassName="flex flex-col h-full"
        aria-label={`Inspect ${project.title}`}
      >
        {/* Clean Inset Screenshot Frame */}
        <div className="p-2.5 pb-0">
          <div className={`relative w-full rounded-xl overflow-hidden bg-muted/60 border border-border/70 dark:border-white/[0.08] ${project.widescreen ? "aspect-video" : "aspect-[16/10]"}`}>
            <ProjectCover project={project} />
          </div>
        </div>

        {/* Card Body */}
        <div className="flex-1 px-4 sm:px-5 pt-4 pb-4 flex flex-col justify-between gap-4">
          <div>
            {/* Metadata Row */}
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-mono text-sky-600 dark:text-sky-400/90 truncate">
                {project.subtitle}
              </span>
              {project.githubUrl ? (
                <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted/70 dark:bg-white/[0.05] border border-border/60 dark:border-white/[0.07] text-[11px] font-mono text-muted-foreground tabular-nums">
                  <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                  <span>{starsCount ?? "—"}</span>
                </span>
              ) : null}
            </div>

            {/* Title */}
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-[17px] font-semibold tracking-tight text-foreground group-hover/card:text-sky-600 dark:group-hover/card:text-sky-400 transition-colors truncate">
                {project.title}
              </h3>
              <ArrowUpRight
                className="size-4 shrink-0 text-muted-foreground/50 group-hover/card:text-foreground group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 transition-all duration-200"
                aria-hidden="true"
              />
            </div>

            {/* Description */}
            <p className="text-xs sm:text-[13px] text-muted-foreground mt-1.5 leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Single-Row Compact Tech Pills */}
          <div className="flex items-center gap-1.5 overflow-hidden">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono bg-muted/60 dark:bg-white/[0.04] border border-border/60 dark:border-white/[0.07] text-foreground/85 whitespace-nowrap shrink-0"
              >
                <TechIcon name={tag} className="size-2.5 shrink-0" />
                <span>{tag}</span>
              </span>
            ))}
            {overflowCount > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono text-muted-foreground whitespace-nowrap shrink-0">
                +{overflowCount}
              </span>
            )}
          </div>
        </div>

        {/* Balanced Split Action Footer */}
        <div
          className="grid grid-cols-2 border-t border-border/60 dark:border-white/[0.07] bg-muted/25 dark:bg-white/[0.015] divide-x divide-border/60 dark:divide-white/[0.07]"
          onClick={(e) => e.stopPropagation()}
        >
          {project.githubUrl ? (
            <Link
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium text-foreground/90 hover:text-foreground hover:bg-muted/60 dark:hover:bg-white/[0.05] transition-colors"
            >
              <GithubIcon className="size-3.5" />
              <span>Source</span>
            </Link>
          ) : (
            <span className="inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="size-3.5" aria-hidden="true" />
              Private repo
            </span>
          )}

          {hasValidDemo ? (
            <Link
              href={project.liveUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 py-2.5 px-3 text-xs font-medium text-sky-600 dark:text-sky-400 hover:bg-sky-500/10 transition-colors"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span
              className="inline-flex items-center justify-center gap-1 py-2.5 px-3 text-xs font-mono text-muted-foreground/50 select-none"
              title="No live deployment"
            >
              <span>Local / Repo</span>
            </span>
          )}
        </div>
      </SpotlightCard>
    </motion.div>
  )
}

interface ProjectDetailModalProps {
  project: ProjectItem | null
  starsCount: number | undefined
  onClose: () => void
}

export function ProjectDetailModal({
  project,
  starsCount,
  onClose,
}: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return
    document.body.style.overflow = "hidden"
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [project, onClose])

  const hasValidDemo = Boolean(
    project?.liveUrl && project.liveUrl !== "#" && project.liveUrl.trim() !== ""
  )

  return (
    <AnimatePresence>
      {project && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-w-3xl w-full max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-card border border-border dark:border-white/12 shadow-2xl z-10"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-border/70 bg-card/80 backdrop-blur-sm shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                  Project Overview
                </span>
                <span className="text-xs text-muted-foreground hidden sm:inline">
                  ESC to close
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 [scrollbar-width:thin]">
              <div className={`relative w-full rounded-xl overflow-hidden bg-muted border border-border/80 ${project.widescreen ? "aspect-video" : "aspect-[16/10]"}`}>
                <ProjectCover project={project} />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm text-sky-600 dark:text-sky-400 font-mono">
                    {project.subtitle}
                  </p>
                  {project.githubUrl ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-muted/70 dark:bg-white/[0.06] border border-border/70 text-xs font-mono text-foreground tabular-nums">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <span>{starsCount ?? "—"} {starsCount === 1 ? "star" : "stars"}</span>
                    </div>
                  ) : null}
                </div>

                <h3
                  id="project-modal-title"
                  className="text-xl sm:text-2xl font-bold tracking-tight text-foreground"
                >
                  {project.title}
                </h3>

                <div className="pt-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Overview
                  </h4>
                  <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-line">
                    {project.description}
                  </p>
                </div>
              </div>

              {project.challenges.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Problems I tackled
                  </h4>
                  <dl className="space-y-4 text-sm leading-relaxed">
                    {project.challenges.map(({ problem, solution }) => (
                      <div key={problem} className="border-l-2 border-sky-500/40 pl-3">
                        <dt className="font-semibold text-foreground">{problem}</dt>
                        <dd className="mt-1 text-foreground/85">{solution}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Technologies & Tools
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-muted/60 dark:bg-white/[0.06] border border-border/70 text-foreground"
                    >
                      <TechIcon name={tag} className="size-3 shrink-0" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 sm:px-6 py-4 border-t border-border/70 bg-card/80 backdrop-blur-sm flex items-center justify-end gap-3 shrink-0">
              {project.githubUrl ? (
                <Link
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium bg-foreground text-background hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  <GithubIcon className="size-4" />
                  <span>View Repository</span>
                </Link>
              ) : (
                <span className="inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <Lock className="size-3.5" aria-hidden="true" />
                  Private repo
                </span>
              )}

              {hasValidDemo ? (
                <Link
                  href={project.liveUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border border-border/80 bg-background hover:bg-muted dark:hover:bg-white/10 text-foreground transition-all"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border border-border/40 text-muted-foreground/45 bg-muted/20 cursor-not-allowed select-none"
                >
                  <span>Demo Unavailable</span>
                  <ArrowUpRight className="size-3.5 opacity-40" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
