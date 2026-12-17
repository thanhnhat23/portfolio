"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { AvatarHover } from "@/components/hero/avatar-hover"
import { ResumeModal } from "@/components/resume/resume-modal"
import { DiaTextReveal } from "@/components/ui/dia-text-reveal"
import StrokeText from "@/components/ui/StrokeText"
import { Terminal, TypingAnimation, AnimatedSpan } from "@/components/ui/terminal"
import { TechIcon } from "@/components/ui/tech-icons"
import { GithubIcon, LinkedinIcon, FacebookIcon } from "@/components/ui/social-icons"
import { Mail, MapPin, FileText, ArrowUpRight, Code2 } from "lucide-react"
import Image from "next/image"
import { GsapMagnetic } from "@/components/ui/gsap-magnetic"
import { GsapDecryptText } from "@/components/ui/gsap-decrypt-text"

interface HeroSectionProps {
  personal: {
    name: string
    handle: string
    title: string
    currentFocus: string[]
    location: string
    status: string
    tagline: string
    shortBio: string
    about: string
    avatars: {
      primary: string
      hover: string
    }
    socials: {
      github: string
      linkedin: string
      facebook: string
      email: string
    }
    resume: {
      url: string
      lastUpdated: string
    }
  }
}

export function HeroSection({ personal }: HeroSectionProps) {
  const [isResumeOpen, setIsResumeOpen] = useState(false)
  const [heroReady, setHeroReady] = useState(false)

  useEffect(() => {
    const onReady = () => setHeroReady(true)
    window.addEventListener("portfolio:preloader-done", onReady)
    // Fallback in case preloader already finished or was skipped
    const fallback = window.setTimeout(() => setHeroReady(true), 2400)
    return () => {
      window.removeEventListener("portfolio:preloader-done", onReady)
      window.clearTimeout(fallback)
    }
  }, [])

  return (
    <section id="hero" className="relative pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-20">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 lg:gap-12">
        {/* Avatar + Bio + Actions */}
        <div className="flex-1 w-full max-w-2xl">
          {/* Avatar beside Name and Social Links */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-10 mb-6">
            <div className="relative shrink-0 size-36">
              <AvatarHover
                primarySrc={personal.avatars.primary}
                hoverSrc={personal.avatars.hover}
                alt={personal.name}
              />
              <Image
                src="https://cdn.discordapp.com/media/v1/collectibles-shop/1271174640026255380/animated.png"
                alt="Avatar decoration"
                width={160}
                height={160}
                unoptimized
                className="absolute inset-0 size-full scale-[1.32] pointer-events-none z-10 select-none"
              />
            </div>

            {/* Name, Handle, Location & Social Icons */}
            <div className="flex flex-col justify-center gap-2.5">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-wide text-foreground flex items-center min-h-[44px]">
                  <StrokeText
                    key={heroReady ? "ready" : "init"}
                    text={personal.name}
                    fontSize={36}
                    fontWeight={500}
                    letterSpacing={2}
                    strokeWidth={1.1}
                    strokeColor="var(--brand-accent)"
                    drawDuration={1.3}
                    fillDelay={0.18}
                    trigger="mount"
                    fillColor="currentColor"
                    className="text-foreground -ml-1"
                    preserveAspectRatio="xMinYMid meet"
                  />
                </h1>
                <div className="flex items-center gap-3 text-xs sm:text-sm text-muted-foreground mt-1">
                  <GsapDecryptText
                    text={`@${personal.handle}`}
                    className="font-mono hover:text-primary transition-colors cursor-pointer"
                  />
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5 text-primary" />
                    <span>{personal.location}</span>
                  </span>
                </div>
              </div>

              {/* GitHub, LinkedIn, Facebook, Email */}
              <div className="flex items-center gap-2 mt-0.5">
                <GsapMagnetic strength={0.35}>
                  <Link
                    href={personal.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-muted/60 dark:bg-white/5 border border-border/80 dark:border-white/10 text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/10 hover:scale-105 transition-all inline-flex"
                    aria-label="GitHub Profile"
                    title="GitHub: thanhnhat23"
                  >
                    <GithubIcon className="size-4" />
                  </Link>
                </GsapMagnetic>
                <GsapMagnetic strength={0.35}>
                  <Link
                    href={personal.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-muted/60 dark:bg-white/5 border border-border/80 dark:border-white/10 text-muted-foreground hover:text-[#0A66C2] hover:bg-muted dark:hover:bg-white/10 hover:scale-105 transition-all inline-flex"
                    aria-label="LinkedIn Profile"
                    title="LinkedIn"
                  >
                    <LinkedinIcon className="size-4" />
                  </Link>
                </GsapMagnetic>
                <GsapMagnetic strength={0.35}>
                  <Link
                    href={personal.socials.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-muted/60 dark:bg-white/5 border border-border/80 dark:border-white/10 text-muted-foreground hover:text-[#1877F2] hover:bg-muted dark:hover:bg-white/10 hover:scale-105 transition-all inline-flex"
                    aria-label="Facebook Profile"
                    title="Facebook"
                  >
                    <FacebookIcon className="size-4" />
                  </Link>
                </GsapMagnetic>
                <GsapMagnetic strength={0.35}>
                  <Link
                    href={personal.socials.email}
                    className="p-2 rounded-xl bg-muted/60 dark:bg-white/5 border border-border/80 dark:border-white/10 text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/10 hover:scale-105 transition-all inline-flex"
                    aria-label="Send Email"
                    title="Contact Email"
                  >
                    <Mail className="size-4" />
                  </Link>
                </GsapMagnetic>
              </div>
            </div>
          </div>

          {/* Specialization & Role Tagline with DiaTextReveal */}
          <div className="mb-2">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground flex flex-wrap items-center gap-1.5">
              <span>{personal.title}</span>
              <span className="text-muted-foreground font-normal">working with</span>
              <DiaTextReveal
                text={["TypeScript", "Next.js", "Node.js", ".NET"]}
                textColor="var(--brand-accent)"
                repeat={true}
                repeatDelay={2.2}
                className="font-bold underline decoration-sky-500/35 underline-offset-4"
              />
            </h2>
          </div>

          {/* Self Introduction Paragraph */}
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6 font-normal">
            {personal.about}
          </p>

          {/* Tech Badges Row */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {["TypeScript", "React", "Next.js", "Node.js", "Rust","Docker", "Tailwind CSS"].map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-muted/50 dark:bg-white/5 border border-border/70 dark:border-white/10 text-foreground"
              >
                <TechIcon name={tech} className="size-3.5" />
                <span>{tech}</span>
              </span>
            ))}
          </div>

          {/* View Resume + Contact */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <GsapMagnetic strength={0.25}>
              <button
                onClick={() => setIsResumeOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-foreground text-background hover:opacity-90 active:scale-98 transition-all shadow-md group cursor-pointer"
              >
                <FileText className="size-4 transition-transform group-hover:scale-110" />
                <span>View Resume</span>
                <ArrowUpRight className="size-3.5 opacity-70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </GsapMagnetic>

            <GsapMagnetic strength={0.25}>
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault()
                  document
                    .getElementById("projects")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border border-border hover:bg-muted/70 dark:hover:bg-white/5 text-foreground transition-all cursor-pointer"
              >
                <Code2 className="size-4" />
                <span>Explore Projects</span>
              </a>
            </GsapMagnetic>
          </div>
        </div>

        {/* Interactive Terminal Preview */}
        <div className="w-full lg:w-lg shrink-0">
          <Terminal className="shadow-2xl border-border/80 dark:border-white/15 bg-background/90 dark:bg-black/80 backdrop-blur-xl">
            <TypingAnimation delay={100} duration={26}>
              $ npx thanhnhat-cli --profile
            </TypingAnimation>

            <AnimatedSpan delay={700} className="text-emerald-500 font-mono text-xs">
              ✔ Loaded Developer profile: Thanh Nhat (青日)
            </AnimatedSpan>

            <AnimatedSpan delay={1000} className="text-zinc-600 dark:text-zinc-400 font-mono text-xs">
              ▸ Role: {personal.title}
            </AnimatedSpan>

            <AnimatedSpan delay={1300} className="text-zinc-600 dark:text-zinc-400 font-mono text-xs">
              ▸ Focus: {personal.currentFocus.join(" • ")}
            </AnimatedSpan>

            <AnimatedSpan delay={1600} className="text-zinc-600 dark:text-zinc-400 font-mono text-xs">
              ▸ Frontend: React • TypeScript • Tailwind CSS
            </AnimatedSpan>

            <AnimatedSpan delay={1900} className="text-zinc-600 dark:text-zinc-400 font-mono text-xs">
              ▸ Backend: Node.js • Rust • .NET
            </AnimatedSpan>

            <AnimatedSpan delay={2200} className="text-zinc-600 dark:text-zinc-400 font-mono text-xs">
              ▸ Toolchain: Git • GitHub • VS Code • Postman • Docker
            </AnimatedSpan>

            <AnimatedSpan delay={2500} className="text-zinc-600 dark:text-zinc-400 font-mono text-xs">
              ▸ Top Languages: TypeScript • JS • C# • C • C++
            </AnimatedSpan>

            <AnimatedSpan delay={2800} className="text-zinc-600 dark:text-zinc-400 font-mono text-xs">
              ▸ Location: Da Nang, Viet Nam (UTC+7)
            </AnimatedSpan>

            <AnimatedSpan delay={3100} className="text-blue-500 dark:text-blue-400 font-mono text-xs">
              ℹ Open To: Collaboration • Open Source • Full Stack Roles
            </AnimatedSpan>

            <TypingAnimation delay={3500} duration={26} className="text-zinc-500">
              $ cat ./core_values.txt
            </TypingAnimation>

            <AnimatedSpan delay={4100} className="text-amber-500 dark:text-amber-400 font-mono text-xs leading-relaxed">
              &quot;Ordinary soul, extraordinary goals.&quot;
            </AnimatedSpan>

            <AnimatedSpan delay={4350} className="text-amber-500/90 dark:text-amber-400/90 font-mono text-xs leading-relaxed">
              &quot;Only those who dare to fail greatly can ever achieve greatly.&quot;
            </AnimatedSpan>

            <AnimatedSpan delay={4600} className="text-amber-500/90 dark:text-amber-400/90 font-mono text-xs leading-relaxed">
              &quot;Build products that are beautiful, fast, and human-centered.&quot;
            </AnimatedSpan>

            <AnimatedSpan delay={4900} className="text-emerald-400 font-mono text-xs pt-1">
              ✨ Simply I&apos;m 青日 • Let&apos;s build something great together!
            </AnimatedSpan>
          </Terminal>
        </div>
      </div>

      {/* Resume Modal */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        resumeUrl={personal.resume.url}
      />
    </section>
  )
}
