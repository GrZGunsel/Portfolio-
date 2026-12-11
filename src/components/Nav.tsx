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
import { Popover as PopoverPrimitive } from 'radix-ui'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import ClayAvatar from './ClayAvatar'
import ContactSheet from './ContactSheet'
import { nav, person } from '@/data/site'

const sections = [
  { label: 'Overview', href: '#top' },
  ...nav.primary,
]
const secondary = nav.more.flatMap(({ label, href }) => (href ? [{ label, href }] : []))
const planned = nav.more.filter(({ href }) => !href)
const icon = { color: 'currentColor', variant: 'Linear' } as const

function MobileMenu({ available, current }: { available: ReadonlySet<string>; current: string }) {
  const upcoming = [...sections.filter(({ href }) => !available.has(href)), ...planned]

  return (
    // A popover from the menu button, not a side drawer (Kshitiz 2026-12-11). Pours out as a droplet, like the contact card (.glass-pop).
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="size-11 rounded-full text-ink hover:bg-accent md:hidden" aria-label="Open menu">
          <HambergerMenu size={20} {...icon} />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        aria-label="Browse portfolio"
        className="glass-pop max-h-[calc(100dvh-6rem)] w-[min(calc(100vw-1.5rem),20rem)] gap-0 overflow-y-auto overscroll-contain rounded-[20px] px-4 py-2 shadow-float motion-reduce:animate-none"
      >
        {/* Touch rows: full-width 52px targets that light up under the thumb (data-pressed comes from lib/pressFeel). */}
        <nav aria-label="Mobile" className="glass-stagger -mx-2 flex flex-col gap-0.5 py-1">
          {[...sections.filter(({ href }) => available.has(href)), ...secondary].map(({ label, href }) => (
            <PopoverPrimitive.Close asChild key={href}>
              <a
                href={href}
                aria-current={current === href ? 'location' : undefined}
                className="group flex min-h-[52px] items-center justify-between gap-3 rounded-[14px] px-3 text-[17px] text-ink transition-colors duration-150 select-none active:bg-ink/[0.07] data-pressed:bg-ink/[0.07] aria-[current=location]:text-brand focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus [@media(hover:hover)]:hover:bg-ink/[0.04]"
              >
                {label}
                <ArrowRight2 size={16} {...icon} className="text-ink-3 transition-transform duration-150 group-data-pressed:translate-x-1" />
              </a>
            </PopoverPrimitive.Close>
          ))}
        </nav>
        {upcoming.length > 0 && (
          <div className="mt-2 border-t border-hairline pt-3 pb-2">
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
      </PopoverContent>
    </Popover>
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
    const mounted = new Set([...sections, ...secondary].filter(({ href }) => document.getElementById(href.slice(1))).map(({ href }) => href))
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
        <motion.div aria-hidden="true" className="liquid-glass absolute inset-0 -z-10 rounded-full [--glass-tint:rgb(255_255_255/0.66)]" {...fade(0)} />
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
                  <a href={href} aria-current={current === href ? 'location' : undefined}>{label}</a>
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
