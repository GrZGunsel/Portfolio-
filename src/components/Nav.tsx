import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, ChevronRight, Menu, Play } from 'lucide-react'
import { useContainWheel } from '@/lib/useContainWheel'
import { useBackdropTone } from '@/lib/useBackdropTone'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import ClayAvatar from './ClayAvatar'
import ThemeToggle from './ThemeToggle'
import ContactSheet from './ContactSheet'
import { nav, person } from '@/data/site'

const sections = [
  { label: 'Overview', href: '#top' },
  ...nav.primary,
]
const secondary = nav.more.flatMap(({ label, href }) => (href ? [{ label, href }] : []))
const planned = nav.more.filter(({ href }) => !href)
type NavLists = { sections: { label: string; href: string }[]; secondary: { label: string; href: string }[]; planned: { label: string }[] }
const homeLists: NavLists = { sections, secondary, planned }
const iconProps = { strokeWidth: 1.75, 'aria-hidden': true } as const

/** The section on screen when the menu opens (the hash alone goes stale as the visitor scrolls). */
function useSectionInView(active: boolean, hrefs: string[], fallback: string) {
  const [href, setHref] = useState(fallback)
  useEffect(() => {
    if (!active) return
    const line = window.innerHeight * 0.4
    let found = '#top'
    for (const h of hrefs) {
      const el = document.getElementById(h.slice(1))
      if (el && el.getBoundingClientRect().top <= line) found = h
    }
    setHref(found)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])
  return href
}

