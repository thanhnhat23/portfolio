"use client"

import React, { useEffect, useState, useRef, useCallback } from "react"
import { motion } from "motion/react"
import gsap from "gsap"

interface BrandPreloaderProps {
  brandName?: string
  kanji?: string
  handle?: string
}

export function BrandPreloader({
  brandName = "Thanh Nhat",
  kanji = "青日",
  handle = "thanhnhat23",
}: BrandPreloaderProps) {
  const [visible, setVisible] = useState(true)
  const [phase, setPhase] = useState<"loading" | "exiting">("loading")
  const [progress, setProgress] = useState(0)
  const hasDismissedRef = useRef(false)
  const tweenRef = useRef<gsap.core.Tween | null>(null)

  const finishLoading = useCallback(() => {
    if (hasDismissedRef.current) return
    hasDismissedRef.current = true
    setProgress(100)
    setPhase("exiting")

    window.setTimeout(() => {
      setVisible(false)
      document.body.style.overflow = ""
      window.dispatchEvent(new CustomEvent("portfolio:preloader-done"))
    }, 680)
  }, [])

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const raf = requestAnimationFrame(() => {
        setVisible(false)
        window.dispatchEvent(new CustomEvent("portfolio:preloader-done"))
      })
      return () => cancelAnimationFrame(raf)
    }

    document.body.style.overflow = "hidden"

    const counter = { val: 0 }
    tweenRef.current = gsap.to(counter, {
      val: 100,
      duration: 1.55,
      ease: "power2.inOut",
      onUpdate: () => {
        setProgress(Math.round(counter.val))
      },
      onComplete: () => {
        window.setTimeout(finishLoading, 160)
      },
    })

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        tweenRef.current?.kill()
        finishLoading()
      }
    }
    window.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      tweenRef.current?.kill()
      document.body.style.overflow = ""
    }
  }, [finishLoading])

  if (!visible) return null

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-busy={phase === "loading"}
      aria-label={`Loading ${brandName} Portfolio`}
      initial={{ y: "0%" }}
      animate={{ y: phase === "exiting" ? "-100%" : "0%" }}
      transition={{ duration: 0.68, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background text-foreground select-none overflow-hidden px-5"
    >
          {/* Subtle studio dot backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-35"
            style={{
              backgroundImage:
                "radial-gradient(circle, currentColor 0.75px, transparent 0.75px)",
              backgroundSize: "24px 24px",
              maskImage:
                "radial-gradient(ellipse 65% 55% at 50% 50%, black 20%, transparent 100%)",
            }}
          />

          {/* Soft ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[320px] rounded-full blur-[96px]"
            style={{
              background: "radial-gradient(circle, var(--brand-glow) 0%, transparent 72%)",
            }}
          />

          {/* Main Code-Craft Centerpiece */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={
              phase === "exiting"
                ? { opacity: 0, y: -20, scale: 0.98 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[440px]"
          >
            {/* Brand Header above Editor */}
            <div className="flex items-center justify-between mb-3.5 px-1">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center size-12 rounded-lg bg-foreground text-background text-sm font-bold tracking-tight shadow-xs">
                  {kanji}
                </span>
                <div className="leading-tight">
                  <div className="text-sm font-semibold tracking-tight text-foreground">
                    {brandName}
                  </div>
                  <div className="text-[11px] font-mono text-muted-foreground">
                    @{handle}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  tweenRef.current?.kill()
                  finishLoading()
                }}
                className="text-[11px] font-mono text-muted-foreground hover:text-foreground px-2.5 py-1 rounded-md border border-border/70 hover:bg-muted/60 transition-colors cursor-pointer"
              >
                Skip
              </button>
            </div>

            {/* Minimal Code Editor Window */}
            <div className="rounded-2xl border border-border/80 dark:border-white/[0.1] bg-card/95 dark:bg-[#0d1016]/95 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.22)] dark:shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] overflow-hidden backdrop-blur-xl">
              {/* Editor Tab Bar */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/70 dark:border-white/[0.07] bg-muted/40 dark:bg-white/[0.02]">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-background/80 dark:bg-white/[0.05] border border-border/60 dark:border-white/[0.07] text-[11px] font-mono text-foreground/85">
                  <span className="size-1.5 rounded-full bg-sky-500" />
                  <span>portfolio.config.ts</span>
                </div>

                <span className="text-[10px] font-mono text-muted-foreground/70">TS</span>
              </div>

              {/* Syntax-Highlighted Code Block */}
              <div className="p-4 sm:p-5 font-mono text-[12px] sm:text-[13px] leading-6 space-y-0.5">
                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.06 }}
                  className="flex items-center gap-3.5"
                >
                  <span className="w-4 text-right text-[11px] text-muted-foreground/45 select-none">1</span>
                  <span>
                    <span className="text-sky-600 dark:text-sky-400">export const</span>{" "}
                    <span className="text-foreground font-medium">developer</span>{" "}
                    <span className="text-muted-foreground">= {"{"}</span>
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.18 }}
                  className="flex items-center gap-3.5"
                >
                  <span className="w-4 text-right text-[11px] text-muted-foreground/45 select-none">2</span>
                  <span className="pl-4">
                    <span className="text-muted-foreground">name:</span>{" "}
                    <span className="text-emerald-600 dark:text-emerald-400">
                      &quot;{brandName} ({kanji})&quot;
                    </span>
                    <span className="text-muted-foreground">,</span>
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.3 }}
                  className="flex items-center gap-3.5"
                >
                  <span className="w-4 text-right text-[11px] text-muted-foreground/45 select-none">3</span>
                  <span className="pl-4">
                    <span className="text-muted-foreground">role:</span>{" "}
                    <span className="text-emerald-600 dark:text-emerald-400">
                      &quot;Full Stack Engineer&quot;
                    </span>
                    <span className="text-muted-foreground">,</span>
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.42 }}
                  className="flex items-center gap-3.5"
                >
                  <span className="w-4 text-right text-[11px] text-muted-foreground/45 select-none">4</span>
                  <span className="pl-4 inline-flex items-center">
                    <span className="text-muted-foreground">status:</span>{" "}
                    <span className="text-amber-600 dark:text-amber-400 ml-1.5">
                      {progress < 100 ? '"building..."' : '"ready"'}
                    </span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 0.85, repeat: Infinity, ease: "linear" }}
                      className="inline-block w-[6px] h-[14px] bg-sky-500 ml-1 rounded-[1px]"
                    />
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.52 }}
                  className="flex items-center gap-3.5"
                >
                  <span className="w-4 text-right text-[11px] text-muted-foreground/45 select-none">5</span>
                  <span className="text-muted-foreground">{"}"}</span>
                </motion.div>
              </div>

              {/* Editor Status Bar + Progress */}
              <div className="px-4 py-2.5 border-t border-border/70 dark:border-white/[0.07] bg-muted/30 dark:bg-white/[0.02]">
                <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-2">
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`size-1.5 rounded-full transition-colors ${
                        progress >= 100 ? "bg-emerald-500" : "bg-sky-500 animate-pulse"
                      }`}
                    />
                    <span>{progress < 100 ? "Compiling workspace..." : "Compiled successfully"}</span>
                  </span>
                  <span className="tabular-nums font-medium text-foreground">
                    {String(progress).padStart(2, "0")}%
                  </span>
                </div>

                {/* Hairline Progress Beam */}
                <div className="relative h-[2px] w-full rounded-full bg-border/80 dark:bg-white/10 overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-75 ease-out"
                    style={{
                      width: `${progress}%`,
                      background:
                        "linear-gradient(90deg, var(--brand-accent) 0%, #38bdf8 100%)",
                    }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
  )
}
