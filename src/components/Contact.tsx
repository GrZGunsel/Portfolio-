import { useState } from 'react'
import { ArrowUpRight, Check, Code2, Copy, Instagram, Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import { contact, person } from '@/data/site'
import ContactForm from './ContactForm'
import SectionHead from './SectionHead'

const icon = { size: 16, strokeWidth: 1.6, 'aria-hidden': true } as const

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch { setCopied(false) }
  }
  return <button type="button" onClick={copy} aria-label={copied ? 'Email address copied' : 'Copy email address'} title={copied ? 'Copied' : 'Copy email'} className="contact-glass-action grid size-11 shrink-0 place-items-center rounded-full border border-black/10 bg-white/40 text-ink-2 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus">{copied ? <Check {...icon} /> : <Copy {...icon} />}</button>
}

export default function Contact() {
  const year = new Date().getFullYear()
  return (
    <footer id="contact" aria-labelledby="contact-title" className="scroll-mt-20 border-t border-black/[0.06] bg-studio text-ink">
      <div className="wrap section-y">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="min-w-0">
            <SectionHead id="contact-title" title="Let’s make something good." lead="A product to design, an idea to build, or a class to inspire. Tell me what you have in mind." />
            <div className="mt-6 flex flex-wrap gap-2 text-[13px] font-medium text-ink-2">{['Product design', 'Front-end builds', 'UI/UX teaching'].map(item => <span key={item} className="rounded-full border border-black/[0.08] px-3 py-2">{item}</span>)}</div>
            <div className="contact-glass-ground relative isolate mt-9">
            <div className="liquid-glass contact-glass space-y-6 rounded-[28px] p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[16px] text-ink-3">Prefer to write directly?</p>
                  <CopyEmail />
                </div>
                <a href={`mailto:${contact.email}`} className="contact-glass-action mt-2 flex min-h-11 items-center gap-3 rounded-xl text-[20px] leading-snug font-semibold tracking-[-0.025em] text-ink hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus sm:text-[24px] lg:text-[22px] xl:text-[26px]">
                  <Mail {...icon} size={24} className="shrink-0 text-brand" />
                  <span className="min-w-0 [overflow-wrap:anywhere]">{contact.email}</span>
                </a>
              </div>
              <a href={contact.phoneHref} className="contact-glass-action flex min-h-11 max-w-full items-center gap-3 rounded-xl text-[20px] leading-snug font-medium tabular-nums text-ink-2 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus sm:text-[22px]">
                <Phone {...icon} size={24} className="shrink-0" />{contact.phone}<ArrowUpRight size={18} className="shrink-0" aria-hidden="true" />
              </a>
              <p className="flex items-start gap-3 text-[17px] leading-relaxed text-ink-2 sm:text-[18px]">
                <MapPin {...icon} size={24} className="mt-0.5 shrink-0 text-ink-3" /><span>{person.location} · <span className="whitespace-nowrap">UTC+5:45</span></span>
              </p>
            </div>
            </div>
          </div>
          <ContactForm />
        </div>
      </div>
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-black/[0.08] pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-[13px] text-ink-3 sm:pb-8">
          <p>© {year} {person.name}</p>
          <ul className="flex flex-wrap items-center gap-5">{[{ ...contact.linkedin, icon: Linkedin }, { ...contact.github, icon: Code2 }, { ...contact.instagram, icon: Instagram }].map(({ label, href, icon: Icon }) => <li key={label}><a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-medium transition-colors hover:text-brand"><Icon size={13} aria-hidden="true" />{label}<ArrowUpRight size={11} aria-hidden="true" /></a></li>)}</ul>
        </div>
      </div>
    </footer>
  )
}
