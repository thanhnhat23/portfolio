import type { Metadata } from "next"
import portfolioData from "@/data/portfolio.json"
import { DynamicIslandNav } from "@/components/navbar/dynamic-island-nav"
import { ProjectsArchive } from "@/components/projects/projects-archive"
import { Footer } from "@/components/footer/footer"
import { LightRays } from "@/components/ui/light-rays"
import { GsapCursorAura } from "@/components/ui/gsap-cursor-aura"

export const metadata: Metadata = {
  title: "All Projects | Thanh Nhat 野良",
  description:
    "Explore all full-stack platforms, developer tools, AI workspaces, and real-time systems built or contributed to by Thanh Nhat (thanhnhat23).",
}

export default function ProjectsPage() {
  const { personal, projects, unpublishedProjects = [] } = portfolioData

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      <GsapCursorAura />

      <div className="absolute top-0 left-0 right-0 h-[520px] pointer-events-none overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)]">
        <LightRays
          count={8}
          speed={16}
          blur={38}
          length="520px"
          intensity={0.85}
          interactive={true}
        />
      </div>

      <DynamicIslandNav />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProjectsArchive
          projects={projects}
          unpublishedProjects={unpublishedProjects}
        />
        <Footer name={personal.name} socials={personal.socials} />
      </main>
    </div>
  )
}
