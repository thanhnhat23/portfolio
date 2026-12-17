"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "motion/react"
import { ExternalLink, X, ZoomIn, ShieldCheck, ChevronDown, ChevronUp, Calendar } from "lucide-react"
import { GsapMagnetic } from "@/components/ui/gsap-magnetic"
import { GsapScrollLine } from "@/components/ui/gsap-scroll-line"
import { SpotlightCard } from "@/components/ui/spotlight-card"

interface CertificationItem {
  id: string
  period: string
  title: string
  issuer: string
  location: string
  image?: string
  bullets: string[]
  url?: string
}

interface CertSectionProps {
  certifications: CertificationItem[]
}

export function CertSection({ certifications }: CertSectionProps) {
  const [activePreview, setActivePreview] = useState<CertificationItem | null>(null)
  const [showAll, setShowAll] = useState(false)
  const initialDisplayCount = 2
  const displayedCertifications = showAll ? certifications : certifications.slice(0, initialDisplayCount)

  useEffect(() => {
    if (!activePreview) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePreview(null)
    }
    window.addEventListener("keydown", handleKeyDown)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [activePreview])

  useEffect(() => {
    const t = setTimeout(() => {
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        ScrollTrigger.refresh()
      })
    }, 150)
    return () => clearTimeout(t)
  }, [showAll])

  return (
    <section id="certifications" className="relative py-12 sm:py-14 border-t border-border/60">
      {/* Section Header */}
      <div className="mb-8">
        <h2 className="flex items-center gap-3 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          <ShieldCheck className="size-7 text-foreground/90" aria-hidden="true" />
          <span>Certifications & Awards</span>
        </h2>
      </div>

      {/* Timeline Container */}
      <div className="relative pl-6 sm:pl-9 ml-2 sm:ml-3 flex flex-col gap-6">
        <GsapScrollLine className="left-0" />

        {displayedCertifications.map((cert, index) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative group"
          >
            {/* Timeline Dot Node */}
            <div className="absolute -left-[31px] sm:-left-[43px] top-6 flex items-center justify-center z-10">
              <div className="size-3.5 rounded-full bg-background ring-4 ring-background border-2 border-foreground/70 group-hover:border-sky-500 group-hover:scale-125 transition-all duration-300" />
            </div>

            {/* Balanced 2-Column Split Card */}
            <SpotlightCard contentClassName="flex flex-col md:flex-row">
              {/* Left Content Column */}
              <div className="flex-1 min-w-0 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-muted/70 dark:bg-white/[0.06] border border-border/70 text-foreground/90">
                      <Calendar className="size-3 text-sky-500" aria-hidden="true" />
                      <span>{cert.period}</span>
                    </span>
                    {cert.location && !cert.location.toLowerCase().includes("none") && (
                      <span className="text-[11px] font-mono text-muted-foreground truncate">
                        {cert.location}
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-2">
                    <h3 className="text-base sm:text-lg font-semibold text-foreground tracking-tight leading-snug group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                      {cert.title}
                    </h3>
                    {cert.url && (
                      <Link
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-foreground transition-colors p-1 inline-flex shrink-0"
                        title="Verify Certificate"
                      >
                        <ExternalLink className="size-4" />
                      </Link>
                    )}
                  </div>

                  <p className="text-sm font-medium text-muted-foreground mt-1">
                    {cert.issuer}
                  </p>
                </div>

                {/* Bullet Points */}
                <ul className="mt-4 pt-4 border-t border-border/60 dark:border-white/[0.06] space-y-2">
                  {cert.bullets.map((bullet, bIndex) => (
                    <li
                      key={bIndex}
                      className="relative pl-4 text-xs sm:text-[13px] text-foreground/80 dark:text-zinc-300 leading-relaxed before:content-[''] before:absolute before:left-0 before:top-[0.6em] before:size-1.5 before:rounded-full before:bg-sky-500/70"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right Dedicated Matted Certificate Preview Column */}
              {cert.image && (
                <div className="md:w-72 lg:w-80 shrink-0 border-t md:border-t-0 md:border-l border-border/60 dark:border-white/[0.07] bg-muted/25 dark:bg-white/[0.015] p-4 sm:p-5 flex flex-col justify-center">
                  <button
                    type="button"
                    onClick={() => setActivePreview(cert)}
                    className="group/thumb w-full flex flex-col gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                    aria-label={`View ${cert.title} certificate`}
                  >
                    <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-border/80 dark:border-white/10 bg-zinc-100 dark:bg-zinc-950/80 p-1.5 shadow-xs group-hover/thumb:border-foreground/30 transition-colors">
                      <div className="relative size-full rounded-lg overflow-hidden">
                        <Image
                          src={cert.image}
                          alt={cert.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 320px"
                          className="object-contain transition-transform duration-500 ease-out group-hover/thumb:scale-[1.03]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-1 text-[11px] font-mono text-muted-foreground group-hover/thumb:text-foreground transition-colors">
                      <span>Preview credential</span>
                      <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400">
                        <ZoomIn className="size-3.5" aria-hidden="true" />
                        <span>Enlarge</span>
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </SpotlightCard>
          </motion.div>
        ))}
      </div>

      {/* View All / Collapse Button */}
      {certifications.length > initialDisplayCount && (
        <div className="mt-8 pl-6 sm:pl-9 ml-2 sm:ml-3">
          <GsapMagnetic strength={0.22}>
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-border/80 bg-background hover:bg-muted dark:hover:bg-white/5 text-foreground transition-all shadow-xs group cursor-pointer"
            >
              <span>
                {showAll
                  ? "Collapse Certifications"
                  : `View All Certifications (${certifications.length})`}
              </span>
              {showAll ? (
                <ChevronUp className="size-3.5 transition-transform group-hover:-translate-y-0.5" />
              ) : (
                <ChevronDown className="size-3.5 transition-transform group-hover:translate-y-0.5" />
              )}
            </button>
          </GsapMagnetic>
        </div>
      )}

      {/* Full Certificate Lightbox Modal */}
      <AnimatePresence>
        {activePreview && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePreview.title}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePreview(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="relative w-fit max-w-[95vw] sm:max-w-4xl max-h-[92vh] flex flex-col rounded-2xl overflow-hidden bg-card border border-border shadow-2xl z-10 p-4 sm:p-6 min-w-[280px] sm:min-w-[400px]"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-border shrink-0">
                <div className="min-w-0 pr-3">
                  <h3 className="font-bold text-base sm:text-lg text-foreground truncate">
                    {activePreview.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {activePreview.issuer} • {activePreview.period}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  aria-label="Close certificate preview"
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted shrink-0 transition-colors cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </div>

              {activePreview.image && (
                <div className="relative flex items-center justify-center overflow-hidden rounded-xl bg-zinc-950/5 dark:bg-zinc-950/40 border border-border/70 p-1 sm:p-2 max-h-[76vh]">
                  <Image
                    src={activePreview.image}
                    alt={activePreview.title}
                    width={1600}
                    height={1600}
                    priority
                    sizes="(max-width: 768px) 95vw, 1200px"
                    className="w-auto h-auto max-w-full max-h-[70vh] sm:max-h-[73vh] object-contain rounded-lg shadow-sm"
                  />
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
