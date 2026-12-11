import { useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll } from 'framer-motion'
import { useScrub } from '@/lib/useScrub'
import { Call, Code, Copy, Instagram, TickCircle } from 'iconsax-react'
import { contact, person } from '@/data/site'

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
  // Scrubbed with the last screen of scroll: the words settle first, the waving figure rises behind them.
  const { scrollYProgress: p } = useScroll({ target: footer, offset: ['start end', 'end end'] })
  const textY = useScrub(p, [0, 0.7], [90, 0])
  const textO = useScrub(p, [0.05, 0.5], [0, 1])
  const figY = useScrub(p, [0.1, 1], [180, 0])
  const figS = useScrub(p, [0.1, 1], [0.86, 1])
  const figO = useScrub(p, [0.15, 0.6], [0, 1])
  const year = new Date().getFullYear()
  const link = 'flex min-h-11 items-center gap-2.5 text-[17px] text-[#2997ff] hover:underline underline-offset-4'

  return (
    <footer ref={footer} id="contact" aria-labelledby="contact-title" className="overflow-hidden border-t border-white/10 bg-black pt-24 pb-[calc(2rem+env(safe-area-inset-bottom))] text-white lg:pt-32">
      <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-10">
        <motion.div
          className="lg:col-span-7"
          style={reduce ? undefined : { y: textY, opacity: textO }}
        >
          <h2 id="contact-title" className="text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.07] font-semibold tracking-[-0.02em]">
            Let’s build something calm.
          </h2>
          <p className="mt-4 max-w-[520px] text-[17px] leading-[1.47] tracking-[-0.022em] text-[#cccccc]">
            Senior roles, product builds, or a talk for your design students. {person.location}, UTC+5:45.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${contact.email}`}
              className="min-w-0 truncate text-[clamp(1.25rem,2.6vw,2rem)] font-semibold tracking-[-0.015em] text-white underline decoration-white/30 decoration-1 underline-offset-[6px] hover:decoration-white"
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
          </ul>
        </motion.div>

        <motion.div
          className="lg:col-span-5"
          style={reduce ? undefined : { y: figY, scale: figS, opacity: figO }}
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

      <div className="mx-auto mt-16 flex max-w-[1180px] flex-wrap justify-between gap-2 border-t border-white/10 px-5 pt-6 text-[12px] text-[#7a7a7a] sm:px-8 lg:px-10">
        <p>© {year} {person.name}</p>
        <p>Built with React, Tailwind and Motion.</p>
      </div>
    </footer>
  )
}