function MobileMenu({ available, current, onReplayIntro, toHref = href => href, lists = homeLists }: { available: ReadonlySet<string>; current: string; onReplayIntro?: () => void; toHref?: (href: string) => string; lists?: NavLists }) {
  const { sections, secondary, planned } = lists
  const [open, setOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  useContainWheel(contentRef, open)
  const links = [...sections.filter(({ href }) => available.has(href)), ...secondary]
  const here = useSectionInView(open, links.map(({ href }) => href), current)
  const upcoming = [...sections.filter(({ href }) => !available.has(href)), ...planned]

  return (
    // A popover from the menu button, not a side drawer (Kshitiz 2026-12-11). Pours out as a droplet, like the contact card (.glass-pop).
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="size-11 rounded-full text-ink hover:bg-accent data-[state=open]:bg-accent md:hidden" aria-label="Open menu">
          <Menu size={20} {...iconProps} />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        align="end"
        sideOffset={10}
        collisionPadding={12}
        aria-label="Browse portfolio"
        className="glass-pop max-h-[calc(100dvh-6rem)] w-[min(calc(100vw-1.5rem),21rem)] gap-0 overflow-y-auto overscroll-contain rounded-[24px] p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-16px_rgb(0_0_0/0.22)] ring-black/[0.06] motion-reduce:animate-none"
      >
        {/* Touch rows: full-width 52px targets that light up under the thumb (data-pressed comes from lib/pressFeel).
            The section on screen gets a soft blue row and a dot in place of the arrow. */}
        <nav aria-label="Mobile" className="glass-stagger flex flex-col gap-0.5">
          {links.map(({ label, href }, i) => {
            const isHere = here === href
            return (
              <PopoverPrimitive.Close asChild key={href}>
                <a
                  href={toHref(href)}
                  aria-current={isHere ? 'location' : undefined}
                  className="group flex min-h-[54px] items-center gap-3.5 rounded-[16px] px-3.5 text-[17px] tracking-[-0.01em] text-ink transition-colors duration-150 select-none active:bg-ink/[0.06] data-pressed:bg-ink/[0.06] aria-[current=location]:bg-brand/[0.07] aria-[current=location]:font-medium aria-[current=location]:text-brand focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [@media(hover:hover)]:hover:bg-ink/[0.035]"
                >
                  <span aria-hidden="true" className="w-5 text-[13px] font-medium text-ink-3 tabular-nums group-aria-[current=location]:text-brand/70">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1">{label}</span>
                  {isHere ? (
                    <span aria-hidden="true" className="mr-1 size-1.5 rounded-full bg-brand shadow-[0_0_0_4px_rgb(0_102_204/0.12)]" />
                  ) : (
                    <ChevronRight size={15} {...iconProps} className="text-ink-3/70 transition-transform duration-150 group-data-pressed:translate-x-1 [@media(hover:hover)]:group-hover:translate-x-0.5" />
                  )}
                </a>
              </PopoverPrimitive.Close>
            )
          })}
        </nav>
        {onReplayIntro && (
          <div className="glass-stagger mx-1.5 mt-2 border-t border-hairline pt-2">
            <PopoverPrimitive.Close asChild>
              <button
                type="button"
                onClick={onReplayIntro}
                className="flex min-h-[48px] w-full items-center gap-3 rounded-[14px] px-3 text-[15px] font-medium text-brand hover:bg-brand/[0.06]"
              >
                <Play size={15} {...iconProps} />
                <span>Replay 3D intro</span>
              </button>
            </PopoverPrimitive.Close>
          </div>
        )}
        {upcoming.length > 0 && (
          <div className="glass-stagger mx-1.5 mt-2 border-t border-hairline px-2 pt-3.5 pb-2">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-ink">Upcoming</p>
              <span className="text-[13px] text-ink-3 tabular-nums">{upcoming.length} soon</span>
            </div>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {upcoming.map(({ label }) => (
                <li key={label} className="rounded-full bg-studio px-3 py-1.5 text-[13px] text-ink-2">
                  {label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

/** The intro avatar docks into the portfolio's floating navigation. */
/** tucked: slid up out of view while the visitor reads downward; keyboard focus brings it back (see .nav-tuck). */
/** page: on a page other than the homepage, the homepage section it belongs to (e.g. '#work'). Links then lead back to the homepage. */
export default function Nav({ docked, introActive, tucked = false, onContactOpenChange, onReplayIntro, page }: {
  docked: boolean
  introActive: boolean
  tucked?: boolean
  onContactOpenChange?: (open: boolean) => void
  onReplayIntro?: () => void
  page?: string
}) {
  const [available, setAvailable] = useState<ReadonlySet<string>>(() => new Set(page ? [...sections, ...secondary].map(({ href }) => href) : ['#top']))
  const [current, setCurrent] = useState(page ?? '#top')
  const bar = useRef<HTMLDivElement>(null)
  const tone = useBackdropTone(bar, typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light')
  const toHref = (href: string) => (page ? `/${href === '#top' ? '' : href}` : href)

  useEffect(() => {
    if (page) return
    const destinations = [...sections, ...secondary].flatMap(({ href }) => {
      const element = document.getElementById(href.slice(1))
      return element ? [{ href, element, top: 0 }] : []
    })
    const mounted = new Set(destinations.map(({ href }) => href))
    let raf = 0
    let currentHref: string | undefined
    let viewportLine = 0

    const mark = (href: string) => {
      if (href === currentHref) return
      currentHref = href
      setCurrent(href)
    }

    const updateOnScroll = () => {
      raf = 0
      const line = window.scrollY + viewportLine
      let found = '#top'
      for (const { href, top } of destinations) {
        if (top > line) break
        found = href
      }
      mark(found)
    }

    const scheduleUpdate = () => {
      if (!raf) raf = requestAnimationFrame(updateOnScroll)
    }

    const measureSections = () => {
      const y = window.scrollY
      viewportLine = window.innerHeight * 0.4
      destinations.forEach(item => { item.top = item.element.getBoundingClientRect().top + y })
      destinations.sort((a, b) => a.top - b.top)
      scheduleUpdate()
    }

    const updateLocation = () => {
      if (mounted.has(window.location.hash)) mark(window.location.hash)
      else updateOnScroll()
    }

    setAvailable(mounted)
    measureSections()
    updateLocation()
    const resize = new ResizeObserver(measureSections)
    for (const { element } of destinations) resize.observe(element)
    resize.observe(document.body)
    window.addEventListener('resize', measureSections)
    window.addEventListener('hashchange', updateLocation)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    return () => {
      resize.disconnect()
      window.removeEventListener('resize', measureSections)
      window.removeEventListener('hashchange', updateLocation)
      window.removeEventListener('scroll', scheduleUpdate)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [page])

  const fade = (delay: number) => ({
    initial: false as const,
    animate: { opacity: docked ? 1 : 0 },
    transition: { delay: docked ? delay : 0, duration: 0.3 },
  })
  const linkClass = 'inline-flex min-h-11 items-center rounded-full px-3 text-[13px] leading-none font-medium whitespace-nowrap text-ink-2 hover:bg-accent hover:text-ink'
  const upcoming = [...nav.primary.filter(({ href }) => !available.has(href)), ...planned]

  return (
    <header
      inert={introActive}
      data-tucked={tucked || undefined}
      className={`nav-tuck pointer-events-none fixed inset-x-0 top-0 flex justify-center px-3 pt-[calc(env(safe-area-inset-top)+0.625rem)] ${introActive ? 'z-[70]' : 'z-40'}`}
    >
      <div ref={bar} data-tone={tone} className={`nav-bar relative isolate flex w-full max-w-max items-center gap-1 rounded-full p-1.5 text-ink sm:gap-2 ${introActive ? '' : 'pointer-events-auto'}`}>
        <motion.div aria-hidden="true" className="liquid-glass nav-glass absolute inset-0 -z-10 rounded-full" {...fade(0)} />
        <a
          href={toHref('#top')}
          className="press flex min-h-11 min-w-0 items-center gap-2 rounded-full pr-2 pl-1 sm:pr-3"
          aria-label={`${person.shortName}, back to top`}
        >
          <span className="relative size-8 shrink-0" data-spec="avatar · 32 × 32">
            {docked && <ClayAvatar className="size-8 ring-1 ring-black/10" />}
          </span>
          <motion.span className="hidden truncate text-[14px] font-semibold tracking-[-0.016em] min-[410px]:block" {...fade(0.3)}>
            {person.shortName}
          </motion.span>
        </a>

        <motion.nav aria-label="Primary" className="hidden items-center gap-0.5 border-l border-hairline pl-2 md:flex" {...fade(0.2)}>
          {sections.filter(({ href }) => href !== '#top' && available.has(href)).map(({ label, href }) => (
              <a
                key={href}
                href={toHref(href)}
                aria-current={current === href ? 'location' : undefined}
                className={`${linkClass} press aria-[current=location]:bg-brand/10 aria-[current=location]:text-brand`}
              >
                {label}
              </a>
          ))}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" className={`press group gap-1.5 data-[state=open]:bg-accent data-[state=open]:text-ink ${linkClass}`}>
                More
                <ChevronDown
                  size={13}
                  {...iconProps}
                  className="transition-transform duration-200 ease-(--ease-out) group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" sideOffset={6} className="w-56 rounded-[18px] p-1.5 shadow-float motion-reduce:animate-none">
              {onReplayIntro && (
                <DropdownMenuItem onSelect={onReplayIntro} className="min-h-11 gap-2 rounded-[11px] px-2.5 font-medium text-brand focus:text-brand">
                  <Play size={14} {...iconProps} />
                  Replay 3D intro
                </DropdownMenuItem>
              )}
              {secondary.map(({ label, href }) => (
                <DropdownMenuItem key={href} asChild className="min-h-11 rounded-[11px] px-2.5">
                  <a href={toHref(href)} aria-current={current === href ? 'location' : undefined}>{label}</a>
                </DropdownMenuItem>
              ))}
              {upcoming.map(({ label }) => (
                <DropdownMenuItem key={label} disabled className="min-h-11 justify-between gap-4 rounded-[11px] px-2.5 data-disabled:opacity-100">
                  <span className="text-ink-3">{label}</span>
                  <span className="text-[13px] text-ink-3">Soon</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </motion.nav>

        <motion.div className="flex shrink-0 items-center gap-0.5 sm:gap-1" {...fade(0.2)}>
          <ThemeToggle />
          <ContactSheet variant="nav" onOpenChange={onContactOpenChange} />
          <MobileMenu available={available} current={current} onReplayIntro={onReplayIntro} toHref={toHref} />
        </motion.div>
      </div>
    </header>
  )
}
