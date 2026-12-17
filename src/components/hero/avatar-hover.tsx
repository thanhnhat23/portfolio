"use client"

import React from "react"
import Image from "next/image"
import PixelTransition from "@/components/ui/PixelTransition"

interface AvatarHoverProps {
  primarySrc: string
  hoverSrc: string
  alt?: string
  className?: string
}

export function AvatarHover({
  primarySrc,
  hoverSrc,
  alt = "Developer Avatar",
}: AvatarHoverProps) {
  return (
    <div className="relative size-full group cursor-pointer select-none">
      {/* Ambient Glow Backlight (cobalt/sky neutral) */}
      <div className="absolute -inset-0.5 rounded-full bg-linear-to-r from-sky-500 via-blue-500 to-cyan-400 opacity-20 group-hover:opacity-45 blur-md transition-opacity duration-500 transform-gpu" />

      {/* Main Avatar Frame */}
      <div className="relative size-full rounded-full p-1 bg-linear-to-b from-white/30 via-white/10 to-transparent dark:from-white/20 dark:via-white/5 dark:to-transparent ring-1 ring-border shadow-xl overflow-hidden backdrop-blur-xs">
        <div className="relative size-full rounded-full overflow-hidden bg-muted">
          <PixelTransition
            firstContent={
              <div className="relative size-full">
                <Image
                  src={primarySrc}
                  alt={alt}
                  fill
                  sizes="140px"
                  priority
                  className="object-cover size-full rounded-full pointer-events-none"
                />
              </div>
            }
            secondContent={
              <div className="relative size-full">
                <Image
                  src={hoverSrc}
                  alt={`${alt} alternate`}
                  fill
                  sizes="140px"
                  style={{ objectPosition: "center 20%" }}
                  className="object-[center_20%] object-cover size-full rounded-full pointer-events-none"
                />
              </div>
            }
            gridSize={9}
            pixelColor="#7ed9b4"
            animationStepDuration={0.32}
            className="size-full w-full h-full rounded-full border-0 bg-transparent p-0 m-0"
            aspectRatio=""
          />
        </div>
      </div>
    </div>
  )
}
