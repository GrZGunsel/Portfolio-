import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import { useScrub } from '@/lib/useScrub'
import { Call, Code, Copy, Instagram, TickCircle } from 'iconsax-react'
import { Linkedin } from 'lucide-react'
import { contact, person } from '@/data/site'
import SectionHead from './SectionHead'

const icon = { size: 18, color: 'currentColor', variant: 'Linear' } as const

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard blocked: the mailto link beside it still works */
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className="press flex h-11 w-[104px] items-center justify-center gap-1.5 rounded-full border border-white/25 text-[14px] text-white hover:border-white/60"
    >
      {copied ? <TickCircle {...icon} size={16} /> : <Copy {...icon} size={16} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

export default function Contact() {
  const reduce = useReducedMotion() ?? false
  const footer = useRef<HTMLElement>(null)
  // The figure rises as the footer comes into view. Contact information stays readable throughout.
  const { scrollYProgress: p } = useScroll({ target: footer, offset: ['start end', 'end end'] })
  const figY = useScrub(p, [0.1, 1], [70, 0])
  const year = new Date().getFullYear()
  const link = 'type-body flex min-h-11 items-center gap-2.5 text-white hover:underline underline-offset-4'

  return (
    <footer ref={footer} id="contact" aria-labelledby="contact-title" className="overflow-hidden bg-black text-white">
      <div className="wrap section-y grid items-center gap-10 border-t border-white/10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHead
            dark
            id="contact-title"
            title="Let’s build something calm."
            lead={`Senior roles, product builds, or a talk for your design students. ${person.location}, UTC+5:45.`}
          />

          <div className="mt-12 flex flex-wrap items-center gap-3 lg:mt-16">
            <a
              href={`mailto:${contact.email}`}
              className="type-title inline-flex min-h-11 min-w-0 items-center text-white underline decoration-white/30 underline-offset-[6px] [overflow-wrap:anywhere] hover:decoration-white"
            >
              {contact.email}
            </a>
            <CopyEmail />
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-1">
            <li>
              <a href={contact.phoneHref} className={`${link} tabular-nums`}>
                <Call {...icon} />
                {contact.phone}
              </a>
            </li>
            <li>
              <a href={contact.github.href} target="_blank" rel="noreferrer" className={link}>
                <Code {...icon} />
                {contact.github.handle}
              </a>
            </li>
            <li>
              <a href={contact.instagram.href} target="_blank" rel="noreferrer" className={link}>
                <Instagram {...icon} />
                {contact.instagram.handle}
              </a>
            </li>
            <li>
              <a href={contact.linkedin.href} target="_blank" rel="noreferrer" className={link}>
                <Linkedin size={18} strokeWidth={1.5} aria-hidden="true" />
                {contact.linkedin.label}
              </a>
            </li>
          </ul>
        </div>

        <motion.div
          className="lg:col-span-5"
          style={reduce ? undefined : { y: figY }}
        >
          <img
            src="/assets/outro-wave-char.jpg"
            width={1448}
            height={1086}
            alt="Clay figure of Kshitiz waving goodbye"
            loading="lazy"
            className="mx-auto block h-auto w-full max-w-[520px] select-none"
            draggable={false}
            // The render's near-black ground feathers into true black: a mask, not a blend
            style={{
              maskImage: 'radial-gradient(ellipse 58% 62% at 50% 50%, #000 60%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 58% 62% at 50% 50%, #000 60%, transparent 100%)',
            }}
          />
        </motion.div>
      </div>

      <div className="wrap">
        <div className="type-meta flex flex-wrap justify-between gap-2 border-t border-white/10 pt-6 pb-[calc(2rem+env(safe-area-inset-bottom))] text-white/65">
          <p>© {year} {person.name}</p>
          <p>Built with React, Tailwind and Motion.</p>
        </div>
      </div>
    </footer>
  )
}
