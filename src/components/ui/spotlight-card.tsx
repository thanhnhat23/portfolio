"use client"

import React, { useRef, useCallback } from "react"
import { cn } from "@/lib/utils"

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  interactive?: boolean
  spotlightSize?: number
  className?: string
  contentClassName?: string
}

export function SpotlightCard({
  children,
  interactive = true,
  spotlightSize = 340,
  className,
  contentClassName,
  onClick,
  onKeyDown,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el || e.pointerType === "touch") return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`)
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`)
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (onClick && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault()
        onClick(e as unknown as React.MouseEvent<HTMLDivElement>)
      }
      onKeyDown?.(e)
    },
    [onClick, onKeyDown]
  )

  const isClickable = Boolean(onClick)

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      onKeyDown={isClickable ? handleKeyDown : onKeyDown}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      style={
        {
          "--spot-x": "-999px",
          "--spot-y": "-999px",
          "--spot-size": `${spotlightSize}px`,
        } as React.CSSProperties
      }
      className={cn(
        "group/card relative rounded-2xl bg-card dark:bg-card/85 border border-border/90 dark:border-white/[0.08] overflow-hidden",
        "shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_24px_-8px_rgba(15,23,42,0.09)] dark:shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_10px_30px_-14px_rgba(0,0,0,0.65)]",
        "transition-[transform,border-color,box-shadow] duration-250 ease-out",
        interactive &&
          "hover:-translate-y-0.5 hover:border-foreground/25 dark:hover:border-white/20 hover:shadow-[0_12px_32px_-10px_rgba(15,23,42,0.14)] dark:hover:shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_18px_40px_-14px_rgba(0,0,0,0.8)]",
        isClickable &&
          "cursor-pointer active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
      {...props}
    >
      {/* Top specular hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-foreground/12 dark:via-white/15 to-transparent z-20"
      />

      {/* Pointer-following surface spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-10"
        style={{
          background:
            "radial-gradient(var(--spot-size) circle at var(--spot-x) var(--spot-y), var(--card-spotlight), transparent 65%)",
        }}
      />

      {/* Pointer-following crisp border illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-20"
        style={{
          padding: "1px",
          background:
            "radial-gradient(240px circle at var(--spot-x) var(--spot-y), var(--card-border-glow), transparent 72%)",
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      {/* Content */}
      <div className={cn("relative z-10 h-full", contentClassName)}>{children}</div>
    </div>
  )
}
