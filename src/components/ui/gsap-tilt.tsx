"use client"

import React, { useRef, useEffect } from "react"
import gsap from "gsap"

interface GsapTiltProps {
  children: React.ReactNode
  maxTilt?: number
  scale?: number
  glare?: boolean
  glareOpacity?: number
  perspective?: number
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
}

export function GsapTilt({
  children,
  maxTilt = 14,
  scale = 1.03,
  glare = true,
  glareOpacity = 0.35,
  perspective = 800,
  className = "",
  style = {},
  onClick,
}: GsapTiltProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const glareRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const card = cardRef.current
    const glareEl = glareRef.current
    if (!container || !card) return

    // Disable 3D tilt on touch devices
    if (window.matchMedia("(pointer: coarse)").matches) return

    gsap.set(container, {
      perspective: perspective,
    })

    gsap.set(card, {
      transformStyle: "preserve-3d",
      transformOrigin: "center center",
    })

    const rotateXTo = gsap.quickTo(card, "rotateX", { duration: 0.2, ease: "power2.out" })
    const rotateYTo = gsap.quickTo(card, "rotateY", { duration: 0.2, ease: "power2.out" })
    const scaleTo = gsap.quickTo(card, "scale", { duration: 0.2, ease: "power2.out" })

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const width = rect.width
      const height = rect.height

      // Percentage from -1 to 1
      const pctX = (x / width - 0.5) * 2
      const pctY = (y / height - 0.5) * 2

      // Rotate around X is driven by vertical cursor offset, Y by horizontal cursor offset
      rotateXTo(-pctY * maxTilt)
      rotateYTo(pctX * maxTilt)
      scaleTo(scale)

      // Update glare highlight position
      if (glareEl) {
        const glareX = (x / width) * 100
        const glareY = (y / height) * 100
        gsap.to(glareEl, {
          opacity: glareOpacity,
          background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.15) 30%, transparent 70%)`,
          duration: 0.15,
          overwrite: "auto",
        })
      }
    }

    const handleMouseLeave = () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.7,
        ease: "elastic.out(1, 0.4)",
        overwrite: "auto",
      })

      if (glareEl) {
        gsap.to(glareEl, {
          opacity: 0,
          duration: 0.4,
          overwrite: "auto",
        })
      }
    }

    container.addEventListener("mousemove", handleMouseMove)
    container.addEventListener("mouseleave", handleMouseLeave)

    return () => {
      container.removeEventListener("mousemove", handleMouseMove)
      container.removeEventListener("mouseleave", handleMouseLeave)
      gsap.killTweensOf(card)
      if (glareEl) gsap.killTweensOf(glareEl)
    }
  }, [maxTilt, scale, glareOpacity, perspective])

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      style={style}
      onClick={onClick}
    >
      <div
        ref={cardRef}
        className="w-full h-full will-change-transform [transform-style:preserve-3d]"
      >
        {children}
        {glare && (
          <div
            ref={glareRef}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity z-30"
          />
        )}
      </div>
    </div>
  )
}
