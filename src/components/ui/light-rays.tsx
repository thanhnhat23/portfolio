"use client"

import { useEffect, useMemo, type CSSProperties } from "react"
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

export interface LightRaysProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>
  count?: number
  color?: string
  colors?: string[]
  blur?: number
  speed?: number
  length?: string
  intensity?: number
  interactive?: boolean
  originX?: number
  originY?: number
}

type LightRay = {
  id: string
  left: number
  rotate: number
  width: number
  swing: number
  delay: number
  duration: number
  intensity: number
  color: string
}

// Refined monochrome + cobalt/sky technical palette (no violet/pink)
const DEFAULT_PALETTE = [
  "rgba(56, 189, 248, 0.42)",  // Sky
  "rgba(37, 99, 235, 0.36)",   // Cobalt
  "rgba(148, 163, 184, 0.30)", // Slate
  "rgba(14, 165, 233, 0.38)",  // Cyan
  "rgba(186, 230, 253, 0.28)", // Ice
]

// Deterministic pseudo-random (0..1) so SSR and client match with zero hydration drift
const seeded = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

const createRays = (
  count: number,
  cycle: number,
  palette: string[],
  originX: number,
  baseIntensity: number
): LightRay[] => {
  if (count <= 0) return []

  return Array.from({ length: count }, (_, index) => {
    const normalizedPos = index / (count - 1 || 1)
    const jitter = (seeded(index * 7 + 1) - 0.5) * 0.16
    const pos = Math.max(0.06, Math.min(0.94, normalizedPos + jitter))
    const left = pos * 100

    const distanceFromCenter = (left - originX) / 50
    const baseAngle = distanceFromCenter * 32 + (seeded(index * 7 + 2) - 0.5) * 6

    const width = 130 + seeded(index * 7 + 3) * 160
    const swing = 0.8 + seeded(index * 7 + 4) * 1.4
    const delay = seeded(index * 7 + 5) * (cycle * 0.6)
    const duration = cycle * (0.85 + seeded(index * 7 + 6) * 0.45)
    const intensity = (0.5 + seeded(index * 7 + 7) * 0.4) * baseIntensity
    const color = palette[index % palette.length]

    return {
      id: `ray-${index}`,
      left,
      rotate: baseAngle,
      width,
      swing,
      delay,
      duration,
      intensity,
      color,
    }
  })
}

const Ray = ({
  left,
  rotate,
  width,
  swing,
  delay,
  duration,
  intensity,
  color,
  reducedMotion,
}: LightRay & { reducedMotion: boolean }) => {
  return (
    <motion.div
      className="pointer-events-none absolute -top-[15%] h-[var(--light-rays-length)] origin-top -translate-x-1/2 rounded-full dark:mix-blend-screen will-change-transform"
      style={
        {
          left: `${left}%`,
          width: `${width}px`,
          filter: "blur(var(--light-rays-blur))",
          background: `linear-gradient(180deg, ${color} 0%, color-mix(in srgb, ${color} 35%, transparent) 48%, transparent 100%)`,
        } as CSSProperties
      }
      initial={{ rotate, opacity: reducedMotion ? intensity * 0.65 : 0 }}
      animate={
        reducedMotion
          ? { rotate, opacity: intensity * 0.65 }
          : {
              opacity: [0, intensity, intensity * 0.65, intensity, 0],
              rotate: [rotate - swing, rotate + swing, rotate - swing],
            }
      }
      transition={
        reducedMotion
          ? { duration: 0 }
          : {
              duration,
              repeat: Infinity,
              ease: "easeInOut",
              delay,
              repeatDelay: duration * 0.06,
            }
      }
    />
  )
}

export function LightRays({
  className,
  style,
  count = 9,
  color,
  colors,
  blur = 38,
  speed = 14,
  length = "85vh",
  intensity = 1.0,
  interactive = true,
  originX = 50,
  ref,
  ...props
}: LightRaysProps) {
  const prefersReducedMotion = useReducedMotion() ?? false

  // Zero-rerender spring-driven mouse parallax shift
  const rawShift = useMotionValue(0)
  const smoothShift = useSpring(rawShift, { stiffness: 60, damping: 24, mass: 0.8 })

  const cycleDuration = Math.max(speed, 0.1)
  const paletteKey = colors && colors.length > 0 ? colors.join(",") : color ?? "default"

  const rays = useMemo(() => {
    const activePalette =
      colors && colors.length > 0 ? colors : color ? [color] : DEFAULT_PALETTE
    return createRays(count, cycleDuration, activePalette, originX, intensity)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, cycleDuration, paletteKey, originX, intensity])

  useEffect(() => {
    if (!interactive || prefersReducedMotion) return
    if (window.matchMedia("(pointer: coarse)").matches) return

    const handleMouseMove = (e: MouseEvent) => {
      const normX = (e.clientX / window.innerWidth - 0.5) * 2
      rawShift.set(normX * 22)
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [interactive, prefersReducedMotion, rawShift])

  return (
    <div
      ref={ref}
      className={cn(
        "pointer-events-none absolute inset-0 isolate overflow-hidden select-none opacity-45 dark:opacity-100",
        className
      )}
      style={
        {
          "--light-rays-blur": `${blur}px`,
          "--light-rays-length": length,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {/* Top Atmosphere Core Glow */}
      <div
        aria-hidden="true"
        className="absolute -top-[24%] left-1/2 -translate-x-1/2 w-[105vw] max-w-[1360px] h-[440px] rounded-full opacity-35 dark:opacity-45 dark:mix-blend-screen blur-[64px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 25%, rgba(56, 189, 248, 0.38) 0%, rgba(37, 99, 235, 0.22) 38%, rgba(148, 163, 184, 0.1) 62%, transparent 82%)",
        }}
      />

      {/* Secondary Ambient Highlights */}
      <div
        aria-hidden="true"
        className="absolute -top-[10%] left-1/4 -translate-x-1/2 w-[45vw] h-[300px] rounded-full opacity-25 dark:opacity-30 dark:mix-blend-screen blur-[56px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 40% 20%, rgba(56, 189, 248, 0.3) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -top-[10%] left-3/4 -translate-x-1/2 w-[45vw] h-[300px] rounded-full opacity-20 dark:opacity-25 dark:mix-blend-screen blur-[56px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 60% 20%, rgba(37, 99, 235, 0.25) 0%, transparent 70%)",
        }}
      />

      {/* Radiant God Rays (parallax driven without React re-renders) */}
      <motion.div
        className="absolute inset-0 overflow-hidden will-change-transform"
        style={{ x: smoothShift }}
      >
        {rays.map((ray) => (
          <Ray key={ray.id} {...ray} reducedMotion={prefersReducedMotion} />
        ))}
      </motion.div>
    </div>
  )
}
