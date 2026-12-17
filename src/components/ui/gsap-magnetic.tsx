"use client"

import React, { useRef, useEffect } from "react"
import gsap from "gsap"

interface GsapMagneticProps {
  children: React.ReactNode
  strength?: number
  className?: string
  as?: React.ElementType
}

export function GsapMagnetic({
  children,
  strength = 0.28,
  className = "",
  as: Component = "div",
}: GsapMagneticProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Disable on touch devices or reduced motion
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }

    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" })
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" })

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const distanceX = (e.clientX - centerX) * strength
      const distanceY = (e.clientY - centerY) * strength

      xTo(distanceX)
      yTo(distanceY)
    }

    const handleMouseLeave = () => {
      xTo(0)
      yTo(0)
    }

    el.addEventListener("mousemove", handleMouseMove, { passive: true })
    el.addEventListener("mouseleave", handleMouseLeave)

    return () => {
      el.removeEventListener("mousemove", handleMouseMove)
      el.removeEventListener("mouseleave", handleMouseLeave)
      gsap.killTweensOf(el)
    }
  }, [strength])

  return (
    <Component ref={ref} className={`inline-block ${className}`}>
      {children}
    </Component>
  )
}
