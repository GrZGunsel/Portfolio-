import { useEffect, useRef, useState } from 'react'

type Status = { state: 'loading' } | { state: 'ready'; pages: number } | { state: 'error' }

/**
 * A plain PDF reader: each page drawn as a white sheet on a quiet background, nothing else.
 * pdf.js loads only when this mounts (the CV preview opens), so it costs the site nothing until then.
 * Pages render at the sheet's width times the screen's pixel ratio, and re-render when the width changes.
 */
export default function CvViewer({ url, title }: { url: string; title: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>({ state: 'loading' })

  useEffect(() => {
    const el = host.current
    if (!el) return
    let cancelled = false
    let cleanup = () => {}

    ;(async () => {
      try {
        const pdfjs = await import('pdfjs-dist')
        const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
        pdfjs.GlobalWorkerOptions.workerSrc = worker
        const doc = await pdfjs.getDocument({ url }).promise
        if (cancelled) return
        const canvases: HTMLCanvasElement[] = []
        for (let n = 1; n <= doc.numPages; n++) {
          const sheet = document.createElement('div')
          sheet.className = 'relative'
          const canvas = document.createElement('canvas')
          canvas.setAttribute('aria-hidden', 'true')
          canvas.className = 'block h-auto w-full rounded-[4px] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06),0_20px_40px_-24px_rgb(0_0_0/0.35)]'
          canvases.push(canvas)
          sheet.appendChild(canvas)
          // The PDF's own links (GitHub, LinkedIn, email…), laid over the drawn page in percentages so they track any width.
          const page = await doc.getPage(n)
          const [, , pageW, pageH] = page.view
          for (const a of await page.getAnnotations()) {
            const href: unknown = a.url
            if (a.subtype !== 'Link' || typeof href !== 'string' || !/^(https?:|mailto:|tel:)/.test(href)) continue
            const [x1, y1, x2, y2] = a.rect as number[]
            const link = document.createElement('a')
            link.href = href
            if (href.startsWith('http')) { link.target = '_blank'; link.rel = 'noreferrer' }
            link.setAttribute('aria-label', href.replace(/^(https?:\/\/(www\.)?|mailto:|tel:)/, '').replace(/\/$/, ''))
            link.className = 'absolute rounded-[2px] outline-offset-2 hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-brand'
            Object.assign(link.style, {
              left: `${(Math.min(x1, x2) / pageW) * 100}%`,
              top: `${((pageH - Math.max(y1, y2)) / pageH) * 100}%`,
              width: `${(Math.abs(x2 - x1) / pageW) * 100}%`,
              height: `${(Math.abs(y2 - y1) / pageH) * 100}%`,
            })
            sheet.appendChild(link)
          }
          el.appendChild(sheet)
        }
        let lastWidth = 0
        let job = 0
        const render = async () => {
          const width = el.clientWidth
          if (!width || width === lastWidth) return
          lastWidth = width
          const run = ++job
          const ratio = Math.min(window.devicePixelRatio || 1, 2.5)
          for (let n = 1; n <= doc.numPages; n++) {
            if (cancelled || run !== job) return
            const page = await doc.getPage(n)
            const base = page.getViewport({ scale: 1 })
            const viewport = page.getViewport({ scale: (width / base.width) * ratio })
            const canvas = canvases[n - 1]
            canvas.width = Math.floor(viewport.width)
            canvas.height = Math.floor(viewport.height)
            await page.render({ canvas, viewport }).promise
          }
        }
        await render()
        if (cancelled) return
        setStatus({ state: 'ready', pages: doc.numPages })
        const ro = new ResizeObserver(() => { void render() })
        ro.observe(el)
        cleanup = () => { ro.disconnect(); void doc.destroy() }
      } catch {
        if (!cancelled) setStatus({ state: 'error' })
      }
    })()

    return () => {
      cancelled = true
      cleanup()
      el.replaceChildren()
    }
  }, [url])

  return (
    <div className="relative">
      {/* The pages, as read; the title is announced once for screen readers. */}
      <div ref={host} role="document" aria-label={title} aria-busy={status.state === 'loading'} className="mx-auto flex max-w-[46rem] flex-col gap-6" />
      {status.state === 'loading' && (
        <div aria-hidden="true" className="mx-auto max-w-[46rem]">
          <div className="aspect-[1/1.414] w-full animate-pulse rounded-[4px] bg-white/80 shadow-[0_20px_40px_-24px_rgb(0_0_0/0.25)] motion-reduce:animate-none" />
        </div>
      )}
      {status.state === 'error' && (
        <div className="mx-auto max-w-[46rem] rounded-xl bg-canvas p-6 text-center">
          <p className="font-semibold text-ink">The preview didn’t load.</p>
          <p className="mt-1 text-sm text-ink-2">
            Open the <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-brand underline-offset-2 hover:underline">PDF</a> directly instead.
          </p>
        </div>
      )}
    </div>
  )
}
