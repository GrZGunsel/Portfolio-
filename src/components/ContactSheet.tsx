import { useId, useState } from 'react'
import { ArrowUpRight, Check, Copy, MessageCircle, X } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { contact } from '@/data/site'
import { useMedia } from '@/lib/useMedia'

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
    <Button variant="outline" size="sm" onClick={copy} className="h-11 w-[76px] shrink-0 rounded-full bg-white text-xs text-ink-2" aria-live="polite">
      {state === 'copied' ? <Check size={14} strokeWidth={1.75} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.75} aria-hidden="true" />}
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Failed' : 'Copy'}
    </Button>
  )
}

function ContactBody() {
  const social = 'inline-flex min-h-11 items-center gap-1 rounded-md text-sm font-medium text-ink-2 hover:text-brand'
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-studio px-3 py-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-3">Email</p>
          <a href={`mailto:${contact.email}`} className="mt-0.5 flex min-h-11 items-center rounded-sm text-[13px] font-semibold tracking-tight text-ink hover:text-brand [overflow-wrap:anywhere]"><span className="min-w-0">{contact.email}</span></a>
        </div>
        <CopyEmail />
      </div>
      <a href={contact.phoneHref} className="my-1 flex min-h-12 items-center justify-between gap-3 rounded-xl px-3 text-sm text-ink hover:bg-accent">
        <span className="text-xs font-medium text-ink-3">Phone</span>
        <span className="flex items-center gap-1.5 font-medium tabular-nums">
          {contact.phone} <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </a>
      <div className="flex items-center gap-5 border-t border-hairline px-1 pt-1">
        {[contact.github, contact.instagram].map(({ href, label, handle }) => (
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
const heading = 'text-[1.375rem] leading-tight font-semibold tracking-[-0.04em] text-ink'
const location = 'mt-0.5 text-xs text-ink-3'

function ContactIcon() {
  return (
    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-brand">
      <MessageCircle size={21} strokeWidth={1.75} />
    </span>
  )
}

/** Contact: origin-aware popover on desktop, bottom sheet on touch-width screens.
 *  primary = blue pill in the toolbar; secondary = outline pill beside "See the work". */
export default function ContactSheet({ variant = 'primary', onOpenChange }: {
  variant?: 'primary' | 'secondary' | 'nav'
  onOpenChange?: (open: boolean) => void
}) {
  const desktop = useMedia('(min-width: 768px)')
  const [open, setOpen] = useState(false)
  const titleId = useId()
  function changeOpen(next: boolean) {
    setOpen(next)
    onOpenChange?.(next)
  }
  const trigger =
    variant === 'secondary' ? (
      <Button
        variant="outline"
        className="h-11 rounded-full border-brand bg-transparent px-5 text-[15px] font-normal text-brand hover:bg-brand/[0.06] hover:text-brand"
      >
        Contact
      </Button>
    ) : (
      <Button className={variant === 'nav'
        ? 'h-11 gap-1.5 rounded-full bg-ink px-3 text-[13px] font-semibold text-white hover:bg-[#38383A] sm:px-4'
        : 'h-8 rounded-full px-3.5 text-[13px] font-normal'}>
        {variant === 'nav' ? 'Say hello' : 'Contact'}
        {variant === 'nav' && <span aria-hidden="true" className="contact-wave-hand inline-block text-base leading-none">👋</span>}
      </Button>
    )

  if (desktop) {
    return (
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
        <PopoverContent
          aria-labelledby={titleId}
          align={variant === 'secondary' ? 'start' : 'end'}
          sideOffset={10}
          className="contact-bubble w-[23rem] max-w-[calc(100vw-1.5rem)] gap-4 rounded-[20px] p-4 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.28)] motion-reduce:animate-none"
        >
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
          <ContactBody />
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="bottom"
        className="contact-bubble-sheet max-h-[100dvh] gap-5 overflow-y-auto overscroll-contain rounded-t-[22px] px-5 pt-6 pb-[calc(1rem+env(safe-area-inset-bottom))] motion-reduce:animate-none"
      >
        <div className={`${header} pr-10`}>
          <ContactIcon />
          <div>
            <SheetTitle className={heading}>{title}</SheetTitle>
            <SheetDescription className={location}>{blurb}</SheetDescription>
          </div>
        </div>
        <ContactBody />
      </SheetContent>
    </Sheet>
  )
}
