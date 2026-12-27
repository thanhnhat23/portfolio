"use client"

import { useEffect, useState } from "react"
import { Clock3 } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { SpotlightCard } from "@/components/ui/spotlight-card"

type Stats = {
  total: string
  range: string
  languages: { name: string; text: string; percent: number }[]
}

const colors = ["bg-sky-500", "bg-amber-400", "bg-violet-400", "bg-emerald-500", "bg-orange-400", "bg-pink-400"]

export function WakaTimeCard() {
  const [stats, setStats] = useState<Stats | null>(null)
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
  return (
    <SpotlightCard contentClassName="p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 text-sm font-semibold">
          <Clock3 className="size-4 text-sky-500" aria-hidden="true" />
          WakaTime
        </h4>
        <span className="text-xs font-mono text-muted-foreground">
          {stats.total} · {stats.range}
        </span>
      </div>
      <motion.div
        aria-hidden="true"
        className="my-4 flex h-2 origin-left overflow-hidden rounded-full bg-muted"
        initial={reducedMotion ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {stats.languages.map(({ name, percent }, i) => (
          <span key={name} className={colors[i]} style={{ width: percent + "%" }} />
        ))}
      </motion.div>
      <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {stats.languages.map(({ name, text, percent }, i) => (
          <li key={name} className="flex items-center gap-2 text-xs" title={percent + "%"}>
            <span className={`size-2 shrink-0 rounded-full ${colors[i]}`} />
            <span className="truncate">{name}</span>
            <span className="ml-auto shrink-0 font-mono text-muted-foreground">{text}</span>
          </li>
        ))}
      </ul>
    </SpotlightCard>
  )
}
