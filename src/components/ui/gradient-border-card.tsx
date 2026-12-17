"use client"

import React, { useRef, useEffect, useId, useState } from "react"
import gsap from "gsap"

interface GradientBorderCardProps {
  children: React.ReactNode
  className?: string
  borderRadius?: number
  borderWidth?: number
  beamLength?: number
  duration?: number
  colors?: {
    from?: string
    via?: string
    to?: string
  }
  hoverOnly?: boolean
  onClick?: () => void
  style?: React.CSSProperties
}

export function GradientBorderCard({
  children,
  className = "",
  borderRadius = 12,
  borderWidth = 2,
  beamLength = 25,
  duration = 4,
  colors = {
    from: "#38bdf8", // Sky blue
    via: "#6366f1",  // Indigo
    to: "#ec4899",   // Pink
  },
  hoverOnly = false,
  onClick,
  style = {},
}: GradientBorderCardProps) {
  const rectRef = useRef<SVGRectElement>(null)
  const glowRectRef = useRef<SVGRectElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const id = useId().replace(/:/g, "")
  const gradientId = `border-grad-${id}`

  useEffect(() => {
    const rect = rectRef.current
    const glowRect = glowRectRef.current
    if (!rect) return

    // Animate the beam running continuously around the card perimeter
    const tween = gsap.to([rect, glowRect].filter(Boolean), {
      strokeDashoffset: -100,
      duration: duration,
      repeat: -1,
      ease: "none",
    })

    return () => {
      tween.kill()
    }
  }, [duration])

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        borderRadius: `${borderRadius}px`,
        ...style,
      }}
      className={`group relative transition-all duration-300 ${
        isHovered ? "-translate-y-1 shadow-xl shadow-primary/5" : ""
      } ${className}`}
    >
      {/* SVG Animated Running Gradient Border Beam */}
      <svg
        className="pointer-events-none absolute inset-0 size-full overflow-visible z-20"
        style={{ borderRadius: `${borderRadius}px` }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.from} stopOpacity="0" />
            <stop offset="30%" stopColor={colors.from} stopOpacity="0.8" />
            <stop offset="60%" stopColor={colors.via} stopOpacity="1" />
            <stop offset="100%" stopColor={colors.to} stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Soft Glow layer */}
        <rect
          ref={glowRectRef}
          x="1"
          y="1"
          width="calc(100% - 2px)"
          height="calc(100% - 2px)"
          rx={borderRadius}
          ry={borderRadius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={borderWidth + 2}
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${beamLength} ${100 - beamLength}`}
          strokeDashoffset="0"
          className="transition-opacity duration-300 will-change-[stroke-dashoffset]"
          style={{
            opacity: hoverOnly ? (isHovered ? 0.7 : 0) : isHovered ? 0.9 : 0.35,
            filter: "blur(4px)",
          }}
        />

        {/* Crisp Beam layer */}
        <rect
          ref={rectRef}
          x="1"
          y="1"
          width="calc(100% - 2px)"
          height="calc(100% - 2px)"
          rx={borderRadius}
          ry={borderRadius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={borderWidth}
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${beamLength} ${100 - beamLength}`}
          strokeDashoffset="0"
          className="transition-opacity duration-300 will-change-[stroke-dashoffset]"
          style={{
            opacity: hoverOnly ? (isHovered ? 1 : 0) : isHovered ? 1 : 0.65,
          }}
        />
      </svg>

      {/* Main Card Content */}
      <div
        className="relative z-10 w-full h-full"
        style={{ borderRadius: `${borderRadius}px` }}
      >
        {children}
      </div>
    </div>
  )
}
