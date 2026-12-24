import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Phone } from 'lucide-react'
import { profile } from '../data/portfolio'

export function Footer() {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <footer
      id="contact"
      className="relative z-20 border-t border-[#D9A441]/20 bg-[#08070A]"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-12 pt-20 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[#D9A441]/15">
          <div className="lg:col-span-8">
            <p className="font-mono-meta text-xs text-[#5CE1FF] mb-3">
              {profile.availability}
            </p>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-[#F4F4F5]">
              Let&apos;s build something together
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-[1.68] text-[#C4C4CC]">
              If you have an internship, a freelance project, or want to talk code and physics, reach out directly.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="glass-panel inline-flex items-center gap-2.5 rounded-lg px-5 py-3 font-mono-meta text-xs sm:text-sm text-[#F4F4F5] transition-colors hover:border-[#D9A441]/55 cursor-pointer"
                aria-label="Copy email address"
              >
                <span>{profile.email}</span>
                {copied ? (
                  <Check className="h-4 w-4 text-[#5CE1FF]" />
                ) : (
                  <Copy className="h-4 w-4 text-[#8A8A94]" />
                )}
              </button>

              <a
                href={profile.phoneHref}
                className="glass-panel inline-flex items-center gap-2 rounded-lg px-5 py-3 font-mono-meta text-xs sm:text-sm text-[#C4C4CC] transition-colors hover:text-[#F4F4F5] hover:border-[#D9A441]/55"
              >
                <Phone className="h-4 w-4 text-[#8A8A94]" />
                <span>{profile.phone}</span>
              </a>

              {copied && (
                <span className="font-mono-meta text-xs text-[#5CE1FF]">Copied</span>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-end gap-6">
            <div>
              <p className="font-mono-meta text-xs text-[#8A8A94] mb-3">Links</p>
              <ul className="space-y-2">
                <li>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1.5 text-sm text-[#C4C4CC] transition-colors hover:text-[#F4F4F5]"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-4 w-4 text-[#8A8A94] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5CE1FF]" />
                  </a>
                </li>
                <li>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1.5 text-sm text-[#C4C4CC] transition-colors hover:text-[#F4F4F5]"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-4 w-4 text-[#8A8A94] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#5CE1FF]" />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono-meta text-xs text-[#8A8A94] mb-1">Location</p>
              <p className="text-sm text-[#F4F4F5]">{profile.location}</p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#8A8A94]">
          <p>© 2026 {profile.name}</p>
          <p>{profile.footerNote}</p>
        </div>
      </div>
    </footer>
  )
}
