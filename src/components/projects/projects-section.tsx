"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ArrowRight, FolderGit2 } from "lucide-react"
import { GsapMagnetic } from "@/components/ui/gsap-magnetic"
import {
  ProjectCard,
  ProjectDetailModal,
  useLiveProjectStars,
  getProjectStars,
  type ProjectItem,
} from "@/components/projects/project-card"

interface ProjectsSectionProps {
  projects: ProjectItem[]
  totalCount?: number
}

export function ProjectsSection({ projects, totalCount }: ProjectsSectionProps) {
  const liveStars = useLiveProjectStars()
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null)

  const displayedProjects = projects.slice(0, 6)
  const badgeCount = totalCount ?? projects.length

  return (
    <section id="projects" className="relative py-12 sm:py-14 border-t border-border/60 scroll-mt-24">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="flex items-center gap-3 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            <FolderGit2 className="size-7 text-foreground/90" aria-hidden="true" />
            <span>Selected Projects</span>
          </h2>
        </div>

        <GsapMagnetic strength={0.2}>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-border/80 dark:border-white/12 bg-background hover:bg-muted dark:hover:bg-white/[0.06] text-foreground transition-all shadow-xs group self-start sm:self-auto"
          >
            <span>More Projects</span>
            <span className="px-1.5 py-0.5 rounded-full bg-muted dark:bg-white/10 text-[10px] font-mono tabular-nums text-muted-foreground group-hover:text-foreground transition-colors">
              {badgeCount}
            </span>
            <ArrowRight
              className="size-3.5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all"
              aria-hidden="true"
            />
          </Link>
        </GsapMagnetic>
      </div>

      {/* Project Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedProjects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            starsCount={getProjectStars(project, liveStars)}
            index={index}
            onInspect={setActiveProject}
          />
        ))}
      </div>

      {/* Project Detail Modal */}
      <ProjectDetailModal
        project={activeProject}
        starsCount={activeProject ? getProjectStars(activeProject, liveStars) : 0}
        onClose={() => setActiveProject(null)}
      />
    </section>
  )
}
