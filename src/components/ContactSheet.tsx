import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, Github, Hand, Instagram, Linkedin, X } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { contact } from '@/data/site'
import { useContainWheel } from '@/lib/useContainWheel'

/** Kathmandu time, updated every half minute, so people know when a reply is likely. */
function useLocalTime() {
  const format = () => new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kathmandu' }).format(new Date())
  const [time, setTime] = useState(format)
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

const CvViewer = lazy(() => import('./CvViewer'))

const cvUrl = '/assets/kshitiz-moktan-tamang-cv.pdf'
const cvThumb = '/assets/kshitiz-moktan-tamang-cv-thumb.webp'
const cvFile = 'Kshitiz-Moktan-Tamang-CV.pdf'

/** Left panel: the CV page itself. Hover it for "View CV"; click to read it here (download lives in the reader). */
function CvPanel({ onRead }: { onRead: () => void }) {
  return (
    <section aria-labelledby="cv-panel-title" className="flex min-w-0 flex-col p-6 sm:p-7">
      <h3 id="cv-panel-title" className="text-[19px] font-semibold tracking-[-0.015em]">Curriculum vitae</h3>
      <p className="mt-1 text-[14px] text-ink-2">One page: experience, selected work, education and skills.</p>

      <div className="flex flex-1 items-center justify-center py-6">
        <button type="button" onClick={onRead} aria-label="View CV"
          className="group/cv relative block w-[15rem] max-w-full rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus">
          <span className="relative block overflow-hidden rounded-[6px] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.08),0_22px_40px_-22px_rgb(0_0_0/0.4)] ring-1 ring-black/[0.06] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/cv:-translate-y-1 motion-reduce:transition-none">
            <img src={cvThumb} width={452} height={640} alt="" className="block aspect-[452/640] w-full object-cover object-top" />
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-ink/0 transition-colors duration-200 ease-out group-hover/cv:bg-ink/35 group-focus-visible/cv:bg-ink/35">
              <span className="translate-y-1 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink opacity-0 shadow-sm transition-[opacity,transform] duration-200 ease-out group-hover/cv:translate-y-0 group-hover/cv:opacity-100 group-focus-visible/cv:translate-y-0 group-focus-visible/cv:opacity-100">View CV</span>
            </span>
          </span>
        </button>
      </div>
    </section>
  )
}

/** A small Copy button whose icon becomes a check once the email is on the clipboard. */
function CopyEmail() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setState('copied')
    } catch {
      setState('failed')
    }
    window.setTimeout(() => setState('idle'), 1600)
  }
  return (
    <button type="button" onClick={copy} aria-label="Copy email"
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-ink-2 ring-1 ring-hairline transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-ink active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
      <span className="relative grid size-4 place-items-center">
        <Copy size={14} strokeWidth={1.75} aria-hidden="true" className={`absolute transition-[opacity,transform] duration-200 ease-out ${state === 'copied' ? 'scale-50 opacity-0' : 'opacity-100'}`} />
        <Check size={15} strokeWidth={2} aria-hidden="true" className={`absolute text-brand transition-[opacity,transform] duration-200 ease-out ${state === 'copied' ? 'opacity-100' : 'scale-50 opacity-0'}`} />
      </span>
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Failed' : 'Copy'}
      <span aria-live="polite" className="sr-only">{state === 'copied' ? 'Email copied' : ''}</span>
    </button>
  )
}

/** Right panel: the email leads, the phone follows, one button to write, then where else to find me. */
function ContactPanel({ onCompose }: { onCompose: () => void }) {
  const time = useLocalTime()
  const socials = [
    { ...contact.linkedin, icon: Linkedin },
    { ...contact.github, icon: Github },
    { ...contact.instagram, icon: Instagram },
  ]
  return (
    <section aria-labelledby="contact-panel-title" className="flex min-w-0 flex-col p-6 sm:p-7">
      <h2 id="contact-panel-title" className="pr-10 text-[19px] font-semibold tracking-[-0.015em]">Say hello</h2>
      <p className="mt-1 flex items-center gap-1.5 text-[14px] text-ink-2">
        <span aria-hidden="true" className="size-2 rounded-full bg-[#34c759]" />{time} in Lalitpur, Nepal
      </p>

      <div className="mt-7 flex items-center justify-between gap-3">
        <a href={`mailto:${contact.email}`} className="min-w-0 truncate text-[17px] font-semibold tracking-[-0.02em] text-ink transition-colors duration-150 hover:text-brand">{contact.email}</a>
        <CopyEmail />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <a href={contact.phoneHref} className="text-[15px] font-medium text-ink-2 tabular-nums transition-colors duration-150 hover:text-ink">{contact.phone}</a>
        <a href={contact.phoneHref} className="inline-flex h-9 items-center rounded-full px-3 text-[13px] font-semibold text-ink-2 ring-1 ring-hairline transition-[background-color,color] duration-150 hover:bg-accent hover:text-ink">Call</a>
      </div>

      <a href={window.location.pathname === '/' ? '#contact' : '/#contact'} onClick={onCompose}
        className="contact-message mt-7 flex min-h-12 items-center justify-between rounded-full px-5 text-[14px] font-semibold transition-transform duration-150 ease-out active:scale-[0.98]">
        Write a message <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </a>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-hairline pt-4">
        {socials.map(({ href, label, icon: Icon }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer"
            className="group/link inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-ink-2 transition-colors duration-150 hover:text-ink">
            <Icon size={16} strokeWidth={1.75} aria-hidden="true" />{label}
            <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" className="opacity-40 transition-[opacity,transform] duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:opacity-100" />
          </a>
        ))}
      </div>

      <p className="mt-auto pt-5 text-[13px] leading-relaxed text-ink-2">
        <span className="font-medium text-ink">Open to </span>product UI and design systems, React and TypeScript front-end builds, and UI/UX lecturing and workshops.
      </p>
    </section>
  )
}

