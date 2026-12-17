"use client"

import { useState } from "react"
import { ArrowUpRight, BriefcaseBusiness, ChevronDown } from "lucide-react"
import { GsapScrollLine } from "@/components/ui/gsap-scroll-line"
import { SpotlightCard } from "@/components/ui/spotlight-card"

interface ExperienceItem {
  id: string
  area: string
  title: string
  summary: string
  examples: {
    project: string
    context: string
    problem: string
    decision: string
  }[]
  sources: { label: string; url: string }[]
}

const initialCount = 2

export function ExperienceSection({ experiences }: { experiences: ExperienceItem[] }) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? experiences : experiences.slice(0, initialCount)

  return (
    <section id="experience" className="relative scroll-mt-24 border-t border-border/60 py-12 sm:py-14">
      <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl">
        <BriefcaseBusiness className="size-7" aria-hidden="true" />
        Engineering Experience
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        In 2024, I built small tools for resizing photos and organizing files.
        In 2025, I worked on publishing and server monitoring. By 2026, I was
        testing how shared systems behave when requests overlap, services stall,
        or a model makes an uncertain prediction.
      </p>

      <div id="experience-timeline" className="relative mt-8 ml-2 flex flex-col gap-6 sm:ml-3 sm:gap-7">
        <GsapScrollLine />
        {visible.map((exp) => (
          <article key={exp.id} className="group relative pl-6 sm:pl-9">
            <span
              aria-hidden="true"
              className="absolute top-6 left-0 flex w-[2px] justify-center"
            >
              <span className="size-3.5 shrink-0 rounded-full border-2 border-foreground/70 bg-background ring-4 ring-background transition-colors group-hover:border-sky-500" />
            </span>
            <SpotlightCard contentClassName="p-5 sm:p-6">
              <span className="inline-flex items-center rounded-full border border-border/70 bg-muted/70 px-2.5 py-1 font-mono text-[11px] font-medium text-sky-700 dark:bg-white/5 dark:text-sky-400">
                {exp.area}
              </span>
              <h3 className="mt-3 text-lg font-bold tracking-tight transition-colors group-hover:text-sky-600 sm:text-xl dark:group-hover:text-sky-400">
                {exp.title}
              </h3>
              <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-muted-foreground">
                {exp.summary}
              </p>
              <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:gap-9">
                {exp.examples.map((example) => (
                  <section key={example.project} className="border-t border-border/60 pt-4">
                    <h4 className="font-semibold text-foreground">{example.project}</h4>
                    <p className="mt-1 text-sm text-sky-700 dark:text-sky-400">{example.context}</p>
                    <div className="mt-3 space-y-3 text-sm leading-relaxed text-foreground/85">
                      <p>{example.problem}</p>
                      <p>{example.decision}</p>
                    </div>
                  </section>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-border/60 pt-4">
                {exp.sources.map(({ label, url }) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/60 px-2.5 py-1 font-mono text-xs text-foreground/85 hover:text-sky-600 dark:bg-white/5 dark:hover:text-sky-400"
                  >
                    {label}
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </a>
                ))}
              </div>
            </SpotlightCard>
          </article>
        ))}
      </div>
      {experiences.length > initialCount && (
        <button
          type="button"
          aria-controls="experience-timeline"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-8 ml-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border/80 bg-background px-4 py-2 text-xs font-medium shadow-xs transition-colors hover:bg-muted sm:ml-12"
        >
          {expanded ? "Collapse timeline" : `View all experience (${experiences.length})`}
          <ChevronDown aria-hidden="true" className={`size-3.5 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>
      )}
    </section>
  )
}
