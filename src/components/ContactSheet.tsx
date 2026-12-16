import { useId, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Hand, MessageCircle, X } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { contact } from '@/data/site'
import { useContainWheel } from '@/lib/useContainWheel'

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
    <Button variant="outline" size="sm" onClick={copy} className="type-meta h-11 w-20 shrink-0 rounded-full bg-canvas px-1 text-ink-2" aria-live="polite">
      {state === 'copied' ? <Check size={14} strokeWidth={1.75} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.75} aria-hidden="true" />}
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Failed' : 'Copy'}
    </Button>
  )
}

function ContactBody({ onCompose }: { onCompose: () => void }) {
  const social = 'inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-hairline px-2 text-xs font-medium text-ink-2 hover:bg-accent hover:text-ink'
  return (
    <div>
      <a href="#contact" onClick={onCompose} className="contact-message mb-3 flex min-h-12 items-center justify-between rounded-full px-4 text-sm font-semibold">Write a message <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" /></a>
      <div className="overflow-hidden rounded-[18px] border border-hairline bg-studio/65">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 pt-2">
          <div className="min-w-0">
            <p className="type-meta">Email</p>
            <a href={`mailto:${contact.email}`} className="mt-0.5 flex min-h-11 items-center rounded-sm text-[13px] font-semibold tracking-tight text-ink hover:text-brand [overflow-wrap:anywhere]"><span className="min-w-0">{contact.email}</span></a>
          </div>
          <CopyEmail />
        </div>
        <a href={contact.phoneHref} className="flex min-h-12 items-center justify-between gap-2 border-t border-hairline px-3 text-sm text-ink hover:bg-accent">
          <span className="type-meta">Phone</span>
          <span className="flex items-center gap-1.5 font-medium tabular-nums">
            {contact.phone} <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </a>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
        {[contact.linkedin, contact.github, contact.instagram].map(({ href, label, handle }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" className={social} title={handle}>
            {label} <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  )
}

const title = 'Say hello'
const blurb = 'Lalitpur, Nepal · UTC+5:45'
const header = 'flex items-center gap-3'
const heading = 'type-title text-ink'
const location = 'type-meta mt-0.5'

function ContactIcon() {
  return (
    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-pastel-sky text-brand">
      <MessageCircle size={21} strokeWidth={1.75} />
    </span>
  )
}

/** Contact: origin-aware popover at every width.
 *  primary = blue pill in the toolbar; secondary = outline pill beside "View selected work". */
export default function ContactSheet({ variant = 'primary', onOpenChange }: {
  variant?: 'primary' | 'secondary' | 'nav'
  onOpenChange?: (open: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  useContainWheel(contentRef, open)
  const titleId = useId()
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

  // Keep the popover anchored to the trigger at every width.
  return (
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          ref={contentRef}
          aria-labelledby={titleId}
          align={variant === 'secondary' ? 'start' : 'end'}
          sideOffset={10}
          collisionPadding={12}
          className="contact-bubble w-[23rem] max-w-[calc(100vw-1.5rem)] overflow-y-auto overscroll-contain rounded-[26px] p-4 shadow-float"
        >
          <div className="flex flex-col gap-4">
            <div className={header}>
              <ContactIcon />
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className={heading}>{title}</h2>
                <p className={location}>{blurb}</p>
              </div>
              <PopoverPrimitive.Close asChild>
                <button type="button" aria-label="Close contact" className="press grid size-11 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-accent hover:text-ink">
                  <X size={17} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </PopoverPrimitive.Close>
            </div>
            <ContactBody onCompose={() => changeOpen(false)} />
          </div>
        </PopoverContent>
      </Popover>
  )
}
