"use client"

import { useState } from "react"
import { Marquee } from "@/components/ui/marquee"
import { TechIcon } from "@/components/ui/tech-icons"
import { LayoutGrid, ChevronRight, Cpu } from "lucide-react"
import { motion, AnimatePresence } from "motion/react"

interface TechItem {
  name: string
  icon: string
}

interface TechMarqueeProps {
  technologies: {
    row1: TechItem[]
    row2: TechItem[]
    row3: TechItem[]
  }
}

export function TechMarquee({ technologies }: TechMarqueeProps) {
  const [showAllModal, setShowAllModal] = useState(false)
  const allTechs = [...technologies.row1, ...technologies.row2, ...technologies.row3]

  return (
    <section id="technologies" className="relative py-10 border-t border-border/50 overflow-hidden">
      {/* Section Header matching Screenshot 2 */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="flex items-center gap-3 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          <Cpu size={32} />
          Technologies
        </h2>

        {/* View All button on top right matching screenshot */}
        <button
          onClick={() => setShowAllModal(true)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group cursor-pointer"
        >
          <LayoutGrid className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
          <span>View All</span>
          <ChevronRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* 3-Row Marquee Container */}
      <div className="relative flex flex-col -mx-4 sm:-mx-6 lg:-mx-8">
        {/* Left & Right subtle gradient fade edges */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-linear-to-r from-background to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-linear-to-l from-background to-transparent z-10" />

        {/* Row 1 */}
        <Marquee pauseOnHover repeat={2} className="[--duration:32s] [--gap:0.75rem]">
          {technologies.row1.map((item, i) => (
            <TechPill key={`r1-${item.name}-${i}`} item={item} />
          ))}
        </Marquee>

        {/* Row 2 (Reversed) */}
        <Marquee reverse pauseOnHover repeat={2} className="[--duration:36s] [--gap:0.75rem]">
          {technologies.row2.map((item, i) => (
            <TechPill key={`r2-${item.name}-${i}`} item={item} />
          ))}
        </Marquee>

        {/* Row 3 */}
        <Marquee pauseOnHover repeat={2} className="[--duration:34s] [--gap:0.75rem]">
          {technologies.row3.map((item, i) => (
            <TechPill key={`r3-${item.name}-${i}`} item={item} />
          ))}
        </Marquee>
      </div>

      {/* View All Modal */}
      <AnimatePresence>
        {showAllModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAllModal(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl max-h-[80vh] overflow-y-auto bg-background dark:bg-zinc-900 border border-border rounded-2xl p-6 sm:p-8 shadow-2xl z-10"
            >
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="size-5 text-primary" />
                  <h3 className="text-xl font-bold text-foreground">Tech Universe</h3>
                </div>
                <button
                  onClick={() => setShowAllModal(false)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {allTechs.map((tech, idx) => (
                  <div
                    key={`all-${tech.name}-${idx}`}
                    className="flex items-center gap-2.5 p-3 rounded-xl border border-border/70 dark:border-white/10 bg-muted/30 dark:bg-white/5 hover:border-primary/40 transition-colors"
                  >
                    <TechIcon name={tech.icon || tech.name} className="size-4 shrink-0" />
                    <span className="text-xs font-medium text-foreground truncate">{tech.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}

function TechPill({ item }: { item: TechItem }) {
  return (
    <div
      className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-zinc-100/90 dark:bg-zinc-900/90 border border-zinc-300 dark:border-zinc-800/90 hover:border-primary/50 dark:hover:border-zinc-600 hover:scale-105 transition-all duration-200 select-none shadow-xs group"
    >
      <TechIcon name={item.icon || item.name} className="size-4 shrink-0 transition-transform group-hover:scale-110" />
      <span className="text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200 whitespace-nowrap">
        {item.name}
      </span>
    </div>
  )
}
