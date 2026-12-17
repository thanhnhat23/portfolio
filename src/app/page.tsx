import portfolioData from "@/data/portfolio.json"
import { DynamicIslandNav } from "@/components/navbar/dynamic-island-nav"
import { HeroSection } from "@/components/hero/hero-section"
import { VinylMusicSection } from "@/components/music/vinyl-music-section"
import { ProjectsSection } from "@/components/projects/projects-section"
import { ExperienceSection } from "@/components/experience/experience-section"
import { TechMarquee } from "@/components/technologies/tech-marquee"
import { CertSection } from "@/components/certifications/cert-section"
import { EduEventsSection } from "@/components/education-events/edu-events-section"
import { OutsideSection } from "@/components/outside/outside-section"
import { GitHubSection } from "@/components/github/github-section"
import { Footer } from "@/components/footer/footer"
import { LightRays } from "@/components/ui/light-rays"
import { GsapCursorAura } from "@/components/ui/gsap-cursor-aura"
import { BrandPreloader } from "@/components/ui/brand-preloader"

export default function Home() {
  const { 
    personal, 
    music,
    experiences, 
    projects, 
    unpublishedProjects = [],
    technologies, 
    certifications, 
    education, 
    events, 
    outside, 
    github 
  } = portfolioData

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      {/* Branded Initial Loading Curtain */}
      <BrandPreloader
        brandName={personal.name}
        kanji="青日"
        handle={personal.handle}
      />

      {/* Ambient GSAP Cursor Aura */}
      <GsapCursorAura />

      <div className="absolute top-0 left-0 right-0 h-[680px] sm:h-[820px] pointer-events-none overflow-hidden [mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)]">
        <LightRays
          count={10}
          speed={14}
          blur={36}
          length="800px"
          intensity={1}
          interactive={true}
        />
      </div>

      {/* Navigation */}
      <DynamicIslandNav />

      {/* Main Landing Page Container with max-w-7xl */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <HeroSection personal={personal} />

        {/* Vinyl Turntable Music Section */}
        <VinylMusicSection tracks={music} />

        {/* Featured Projects Section */}
        <ProjectsSection
          projects={projects}
          totalCount={projects.length + unpublishedProjects.length}
        />

        <ExperienceSection experiences={experiences} />

        {/* Technologies Marquee Section (3-row marquee matching screenshot 2) */}
        <TechMarquee technologies={technologies} />

        {/* Certifications Section (Matching Experience layout) */}
        <CertSection certifications={certifications} />

        {/* Education & Events Section */}
        <EduEventsSection education={education} events={events} />

        {/* Outside The IDE Section */}
        <OutsideSection outside={outside} />

        {/* GitHub Activity Section (Live API for thanhnhat23) */}
        <GitHubSection
          username={github.username}
          fallbackStats={github.fallbackStats}
        />

        {/* Footer */}
        <Footer name={personal.name} socials={personal.socials} />
      </main>
    </div>
  )
}
