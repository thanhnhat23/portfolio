"use client"

import React from "react"
import Link from "next/link"
import { ArrowUp, Mail } from "lucide-react"
import { GithubIcon, LinkedinIcon, FacebookIcon } from "@/components/ui/social-icons"
import { VisitorCounter } from "@/components/ui/visitor-counter"

export function Footer({ 
  name = "Thanh Nhat 野良",
  socials 
}: { 
  name?: string
  socials?: { github: string; linkedin: string; facebook: string; email: string }
}) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer className="relative border-t border-border/60 py-12 sm:py-16 mt-16 text-xs text-muted-foreground">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <span className="font-semibold text-foreground text-sm tracking-tight">{name}</span>
          <span className="hidden sm:inline">•</span>
          <span>Full Stack & Software Engineer specialized in TypeScript</span>
        </div>

        <div className="flex items-center gap-4">
          {socials?.github && (
            <Link href={socials.github} target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors" aria-label="GitHub">
              <GithubIcon className="size-4" />
            </Link>
          )}
          {socials?.linkedin && (
            <Link href={socials.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[#0A66C2] transition-colors" aria-label="LinkedIn">
              <LinkedinIcon className="size-4" />
            </Link>
          )}
          {socials?.facebook && (
            <Link href={socials.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-[#1877F2] transition-colors" aria-label="Facebook">
              <FacebookIcon className="size-4" />
            </Link>
          )}
          {socials?.email && (
            <Link href={socials.email} className="hover:text-foreground transition-colors" aria-label="Email">
              <Mail className="size-4" />
            </Link>
          )}

          <div className="h-4 w-px bg-border/80 mx-1" />

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/80 hover:bg-muted dark:hover:bg-white/5 text-foreground transition-colors cursor-pointer"
            title="Scroll to Top"
          >
            <span>Top</span>
            <ArrowUp className="size-3" />
          </button>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-500">
        <p>© {new Date().getFullYear()} Thanh Nhat. Built with Next.js, TypeScript & Tailwind CSS.</p>
        <div className="flex items-center gap-3">
          <VisitorCounter />
        </div>
      </div>
    </footer>
  )
}
