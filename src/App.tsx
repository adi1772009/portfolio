import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Galaxy from './components/Galaxy'
import { ErrorBoundary } from './components/ErrorBoundary'
import { HardwareScene } from './components/HardwareScene'
import { PortfolioSections } from './components/PortfolioSections'
import { Footer } from './components/Footer'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const scrollRef = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Lenis smooth scrolling synced tightly with GSAP ScrollTrigger
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tickerCb)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      // Master ScrollTrigger syncing the Arc Reactor 1:1 with page scroll
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.15,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          scrollRef.current = self.progress
        },
      })

      // Ensure ScrollTrigger recalculates exact page height after fonts/images settle
      const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 500)
      window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })

      // Subtle, crisp glass panel entrances driven by ScrollTrigger
      if (!prefersReduced) {
        gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 84%',
                once: true,
              },
            },
          )
        })
      }
      return () => {
        window.clearTimeout(refreshTimer)
      }
    }, containerRef)

    return () => {
      ctx.revert()
      gsap.ticker.remove(tickerCb)
      lenis.destroy()
    }
  }, [])

  return (
    <div ref={containerRef} className="relative min-h-screen bg-[#070B14] text-[#F1F5F9]">
      {/* React Bits WebGL2 Galaxy starfield backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <Galaxy
          density={0.3}
          glowIntensity={0.45}
          flareIntensity={3}
          starSpeed={0.5}
          mouseRepulsion
          clickWarp={false}
          starColors={['#beb915', '#a90808']}
          hueShift={110}
          twinkleIntensity={0.7}
          speed={1.5}
          rotationSpeed={0.36}
          layers={3}
          repulsionStrength={2.5}
          transparent={false}
          backgroundColor="#070B14"
        />
      </div>

      {/* Persistent WebGL2 canvas rendering the scroll-synced Arc Reactor */}
      <ErrorBoundary>
        <HardwareScene scrollRef={scrollRef} />
      </ErrorBoundary>

      {/* No navbar, no side vertical progress bar */}
      <PortfolioSections />

      {/* Clean closing footer */}
      <Footer />
    </div>
  )
}
