"use client"

import { useState, useEffect, useCallback } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { motion, AnimatePresence } from "motion/react"
import { Marquee } from "@/components/ui/marquee"
import {
  X,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Film,
  ZoomIn,
  DoorOpen,
  Camera,
  Coffee,
  Compass,
  Gamepad2,
  Sparkles,
} from "lucide-react"

interface PhotoItem {
  id: string
  category?: string
  title: string
  caption: string
  image: string
}

interface OutsideSectionProps {
  outside: {
    title: string
    description: string
    badges: string[]
    photos: PhotoItem[]
  }
}

const CATEGORIES = [
  { key: "all", label: "All Moments", Icon: Sparkles },
  { key: "photography", label: "Photography", Icon: Camera },
  { key: "travel", label: "Travel", Icon: Compass },
  { key: "coffee", label: "Cats & Cafe", Icon: Coffee },
  { key: "gaming", label: "Chill & Hobby", Icon: Gamepad2 },
]

export function OutsideSection({ outside }: OutsideSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [viewMode, setViewMode] = useState<"marquee" | "grid">("marquee")
  const [activePhoto, setActivePhoto] = useState<PhotoItem | null>(null)

  const filteredPhotos = outside.photos.filter((p) =>
    selectedCategory === "all" ? true : p.category === selectedCategory
  )

  const openLightbox = (photo: PhotoItem) => {
    setActivePhoto(photo)
  }

  const navigatePhoto = useCallback(
    (direction: "next" | "prev") => {
      if (!activePhoto) return
      const currentIndex = outside.photos.findIndex((p) => p.id === activePhoto.id)
      if (currentIndex === -1) return

      let nextIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1
      if (nextIndex >= outside.photos.length) nextIndex = 0
      if (nextIndex < 0) nextIndex = outside.photos.length - 1

      setActivePhoto(outside.photos[nextIndex])
    },
    [activePhoto, outside.photos]
  )

  // Keyboard navigation & scroll lock for Lightbox
  useEffect(() => {
    if (!activePhoto) return
    document.body.style.overflow = "hidden"

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePhoto(null)
      else if (e.key === "ArrowRight") navigatePhoto("next")
      else if (e.key === "ArrowLeft") navigatePhoto("prev")
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [activePhoto, navigatePhoto])

  return (
    <section id="outside" className="relative py-12 sm:py-14 border-t border-border/60">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <h2 className="flex items-center gap-3 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            <DoorOpen className="size-7 text-foreground/90" aria-hidden="true" />
            <span>{outside.title}</span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
            {outside.description}
          </p>
        </div>

        {/* Grid vs Film Reel */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/50 dark:bg-white/[0.05] border border-border/70 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("marquee")}
            aria-pressed={viewMode === "marquee"}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "marquee"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Film className="size-3.5" aria-hidden="true" />
            <span>Reel Stream</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-pressed={viewMode === "grid"}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "grid"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutGrid className="size-3.5" aria-hidden="true" />
            <span>Grid ({filteredPhotos.length})</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills (Vector Icons, No Emojis) */}
      {viewMode === "grid" && (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 [scrollbar-width:none]">
          {CATEGORIES.map(({ key, label, Icon }) => {
            const isSelected = selectedCategory === key
            return (
              <button
                type="button"
                key={key}
                onClick={() => setSelectedCategory(key)}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? "bg-foreground text-background shadow-xs"
                    : "bg-muted/50 dark:bg-white/[0.05] border border-border/70 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* View Mode: Grid or Reel Stream */}
      {viewMode === "grid" ? (
        <div
          key={`grid-${selectedCategory}`}
          style={{ gap: "1.5rem" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredPhotos.map((photo) => (
            <button
              type="button"
              key={photo.id}
              onClick={() => openLightbox(photo)}
              className="group relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-border/80 dark:border-white/[0.08] bg-muted cursor-pointer shadow-xs hover:shadow-xl hover:-translate-y-0.5 hover:border-foreground/20 dark:hover:border-white/20 transition-all duration-300 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Image
                src={photo.image}
                alt={photo.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent" />

              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="inline-flex p-1.5 rounded-full bg-black/65 text-white backdrop-blur-xs border border-white/15">
                  <ZoomIn className="size-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4 flex flex-col justify-end text-white">
                <h4 className="font-semibold text-xs sm:text-sm tracking-tight text-white line-clamp-1">
                  {photo.title}
                </h4>
                <p className="text-[11px] text-zinc-300 mt-0.5 line-clamp-2 leading-snug font-normal">
                  {photo.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="relative -mx-4 sm:-mx-6 lg:-mx-8 overflow-hidden py-2 space-y-4">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 bg-linear-to-r from-background to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 bg-linear-to-l from-background to-transparent z-10" />

          {[
            outside.photos.slice(0, Math.ceil(outside.photos.length / 2)),
            outside.photos.slice(Math.ceil(outside.photos.length / 2)),
          ].map((rowPhotos, rowIdx) => (
            <Marquee
              key={`reel-row-${rowIdx}`}
              reverse={rowIdx === 1}
              pauseOnHover
              repeat={2}
              style={{ "--duration": "65s", "--gap": "1rem" } as React.CSSProperties}
            >
              {rowPhotos.map((photo) => (
                <div
                  key={`stream-${photo.id}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => openLightbox(photo)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      openLightbox(photo)
                    }
                  }}
                  style={{ width: 320, height: 196 }}
                  className="group relative rounded-2xl overflow-hidden border border-border/80 dark:border-white/[0.08] bg-muted cursor-pointer shrink-0 shadow-xs hover:shadow-xl transition-all duration-300 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Image
                    src={photo.image}
                    alt={photo.title}
                    fill
                    sizes="320px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 flex flex-col justify-end text-white">
                    <h4 className="font-semibold text-xs sm:text-sm tracking-tight text-white truncate">
                      {photo.title}
                    </h4>
                    <p className="text-[11px] text-zinc-300 mt-0.5 line-clamp-1 leading-snug font-normal">
                      {photo.caption}
                    </p>
                  </div>
                </div>
              ))}
            </Marquee>
          ))}
        </div>
      )}

      {/* Adaptive Photo Lightbox Modal portaled to document.body so it sits cleanly above all sections & navbar */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {activePhoto && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={activePhoto.title}
                style={{ zIndex: 120 }}
                className="fixed inset-0 flex items-center justify-center p-4 sm:p-6"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setActivePhoto(null)}
                  className="absolute inset-0 bg-black/85 backdrop-blur-md"
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  style={{ maxWidth: "92vw", maxHeight: "90vh" }}
                  className="relative w-fit rounded-2xl overflow-hidden bg-card border border-border shadow-2xl z-10 flex flex-col"
                >
                  {/* Lightbox Header */}
                  <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3 border-b border-border bg-card shrink-0">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                        {activePhoto.title}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">{activePhoto.caption}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => navigatePhoto("prev")}
                        className="p-1.5 rounded-lg border border-border hover:bg-muted text-foreground transition-colors cursor-pointer"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigatePhoto("next")}
                        className="p-1.5 rounded-lg border border-border hover:bg-muted text-foreground transition-colors cursor-pointer"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePhoto(null)}
                        className="p-1.5 rounded-lg border border-border hover:bg-muted text-foreground transition-colors ml-1 cursor-pointer"
                        aria-label="Close lightbox"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Adaptive Image Frame (uses true natural aspect ratio, zero zoom/clip) */}
                  <div className="bg-black/40 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activePhoto.image}
                      alt={activePhoto.title}
                      style={{ maxWidth: "88vw", maxHeight: "76vh", width: "auto", height: "auto" }}
                      className="block object-contain"
                    />
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  )
}
