import { useEffect, useRef } from 'react'

/**
 * Multi-layered procedural studio backdrop (zero external image weight, crisp at any DPR).
 * Warm-vs-cool aerospace atelier palette: obsidian-midnight base, cerulean-steel zenith wash,
 * muted champagne-gold horizon sheen, restrained crimson core halo, masked blueprint grid,
 * drifting volumetric light planes, and anti-banding film grain.
 */
export function AmbientBackdrop() {
  const meshRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = meshRef.current
    if (!el) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let raf = 0
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2
      const y = (e.clientY / window.innerHeight - 0.5) * 2
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate3d(${x * -14}px, ${y * -10}px, 0) scale(1.04)`
      })
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Layer 1: Deep obsidian-midnight base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, #060911 0%, #090F1E 42%, #070B14 78%, #05070D 100%)',
        }}
      />

      {/* Layer 2: Multi-point atmospheric light washes (pointer-parallax) */}
      <div
        ref={meshRef}
        className="absolute -inset-[6%] transition-transform duration-700 ease-out will-change-transform"
      >
        {/* Cool cerulean-steel zenith key wash */}
        <div
          className="ambient-drift-a absolute -top-[18%] -right-[10%] h-[78vh] w-[68vw] rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(46, 146, 214, 0.20) 0%, rgba(26, 72, 128, 0.11) 46%, transparent 100%)',
            filter: 'blur(48px)',
          }}
        />

        {/* Deep sapphire structural wash on lower-left */}
        <div
          className="ambient-drift-b absolute -bottom-[22%] -left-[14%] h-[76vh] w-[66vw] rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(30, 64, 122, 0.24) 0%, rgba(16, 32, 68, 0.12) 52%, transparent 100%)',
            filter: 'blur(56px)',
          }}
        />

        {/* Subtle warm champagne-gold atelier rim */}
        <div
          className="ambient-drift-c absolute top-[28%] left-[18%] h-[58vh] w-[50vw] rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(226, 184, 102, 0.10) 0%, rgba(186, 128, 48, 0.04) 55%, transparent 100%)',
            filter: 'blur(64px)',
          }}
        />

        {/* Restrained crimson energy halo supporting the Arc Reactor */}
        <div
          className="absolute top-[16%] right-[14%] h-[54vh] w-[42vw] rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(224, 42, 54, 0.13) 0%, rgba(152, 26, 36, 0.06) 50%, transparent 100%)',
            filter: 'blur(58px)',
          }}
        />
      </div>

      {/* Layer 3: Subtle machined diagonal light shafts */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(122deg, transparent 0%, transparent 32%, rgba(148, 197, 255, 0.12) 44%, transparent 56%, transparent 74%, rgba(226, 184, 102, 0.07) 84%, transparent 94%)',
        }}
      />

      {/* Layer 4: Whisper-quiet architectural grid faded smoothly into edges */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage:
            'radial-gradient(ellipse 78% 72% at 50% 45%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.35) 58%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 78% 72% at 50% 45%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.35) 58%, transparent 100%)',
        }}
      />

      {/* Layer 5: Precision orbital arc watermark behind upper-right stage */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.14]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <circle cx="1010" cy="420" r="310" stroke="#94A3B8" strokeWidth="0.6" strokeDasharray="3 10" />
        <circle cx="1010" cy="420" r="460" stroke="#E2B866" strokeWidth="0.5" strokeDasharray="1 16" />
        <circle cx="1010" cy="420" r="610" stroke="#5CE1FF" strokeWidth="0.4" opacity="0.5" />
      </svg>

      {/* Layer 6: Anti-banding film grain */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '200px 200px',
        }}
      />

      {/* Layer 7: Soft cinematic edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 82% at 50% 48%, transparent 48%, rgba(4, 6, 12, 0.72) 100%)',
        }}
      />
    </div>
  )
}
