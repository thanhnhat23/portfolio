"use client"

import { useState } from "react"
import Image from "next/image"
import { motion } from "motion/react"
import { Calendar, MapPin, GraduationCap, Users, ChevronDown, ChevronUp } from "lucide-react"
import { SpotlightCard } from "@/components/ui/spotlight-card"

interface EducationItem {
  id: string
  period: string
  degree: string
  institution: string
  location: string
  bullets: string[]
}

interface EventItem {
  id: string
  period: string
  title: string
  role: string
  location: string
  image?: string
  description: string
}

interface EduEventsSectionProps {
  education: EducationItem[]
  events: EventItem[]
}

export function EduEventsSection({ education, events }: EduEventsSectionProps) {
  const [showAllEvents, setShowAllEvents] = useState(false)
  const displayedEvents = showAllEvents ? events : events.slice(0, 3)
  const isSingleEdu = education.length === 1

  return (
    <div className="border-t border-border/60 py-12 sm:py-14 space-y-16">
      {/* Education Section */}
      <section id="education" className="relative">
        <div className="mb-8">
          <h2 className="flex items-center gap-3 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            <GraduationCap className="size-7 text-foreground/90" aria-hidden="true" />
            <span>Education</span>
          </h2>
        </div>

        <div className={isSingleEdu ? "grid grid-cols-1" : "grid grid-cols-1 md:grid-cols-2 gap-6"}>
          {education.map((edu, idx) => (
            <motion.div
              key={edu.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.35, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <SpotlightCard contentClassName="p-6 sm:p-7">
                <div
                  className={
                    isSingleEdu
                      ? "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                      : "flex flex-col gap-4"
                  }
                >
                  <div className={isSingleEdu ? "lg:col-span-5" : ""}>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground font-mono mb-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-muted/70 dark:bg-white/[0.06] border border-border/70 text-foreground/90">
                        <Calendar className="size-3 text-sky-500" aria-hidden="true" />
                        <span>{edu.period}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" aria-hidden="true" />
                        <span>{edu.location}</span>
                      </span>
                    </div>

                    <h3 className="font-semibold text-lg sm:text-xl text-foreground tracking-tight group-hover/card:text-sky-600 dark:group-hover/card:text-sky-400 transition-colors">
                      {edu.degree}
                    </h3>
                    <p className="text-sm font-medium text-muted-foreground mt-1">
                      {edu.institution}
                    </p>
                  </div>

                  <div
                    className={
                      isSingleEdu
                        ? "lg:col-span-7 lg:border-l lg:border-border/60 lg:dark:border-white/[0.06] lg:pl-6"
                        : ""
                    }
                  >
                    <ul className="space-y-2.5 text-xs sm:text-sm text-foreground/80 dark:text-zinc-300">
                      {edu.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="size-1.5 rounded-full bg-sky-500/80 shrink-0 mt-2" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Events & Hackathons Section */}
      <section id="events" className="relative border-t border-border/60 pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="flex items-center gap-3 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              <Users className="size-7 text-foreground/90" aria-hidden="true" />
              <span>Events & Community</span>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5">
              Hackathons, developer summits, and Web3/engineering community gatherings.
            </p>
          </div>

          {events.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllEvents(!showAllEvents)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-border/80 bg-background hover:bg-muted dark:hover:bg-white/5 text-foreground transition-all shadow-xs cursor-pointer self-start sm:self-auto"
            >
              <Users className="size-3.5 text-sky-500" aria-hidden="true" />
              <span>
                {showAllEvents ? "Show Featured (3)" : `Show All Events (${events.length})`}
              </span>
              {showAllEvents ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayedEvents.map((ev, idx) => (
            <motion.div
              key={ev.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{
                duration: 0.35,
                delay: (idx % 3) * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-full"
            >
              <SpotlightCard className="h-full" contentClassName="flex flex-col h-full">
                {/* Clean Inset Photo Frame (no text overlaid on image) */}
                {ev.image && (
                  <div className="p-2.5 pb-0">
                    <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-muted/60 border border-border/70 dark:border-white/[0.08]">
                      <Image
                        src={ev.image}
                        alt={ev.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.03]"
                      />
                    </div>
                  </div>
                )}

                <div className="flex-1 px-4 sm:px-5 pt-4 pb-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground font-mono mb-2">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="size-3 text-sky-500 shrink-0" aria-hidden="true" />
                        <span className="truncate">{ev.location}</span>
                      </span>
                      <span className="shrink-0 tabular-nums">{ev.period}</span>
                    </div>

                    <h3 className="font-semibold text-sm sm:text-base text-foreground leading-snug group-hover/card:text-sky-600 dark:group-hover/card:text-sky-400 transition-colors">
                      {ev.title}
                    </h3>

                    {ev.description && ev.description.trim() !== "" && (
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 mt-2">
                        {ev.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-border/60 dark:border-white/[0.06]">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                      {ev.role}
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
