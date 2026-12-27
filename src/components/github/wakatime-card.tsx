"use client"

import { useEffect, useState } from "react"
import { ChevronDown, Clock3 } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { SpotlightCard } from "@/components/ui/spotlight-card"

const views = ["languages", "editors", "activities"] as const
type View = typeof views[number]
type Entry = { name: string; text: string; percent: number }
type Stats = { total: string; range: string } & Record<View, Entry[]>

const colors = [
  "bg-sky-500", "bg-amber-400", "bg-violet-400", "bg-emerald-500",
  "bg-orange-400", "bg-pink-400", "bg-cyan-400", "bg-slate-400",
  "bg-indigo-500", "bg-lime-500", "bg-teal-500", "bg-rose-500",
]

export function WakaTimeCard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [view, setView] = useState<View>("languages")
  const [expanded, setExpanded] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const controller = new AbortController()
    fetch("/api/wakatime", { signal: controller.signal })
      .then(res => res.ok ? res.json() : null)
      .then(setStats)
      .catch(() => null)
    return () => controller.abort()
  }, [])

  if (!stats) return null
  const items = stats[view]
  const visible = expanded ? items : items.slice(0, colors.length)

  return (
    <section id="wakatime" aria-labelledby="wakatime-title" className="mb-12 scroll-mt-24">
      <SpotlightCard contentClassName="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="wakatime-title" className="flex items-center gap-2 text-xl font-bold tracking-tight">
              <Clock3 className="size-5 text-sky-500" aria-hidden="true" />
              WakaTime
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-mono text-foreground">{stats.total}</span> · {stats.range}
            </p>
          </div>
          <div role="group" aria-label="Group time by" className="inline-flex rounded-xl bg-muted p-1">
            {views.filter(key => stats[key].length > 0).map(key => (
              <button
                key={key}
                type="button"
                aria-pressed={key === view}
                onClick={() => { setView(key); setExpanded(false) }}
                className="cursor-pointer rounded-lg px-2 py-2 text-xs font-medium capitalize text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm sm:px-4"
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        <motion.div
          key={view}
          aria-hidden="true"
          className="my-6 flex h-2.5 origin-left overflow-hidden rounded-full bg-muted"
          initial={reducedMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          {items.map(({ name, percent }, i) => (
            <span key={name} className={colors[i % colors.length]} style={{ width: percent + "%" }} />
          ))}
        </motion.div>
        <ul id="wakatime-list" aria-label={view}
          className={`grid gap-x-8 gap-y-3 md:grid-cols-2 xl:grid-cols-3 ${expanded ? "max-h-96 overflow-y-auto pr-3" : ""}`}>
          {visible.map(({ name, text, percent }, i) => (
            <li key={name} className="flex items-center gap-2 text-xs">
              <span className={`size-2 shrink-0 rounded-full ${colors[i % colors.length]}`} />
              <span className="truncate font-medium" title={name}>{name}</span>
              <span className="ml-auto shrink-0 font-mono text-muted-foreground">{text}</span>
              <span className="w-14 shrink-0 text-right font-mono">{percent}%</span>
            </li>
          ))}
        </ul>
        {items.length > colors.length && (
          <button type="button" aria-expanded={expanded} aria-controls="wakatime-list"
            onClick={() => setExpanded(value => !value)}
            className="mx-auto mt-5 flex cursor-pointer items-center gap-1 py-1 text-xs font-medium text-muted-foreground hover:text-foreground">
            {expanded ? "Show less" : `Show all ${items.length} ${view}`}
            <ChevronDown aria-hidden="true" className={`size-4 motion-safe:transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        )}
      </SpotlightCard>
    </section>
  )
}
