import Nav from './Nav'

/**
 * The homepage's floating navigation on pages outside the homepage (/projects/),
 * with Work highlighted and every link leading back to the homepage's sections.
 */
export default function PageHeader() {
  return (
    <>
      <Nav docked introActive={false} page="#work" />
      <div aria-hidden="true" className="h-[calc(env(safe-area-inset-top)+5rem)]" />
    </>
  )
}
