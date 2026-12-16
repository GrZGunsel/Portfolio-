import { scrollReveal } from '@/lib/scrollReveal'
import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Instagram,
  Linkedin,
  Mail,
  Phone,
} from 'lucide-react'
import { contact, person } from '@/data/site'
import ContactForm from './ContactForm'
import SectionHead from './SectionHead'

const OPEN_TO = [
  'Product UI & design systems',
  'React & TypeScript front-end builds',
  'UI/UX lecturing & workshops',
] as const

const FOOTER_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Craft', href: '#craft' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Archive', href: '/projects/' },
] as const

const SOCIAL_LINKS = [
  { ...contact.linkedin, icon: Linkedin },
  { ...contact.github, icon: Code2 },
  { ...contact.instagram, icon: Instagram },
] as const

function formatNepalTime(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kathmandu',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date())
  } catch {
    return 'UTC+5:45'
  }
}

function CopyEmailButton() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Email address copied' : 'Copy email address'}
      className={`inline-flex min-h-10 w-[88px] shrink-0 items-center justify-center gap-1.5 rounded-full border text-[12px] font-semibold transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
        copied
          ? 'border-[#237149]/35 bg-[#237149]/10 text-[#237149] dark:border-[#30d158]/40 dark:bg-[#30d158]/15 dark:text-[#6ee79c]'
          : 'border-hairline bg-studio text-ink-2 hover:border-ink/25 hover:text-ink'
      }`}
    >
      {copied ? (
        <Check size={14} strokeWidth={2} aria-hidden="true" />
      ) : (
        <Copy size={14} strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  )
}

export default function Contact() {
  const still = useReducedMotion() ?? false
  const [nepalTime, setNepalTime] = useState<string>(formatNepalTime)
  const year = new Date().getFullYear()

  useEffect(() => {
    const id = window.setInterval(() => setNepalTime(formatNepalTime()), 60000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <footer
      id="contact"
      aria-labelledby="contact-title"
      className="scroll-mt-20 border-t border-hairline bg-canvas text-ink"
    >
      <div className="wrap section-y">
        {/* Top Editorial Opener + Calm Availability Line */}
        <div
          className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between"
        >
          <SectionHead
            id="contact-title"
            title="Let’s build something worth using."
            lead="Available for product design, front-end builds, and UI/UX lecturing — or just a good conversation."
          />

          <motion.div {...scrollReveal(still, 0.1)} className="flex shrink-0 items-center gap-3.5">
            <img
              src="/assets/nav-clay-avatar.jpg"
              alt=""
              width={44}
              height={44}
              loading="lazy"
              decoding="async"
              aria-hidden="true"
              className="size-11 rounded-full object-cover ring-1 ring-hairline"
            />
            <div>
              <p className="text-[14px] font-semibold text-ink">{person.shortName}</p>
              <p className="type-meta mt-0.5 flex items-center gap-1.5 tabular-nums">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#30d158]" />
                <span>
                  {person.location} · {nepalTime}
                </span>
              </p>
            </div>
          </motion.div>
        </div>

        {/* Asymmetric 2-Column Editorial Split */}
        <div className="mt-14 grid gap-12 border-t border-hairline pt-12 lg:mt-16 lg:grid-cols-12 lg:gap-16 lg:pt-14">
          {/* Left: Hairline Direct Channels Ledger */}
          <motion.div
            {...scrollReveal(still)}
            className="min-w-0 space-y-6 lg:col-span-5"
          >
            <div>
              <p className="type-meta">Direct email</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex min-h-11 min-w-0 items-center gap-2.5 text-[clamp(1.0625rem,1.6vw,1.3125rem)] font-semibold tracking-[-0.02em] text-ink transition-colors duration-150 hover:text-brand [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus"
                >
                  <Mail size={18} strokeWidth={1.75} className="shrink-0 text-brand" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
                <CopyEmailButton />
              </div>
            </div>

            <div className="border-t border-hairline pt-6">
              <p className="type-meta">Phone</p>
              <a
                href={contact.phoneHref}
                className="group mt-1.5 inline-flex min-h-11 items-center gap-2.5 text-[16px] font-medium tabular-nums text-ink transition-colors duration-150 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus"
              >
                <Phone size={17} strokeWidth={1.75} className="shrink-0 text-ink-3 group-hover:text-brand" aria-hidden="true" />
                <span>{contact.phone}</span>
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.75}
                  className="shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
                  aria-hidden="true"
                />
              </a>
            </div>

            <div className="border-t border-hairline pt-6">
              <p className="type-meta">Open to</p>
              <ul className="mt-2.5 space-y-1.5 text-[15px] text-ink-2">
                {OPEN_TO.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="border-t border-hairline pt-6">
              <p className="type-meta">Elsewhere</p>
              <ul className="mt-3 flex flex-wrap gap-2.5">
                {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-hairline bg-studio/70 px-4 text-[13px] font-medium text-ink-2 transition-[border-color,color,transform] duration-150 hover:border-ink/25 hover:text-ink active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
                      <span>{label}</span>
                      <ArrowUpRight
                        size={12}
                        strokeWidth={1.75}
                        className="text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Right: Clean Studio Composer */}
          <motion.div
            {...scrollReveal(still, 0.06)}
            className="min-w-0 lg:col-span-7"
          >
            <ContactForm />
          </motion.div>
        </div>
      </div>

      {/* Architectural Studio Footer */}
      <div className="wrap">
        <motion.div {...scrollReveal(still)} className="grid gap-8 border-t border-hairline pt-10 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:grid-cols-2 sm:pb-12 lg:grid-cols-[1.2fr_1.4fr_auto] lg:items-center">
          <div>
            <p className="text-[14px] font-semibold text-ink">{person.name}</p>
            <p className="type-meta mt-1">
              Senior UI/UX Designer &amp; Lecturer · {person.location}
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
              {FOOTER_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-[13px] font-medium text-ink-2 transition-colors duration-150 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-4 lg:justify-end">
            <p className="type-meta tabular-nums">© {year}</p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-hairline bg-studio px-4 text-[13px] font-medium text-ink transition-[border-color,transform] duration-150 hover:border-ink/25 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span>Back to top</span>
              <ArrowUp size={13} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>
    </footer>
  )
}