/** Say hello: one white surface from the button, the CV on the left and how to reach me on the right. */
export default function ContactSheet({ variant = 'primary', onOpenChange }: {
  variant?: 'primary' | 'secondary' | 'nav'
  onOpenChange?: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const [cvOpen, setCvOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  useContainWheel(contentRef, open)
  function changeOpen(next: boolean) {
    setOpen(next)
    onOpenChange?.(next)
  }
  const trigger =
    variant === 'secondary' ? (
      <Button
        variant="outline"
        className="contact-bubble-trigger h-11 rounded-full border-brand bg-transparent px-4 text-sm font-semibold text-brand hover:bg-brand/[0.06] hover:text-brand sm:px-5"
      >
        Say hello
      </Button>
    ) : (
      <Button className={`contact-bubble-trigger ${variant === 'nav'
        ? 'h-11 gap-1.5 rounded-full bg-ink px-3 text-[13px] font-semibold text-white hover:bg-[#38383A] sm:px-4'
        : 'h-11 rounded-full px-3.5 text-[13px] font-normal'}`}>
        {variant === 'nav' ? 'Say hello' : 'Contact'}
        {variant === 'nav' && <Hand aria-hidden="true" strokeWidth={1.75} className="contact-wave-hand size-4" />}
      </Button>
    )

  return (
    <>
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          ref={contentRef}
          aria-labelledby="contact-panel-title"
          align={variant === 'secondary' ? 'start' : 'end'}
          sideOffset={10}
          collisionPadding={12}
          className="contact-bubble w-[50rem] max-w-[calc(100vw-1.5rem)] max-h-[min(calc(100dvh-6rem),46rem)] overflow-y-auto overscroll-contain rounded-[24px] bg-canvas p-0 shadow-float"
        >
          <div className="relative grid grid-cols-[minmax(0,1fr)] md:grid-cols-2">
            {/* On phones the contact details come first; side by side, the CV sits on the left. */}
            <div className="order-2 grid min-w-0 border-t border-hairline md:order-1 md:border-t-0 md:border-r"><CvPanel onRead={() => { changeOpen(false); setCvOpen(true) }} /></div>
            <div className="order-1 grid min-w-0 md:order-2"><ContactPanel onCompose={() => changeOpen(false)} /></div>
            <PopoverPrimitive.Close asChild>
              <button type="button" aria-label="Close" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-ink-3 transition-colors duration-150 hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-focus">
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </PopoverPrimitive.Close>
          </div>
        </PopoverContent>
      </Popover>
      <CvPreview open={cvOpen} onOpenChange={setCvOpen} />
    </>
  )
}

/** The CV, read in our own plain viewer: the pages on a quiet background, download in the footer. */
function CvPreview({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[min(calc(100dvh-2rem),62rem)] max-w-[min(calc(100%-1.5rem),52rem)] flex-col gap-0 overflow-hidden p-0 text-ink sm:max-w-[min(calc(100%-2rem),52rem)]">
        <DialogHeader className="border-b border-hairline py-4 pr-16 pl-5 text-left sm:pl-6">
          <DialogTitle className="text-lg">Curriculum vitae</DialogTitle>
          <DialogDescription className="text-[13px]">Kshitiz Moktan Tamang · Senior UI/UX Designer & Lecturer</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-studio px-4 py-6 sm:px-10 sm:py-10">
          {open && (
            <Suspense fallback={<div aria-hidden="true" className="mx-auto aspect-[1/1.414] max-w-[46rem] rounded-[4px] bg-white/80" />}>
              <CvViewer url={cvUrl} title="Kshitiz Moktan Tamang CV" />
            </Suspense>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-hairline px-5 py-3 sm:px-6">
          <a href={cvUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-[13px] font-semibold text-ink-2 hover:text-ink">
            Open in new tab <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </a>
          <Button asChild className="h-11 rounded-full px-5 text-[14px] font-semibold">
            <a href={cvUrl} download={cvFile}><Download size={16} strokeWidth={1.75} aria-hidden="true" />Download PDF</a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
