"use client"

import { useEffect, useState } from "react"
import { ChevronDown, Clock3 } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { SpotlightCard } from "@/components/ui/spotlight-card"

const views = ["languages", "editors", "activities", "other"] as const
type View = typeof views[number]
type Entry = { name: string; text: string; percent: number }
type Stats = { total: string; range: string } & Record<View, Entry[]>

const previewCount = 6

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
  const maxShare = Math.max(...items.map(item => item.percent), 0.01)
  const visible = expanded ? items : items.slice(0, previewCount)

  return (
    <section id="wakatime" aria-labelledby="wakatime-title" className="mb-12 scroll-mt-24">
      <SpotlightCard contentClassName="p-3 min-[380px]:p-5 sm:p-7">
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
          <div role="group" aria-label="Group time by" className="grid w-full grid-cols-2 min-[380px]:flex min-[380px]:justify-between rounded-xl bg-muted p-1 sm:w-auto">
            {views.filter(key => stats[key]?.length > 0).map(key => (
              <button
                key={key}
                type="button"
                aria-pressed={key === view}
                onClick={() => { setView(key); setExpanded(false) }}
                className="cursor-pointer rounded-lg px-1.5 py-2 text-xs font-medium capitalize text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm sm:px-4"
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        <table id="wakatime-list" className="mt-5 w-full table-fixed text-left text-xs sm:text-sm">
          <caption className="sr-only">{view} by time spent, percentage of all tracked time</caption>
          <thead className="text-xs text-muted-foreground">
            <tr className="border-b border-border/70">
              <th scope="col" className="pb-2 font-medium capitalize">{view === "other" ? "Other files & tools" : view}</th>
              <th scope="col" className="w-20 pb-2 text-right font-medium sm:w-32">Time</th>
              <th scope="col" className="w-16 pb-2 text-right font-medium sm:w-24">Share</th>
            </tr>
          </thead>
          <tbody key={view} className="divide-y divide-border/50">
            {visible.map(({ name, text, percent }) => (
              <tr key={name} className="transition-colors hover:bg-muted/40">
                <th scope="row" className="py-3 pr-2 font-medium sm:pr-6">
                  <div className="grid items-center gap-1.5 sm:grid-cols-[10rem_1fr] sm:gap-5">
                    <span className="wrap-anywhere">{name}</span>
                    <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-muted sm:h-1.5">
                      <motion.div
                        className="h-full origin-left rounded-full bg-sky-500"
                        style={{ width: (percent / maxShare) * 100 + "%" }}
                        initial={reducedMotion ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                </th>
                <td className="text-right font-mono tabular-nums">
                  {text.replace(/ hrs?/, "h").replace(/ mins?/, "m").replace(/ secs?/, "s")}
                </td>
                <td className="text-right font-mono tabular-nums text-muted-foreground">{percent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length > previewCount && (
          <button type="button" aria-expanded={expanded} aria-controls="wakatime-list"
            onClick={() => setExpanded(value => !value)}
            className="mx-auto mt-3 flex cursor-pointer items-center gap-1 py-2 text-xs font-medium text-muted-foreground hover:text-foreground">
            {expanded ? "Show less" : `Show all ${items.length} ${view === "other" ? "items" : view}`}
            <ChevronDown aria-hidden="true" className={`size-4 motion-safe:transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>
        )}
      </SpotlightCard>
    </section>
  )
}
