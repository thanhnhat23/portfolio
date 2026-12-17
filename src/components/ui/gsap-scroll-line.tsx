"use client"

import React, { useRef, useEffect } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

interface GsapScrollLineProps {
  className?: string
  color?: string
}

export function GsapScrollLine({
  className = "",
  color = "from-foreground via-sky-500 to-cyan-400",
}: GsapScrollLineProps) {
  const lineRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === "undefined") return
    gsap.registerPlugin(ScrollTrigger)

    const line = lineRef.current
    const container = containerRef.current?.parentElement
    if (!line || !container) return

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(line, { scaleY: 1 })
      return
    }

    let tween: gsap.core.Tween | null = null

    const ctx = gsap.context(() => {
      tween = gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: container,
            start: "top 72%",
            end: "bottom 75%",
            scrub: 0.2,
            invalidateOnRefresh: true,
          },
        }
      )
    })

    const ro = new ResizeObserver(() => {
      ScrollTrigger.refresh()
    })
    ro.observe(container)

    const handleResize = () => ScrollTrigger.refresh()
    window.addEventListener("resize", handleResize)

    return () => {
      ro.disconnect()
      window.removeEventListener("resize", handleResize)
      if (tween?.scrollTrigger) {
        tween.scrollTrigger.kill()
      }
      ctx.revert()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={`absolute left-0 top-0 bottom-0 w-[2px] pointer-events-none ${className}`}
    >
      {/* Background Track */}
      <div className="absolute inset-0 bg-border/80 dark:bg-white/10 rounded-full" />
      {/* Animated Glowing Progress Line */}
      <div
        ref={lineRef}
        className={`absolute inset-0 bg-linear-to-b ${color} rounded-full shadow-[0_0_10px_rgba(56,189,248,0.45)] origin-top will-change-transform`}
        style={{ transform: "scaleY(0)" }}
      />
    </div>
  )
}
