import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown2, ArrowRight2, HambergerMenu } from 'iconsax-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import ClayAvatar from './ClayAvatar'
import ContactSheet from './ContactSheet'
import { nav, person } from '@/data/site'

const sections = [
  { label: 'Overview', href: '#top' },
  ...nav.primary,
  { label: 'Fintech', href: '#underwriting' },
  { label: 'Tokens', href: '#tokens' },
]
const secondary = nav.more.flatMap(({ label, href }) => (href ? [{ label, href }] : []))
const planned = nav.more.filter(({ href }) => !href)
const icon = { color: 'currentColor', variant: 'Linear' } as const

function MobileMenu({ available, current }: { available: ReadonlySet<string>; current: string }) {
  const upcoming = [...sections.filter(({ href }) => !available.has(href)), ...planned]

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="size-11 rounded-full text-ink hover:bg-accent md:hidden" aria-label="Open menu">
          <HambergerMenu size={20} {...icon} />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="h-[100dvh] w-[min(90vw,24rem)] gap-0 overflow-y-auto overscroll-contain px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] motion-reduce:animate-none"
      >
        <SheetTitle className="pr-10 text-[21px] font-semibold tracking-[-0.02em]">Browse portfolio</SheetTitle>
        <SheetDescription className="sr-only">Sections and pages in Kshitiz Moktan’s portfolio.</SheetDescription>
        <nav aria-label="Mobile" className="mt-5 flex flex-col divide-y divide-hairline">
          {[...sections.filter(({ href }) => available.has(href)), ...secondary].map(({ label, href }) => (
            <SheetClose asChild key={href}>
              <a
                href={href}
                aria-current={current === href ? 'location' : undefined}
                className="press flex min-h-12 items-center justify-between gap-3 text-[17px] text-ink aria-[current=location]:text-brand"
              >
                {label}
                <ArrowRight2 size={16} {...icon} className="text-ink-3" />
              </a>
            </SheetClose>
          ))}
        </nav>
        {upcoming.length > 0 && (
          <div className="mt-7 border-t border-hairline pt-5">
            <p className="text-[13px] font-semibold text-ink">Upcoming</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 text-[13px] text-ink-3">
              {upcoming.map(({ label }) => (
                <li key={label} className="py-1.5">
                  {label}
                </li>
              ))}
            </ul>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

/** The intro avatar docks into the portfolio's floating navigation. */
/** tucked: slid up out of view while the visitor reads downward; keyboard focus brings it back (see .nav-tuck). */
export default function Nav({ docked, introActive, tucked = false, onContactOpenChange }: {
  docked: boolean
  introActive: boolean
  tucked?: boolean
  onContactOpenChange?: (open: boolean) => void
}) {
  const [available, setAvailable] = useState<ReadonlySet<string>>(() => new Set(['#top']))
  const [current, setCurrent] = useState('#top')

  useEffect(() => {
    const mounted = new Set(sections.filter(({ href }) => document.getElementById(href.slice(1))).map(({ href }) => href))
    const updateLocation = () => setCurrent(mounted.has(window.location.hash) ? window.location.hash : '#top')
    setAvailable(mounted)
    updateLocation()
    window.addEventListener('hashchange', updateLocation)
    return () => window.removeEventListener('hashchange', updateLocation)
  }, [])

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
      <div className={`relative isolate flex w-full max-w-max items-center gap-1 rounded-full p-1.5 text-ink sm:gap-2 ${introActive ? '' : 'pointer-events-auto'}`}>
        <motion.div aria-hidden="true" className="portfolio-nav-surface absolute inset-0 -z-10 rounded-full" {...fade(0)} />
        <a
          href="#top"
          className="press flex min-h-11 min-w-0 items-center gap-2 rounded-full pr-2 pl-1 sm:pr-3"
          aria-label={`${person.shortName}, back to top`}
        >
          <span className="relative size-8 shrink-0" data-spec="avatar · 32 × 32">
            {docked && <ClayAvatar className="size-8 ring-1 ring-black/10" />}
          </span>
          <motion.span className="truncate text-[14px] font-semibold tracking-[-0.016em]" {...fade(0.3)}>
            {person.shortName}
          </motion.span>
        </a>

        <motion.nav aria-label="Primary" className="hidden items-center gap-0.5 border-l border-hairline pl-2 md:flex" {...fade(0.2)}>
          {sections.filter(({ href }) => href !== '#top' && available.has(href)).map(({ label, href }) => (
              <a
                key={href}
                href={href}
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
                <ArrowDown2
                  size={12}
                  {...icon}
                  className="transition-transform duration-200 ease-(--ease-out) group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" sideOffset={6} className="w-56 rounded-[18px] p-1.5 shadow-float motion-reduce:animate-none">
              {secondary.map(({ label, href }) => (
                <DropdownMenuItem key={href} asChild className="min-h-10 rounded-[11px] px-2.5">
                  <a href={href}>{label}</a>
                </DropdownMenuItem>
              ))}
              {upcoming.map(({ label }) => (
                <DropdownMenuItem key={label} disabled className="min-h-10 justify-between gap-4 rounded-[11px] px-2.5 data-disabled:opacity-100">
                  <span className="text-ink-3">{label}</span>
                  <span className="text-[11px] text-ink-3">Soon</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </motion.nav>

        <motion.div className="flex shrink-0 items-center gap-0.5 sm:gap-1" {...fade(0.2)}>
          <ContactSheet variant="nav" onOpenChange={onContactOpenChange} />
          <MobileMenu available={available} current={current} />
        </motion.div>
      </div>
    </header>
  )
}
