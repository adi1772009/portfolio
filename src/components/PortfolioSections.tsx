import { ArrowUpRight } from 'lucide-react'
import { learning, profile, projects } from '../data/portfolio'
import TechText from './TechText'
import { SkillsPanorama3D } from './SkillsPanorama3D'

export function PortfolioSections() {
  return (
    <main className="relative z-10">
      {/* HERO — Left text column, completely open RIGHT stage for the Arc Reactor */}
      <section
        id="hero"
        className="relative min-h-[100svh] flex flex-col justify-between px-6 md:px-12 py-10 md:py-12 mx-auto max-w-[1280px]"
      >
        <div className="flex items-center justify-between text-xs text-[#988F91]">
          <span className="font-mono-meta">{profile.location}</span>
          <span>{profile.availability}</span>
        </div>

        <div className="my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="font-mono-meta text-xs text-[#D9A441] mb-3">
              {profile.shortGreeting}
            </p>

            {/* React Bits TechText interactive wordmark */}
            <div className="w-full h-[130px] sm:h-[170px] md:h-[200px] text-[#F4F4F5] -ml-1">
              <TechText
                text={profile.name}
                fontFamily="IBM Plex Sans"
                fontWeight={600}
                fontSize={120}
                letterSpacing={-0.045}
                align="left"
                color="#F4F4F5"
                accentColor="#D9A441"
                reveal="letter"
                dashLength={4}
                dashGap={2}
                specks={15}
                intro="assemble"
                introDuration={1.6}
                clickKick={true}
                guides={false}
                draggable={false}
                sweep={true}
                speed={0.9}
              />
            </div>

            <h1 className="mt-2 text-2xl sm:text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[#F4F4F5]">
              {profile.headline}
            </h1>

            <p className="mt-5 max-w-xl text-[15px] sm:text-base leading-[1.68] text-[#D4D0D0]">
              {profile.intro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="rounded-lg bg-[#B8292F] px-5 py-2.5 text-sm font-medium text-[#F4F4F5] border border-[#D9A441]/30 transition-colors hover:bg-[#D9A441] hover:text-[#08070A]"
              >
                See my work
              </a>
              <a
                href="#contact"
                className="glass-panel rounded-lg px-5 py-2.5 text-sm font-medium text-[#F4F4F5] transition-colors hover:border-[#FF3B47]/60"
              >
                Get in touch
              </a>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />
        </div>

        <div className="flex items-center justify-between font-mono-meta text-xs text-[#988F91]">
          <span>Scroll to disassemble the Arc Reactor</span>
          <span className="hidden sm:inline">{profile.college}</span>
        </div>
      </section>

      {/* ABOUT — Left glass panel, completely open RIGHT stage for the Arc Reactor */}
      <section
        id="about"
        className="mx-auto max-w-[1280px] px-6 md:px-12 py-24 md:py-32"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 gsap-reveal glass-panel rounded-2xl p-8 sm:p-10">
            <p className="font-mono-meta text-xs text-[#D9A441] mb-3">About</p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#F4F4F5]">
              Student by day, builder by night
            </h2>

            <div className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#D4D0D0]">
              {profile.aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap gap-6 text-xs text-[#D4D0D0]">
              <span>Computer Engineering Diploma</span>
              <span className="text-[#988F91]">·</span>
              <span>Physics enthusiast</span>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-6" aria-hidden="true" />
        </div>
      </section>

      {/* SKILLS CAROUSEL — Full-width open stage so nothing blurs the Arc Reactor */}
      <section
        id="skills"
        className="mx-auto max-w-[1280px] px-6 md:px-12 py-16 md:py-20"
      >
        <div className="gsap-reveal rounded-2xl border border-[#D9A441]/18 bg-[#08070A]/92 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
            <div>
              <p className="font-mono-meta text-xs text-[#FF3B47] mb-2">Skills</p>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#F4F4F5]">
                What I work with
              </h2>
            </div>
            <p className="text-sm text-[#988F91] max-w-sm">
              Drag or use arrow keys to rotate through my core toolkit.
            </p>
          </div>

          <SkillsPanorama3D />
        </div>
      </section>

      {/* PROJECTS — Stacked cleanly on the LEFT column, Arc Reactor 100% open on the RIGHT */}
      <section
        id="projects"
        className="mx-auto max-w-[1280px] px-6 md:px-12 py-24 md:py-32"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-6">
            <div className="gsap-reveal glass-panel rounded-2xl p-8">
              <p className="font-mono-meta text-xs text-[#D9A441] mb-3">Projects</p>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#F4F4F5]">
                Things I have built
              </h2>
            </div>

            {projects.map((project) => (
              <article
                key={project.id}
                className="gsap-reveal glass-panel rounded-2xl p-8 transition-colors hover:border-[#D9A441]/45"
              >
                <div className="flex items-center justify-between gap-4 font-mono-meta text-xs">
                  <span className="text-[#FF3B47]">{project.status}</span>
                  <div className="flex items-center gap-2 text-[#988F91]">
                    {project.tags.map((tag) => (
                      <span key={tag} className="rounded-md border border-white/10 px-2 py-0.5 text-[11px]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <h3 className="mt-5 text-2xl sm:text-3xl font-medium tracking-[-0.015em] text-[#F4F4F5]">
                  {project.name}
                </h3>
                <p className="mt-1.5 text-sm text-[#988F91]">{project.tagline}</p>

                <p className="mt-4 text-[15px] leading-[1.68] text-[#D4D0D0]">
                  {project.description}
                </p>

                {project.href && (
                  <div className="mt-6 pt-5 border-t border-white/10">
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-2 font-mono-meta text-xs text-[#F4F4F5] transition-colors hover:text-[#D9A441]"
                    >
                      <span>{project.linkLabel ?? project.href}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="hidden lg:block lg:col-span-6" aria-hidden="true" />
        </div>
      </section>

      {/* LEARNING — Left glass panel, completely open RIGHT stage for the Arc Reactor */}
      <section
        id="learning"
        className="mx-auto max-w-[1280px] px-6 md:px-12 py-24 md:py-32"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 gsap-reveal glass-panel rounded-2xl p-8 sm:p-10">
            <p className="font-mono-meta text-xs text-[#D9A441] mb-3">Learning</p>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#F4F4F5]">
              How I keep growing
            </h2>

            <div className="mt-8 divide-y divide-white/10 border-t border-white/10">
              {learning.map((entry) => (
                <div key={entry.number} className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                  <span className="sm:col-span-2 font-mono-meta text-xs text-[#988F91] pt-0.5">
                    {entry.number}
                  </span>
                  <div className="sm:col-span-10">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-medium text-[#F4F4F5]">{entry.title}</h3>
                      <span className="font-mono-meta text-xs text-[#D9A441]">{entry.source}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#D4D0D0]">
                      {entry.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-6" aria-hidden="true" />
        </div>
      </section>
    </main>
  )
}
