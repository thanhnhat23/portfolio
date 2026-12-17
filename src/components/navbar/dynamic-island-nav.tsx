"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "motion/react"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler"
import { Menu, X, Send } from "lucide-react"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Tech", href: "#technologies" },
  { label: "GitHub", href: "#github" },
]

export function DynamicIslandNav() {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("")

  useEffect(() => {
    if (!isHome) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { rootMargin: "-30% 0px -60% 0px" }
    )

    const sections = ["projects", "experience", "technologies", "github"]
    sections.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [isHome])

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileMenuOpen(false)
    if (!isHome) return
    e.preventDefault()
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <>
      <header className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
        {/* Floating Island Container */}
        <motion.nav
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          aria-label="Main Navigation"
          className="pointer-events-auto relative flex items-center justify-between gap-1.5 sm:gap-3 px-3.5 sm:px-4 py-2 rounded-full border border-border/80 dark:border-white/10 bg-background/80 dark:bg-zinc-900/80 backdrop-blur-xl shadow-lg shadow-black/5 dark:shadow-black/20 transition-all duration-300"
        >
          {/* Brand/Logo on Left */}
          <Link
            href="/"
            onClick={(e) => {
              if (!isHome) return
              e.preventDefault()
              window.scrollTo({ top: 0, behavior: "smooth" })
            }}
            className="flex items-center gap-1.5 group shrink-0 pr-4 sm:pr-6"
          >
            <span className="font-bold uppercase text-xs sm:text-sm tracking-tight text-foreground group-hover:opacity-80 transition-opacity inline">
              Portfolio
            </span>
          </Link>

          {/* Center Navigation Links */}
          <div className="hidden md:flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const id = item.href.replace("#", "")
              const isActive = isHome
                ? activeSection === id
                : pathname === "/projects" && id === "projects"
              const resolvedHref = isHome ? item.href : `/${item.href}`
              return (
                <Link
                  key={item.href}
                  href={resolvedHref}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={cn(
                    "relative px-2.5 py-1 text-xs font-medium rounded-full transition-all duration-200 whitespace-nowrap",
                    isActive
                      ? "text-foreground font-semibold bg-foreground/5 dark:bg-white/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-foreground/5 dark:hover:bg-white/5"
                  )}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="active-pill"
                      className="absolute inset-0 rounded-full border border-primary/25 dark:border-white/25 -z-10"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              )
            })}
          </div>

          {/* Right: Theme Toggler & Hire Me Button */}
          <div className="flex items-center gap-2 shrink-0 pl-4 sm:pl-6">
            {/* Theme Toggler */}
            <div className="rounded-full border border-border/80 dark:border-white/10 p-0.5 bg-muted/40 dark:bg-white/5 hover:bg-muted dark:hover:bg-white/10 transition-colors">
              <AnimatedThemeToggler variant="circle" className="size-6 flex items-center justify-center text-foreground hover:scale-105 transition-transform [&_svg]:size-3.5" />
            </div>

            {/* Hire Me CTA Button */}
            <Link
              href="mailto:luongthanhnhat567@gmail.com?subject=Inquiry%20from%20Portfolio"
              className="relative group flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-foreground text-background hover:bg-primary transition-all duration-300 shadow-xs hover:scale-[1.02] active:scale-[0.98]"
            >
              <Send className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              <span>Hire me</span>
            </Link>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1 rounded-full text-foreground hover:bg-muted dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </motion.nav>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 inset-x-4 z-40 max-w-md mx-auto p-4 rounded-2xl bg-background/80 dark:bg-zinc-950/80 backdrop-blur-3xl border border-border/80 dark:border-white/15 shadow-2xl xl:hidden"
          >
            <div className="flex flex-col gap-1">
              <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Navigate
              </div>
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={isHome ? item.href : `/${item.href}`}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-foreground hover:bg-muted dark:hover:bg-white/10 transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-muted-foreground">→</span>
                </Link>
              ))}
              <div className="mt-2 pt-2 border-t border-border flex items-center justify-between px-3">
                <span className="text-xs text-muted-foreground">Quick Action</span>
                <Link
                  href="mailto:luongthanhnhat567@gmail.com"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  luongthanhnhat567@gmail.com
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
