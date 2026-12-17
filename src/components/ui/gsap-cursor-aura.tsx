"use client"

import React, { useRef, useEffect } from "react"
import gsap from "gsap"

export function GsapCursorAura() {
  const auraRef = useRef<HTMLDivElement>(null)
  const isVisibleRef = useRef(false)

  useEffect(() => {
    const aura = auraRef.current
    if (!aura) return

    // Disable on touch screens or reduced motion
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      aura.style.display = "none"
      return
    }

    const xTo = gsap.quickTo(aura, "x", { duration: 0.45, ease: "power3.out" })
    const yTo = gsap.quickTo(aura, "y", { duration: 0.45, ease: "power3.out" })

    const handleMouseMove = (e: MouseEvent) => {
      xTo(e.clientX - 210)
      yTo(e.clientY - 210)

      if (!isVisibleRef.current) {
        isVisibleRef.current = true
        gsap.to(aura, {
          opacity: 1,
          duration: 0.35,
          overwrite: "auto",
        })
      }
    }

    const handleMouseLeave = () => {
      if (isVisibleRef.current) {
        isVisibleRef.current = false
        gsap.to(aura, {
          opacity: 0,
          duration: 0.4,
          overwrite: "auto",
        })
      }
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    document.addEventListener("mouseleave", handleMouseLeave)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseleave", handleMouseLeave)
      gsap.killTweensOf(aura)
    }
  }, [])

  return (
    <div
      ref={auraRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[5] size-[420px] rounded-full opacity-0 will-change-transform dark:mix-blend-screen"
      style={{
        background:
          "radial-gradient(circle, rgba(56, 189, 248, 0.11) 0%, rgba(37, 99, 235, 0.06) 36%, transparent 70%)",
        filter: "blur(24px)",
      }}
    />
  )
}
