import { useState } from 'react'
import { ArrowRight2, DocumentText } from 'iconsax-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const icon = { size: 16, color: 'currentColor', variant: 'Linear' } as const

export default function UnderwritingDemo() {
  const [view, setView] = useState('legacy')
  const [evidenceOpen, setEvidenceOpen] = useState(false)

  function changeView(next: string) {
    setView(next)
    setEvidenceOpen(false)
  }

  const panel = 'col-start-1 row-start-1 min-w-0 data-[state=inactive]:pointer-events-none data-[state=inactive]:opacity-0 transition-opacity duration-150 motion-reduce:transition-none'

  return (
    <section id="underwriting" aria-labelledby="underwriting-title" className="scroll-mt-24 border-t border-hairline pt-5 sm:pt-7">
      <Tabs value={view} onValueChange={changeView} className="grid! items-start gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] md:gap-9">
        <div className="min-w-0">
          <h2 id="underwriting-title" className="text-[clamp(1.25rem,2.5vw,1.75rem)] leading-tight font-semibold tracking-[-0.025em]">
            One borrower. Two workflows.
          </h2>
          <p className="mt-2 max-w-[37ch] text-[14px] leading-relaxed text-ink-2">
            See what changes when the payslip and the credit decision share a screen.
          </p>
          <TabsList aria-label="Underwriting workflow" className="mt-3 min-h-[3.125rem] w-full max-w-[24rem] rounded-[11px] bg-studio p-1">
            <TabsTrigger value="legacy" className="min-h-11 min-w-0 rounded-[8px] text-[13px] data-active:bg-white">
              Legacy tabs
            </TabsTrigger>
            <TabsTrigger value="split" className="min-h-11 min-w-0 rounded-[8px] text-[13px] data-active:bg-white">
              Split pane
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="min-w-0 overflow-hidden rounded-[18px] border border-hairline bg-white">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-hairline px-4 py-3 sm:px-5">
            <p className="text-[14px] font-semibold tracking-[-0.01em]">Income verification</p>
            <p className="text-[11px] font-medium text-ink-3">Fintech LOS · Simulated record</p>
          </div>
          <div className="grid min-h-[148px]">
            <TabsContent value="legacy" forceMount inert={view !== 'legacy'} className={panel}>
              <div className="flex min-h-full flex-col px-4 py-3 sm:px-5">
                <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-3 gap-y-1 text-[13px] leading-snug">
                  <div>
                    <dt className="text-[12px] text-ink-3">Current tab</dt>
                    <dd className="mt-1 font-semibold">{evidenceOpen ? 'Documents' : 'Income'}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-ink-3">{evidenceOpen ? 'Evidence' : 'Income verification'}</dt>
                    <dd className="mt-1 font-semibold">{evidenceOpen ? 'March payslip' : 'Awaiting evidence'}</dd>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-2">
                  <p className="text-[12px] text-ink-2" aria-live="polite">
                    {evidenceOpen ? 'Return to Income to compare.' : 'The payslip is in Documents.'}
                  </p>
                  <button type="button" onClick={() => setEvidenceOpen((open) => !open)}
                    className="press inline-flex min-h-11 items-center gap-1 rounded-md px-1.5 text-[12px] font-semibold text-brand hover:bg-brand/5">
                    {evidenceOpen ? 'Back to income' : 'Open payslip'}
                    <ArrowRight2 {...icon} size={12} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="split" forceMount inert={view !== 'split'} className={panel}>
              <div className="grid min-h-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] divide-x divide-hairline">
                <div className="min-w-0 bg-studio px-3 py-3 sm:px-5">
                  <p className="text-[12px] text-ink-3">Borrower evidence</p>
                  <p className="mt-2 flex items-start gap-1.5 text-[13px] font-semibold leading-tight">
                    <DocumentText {...icon} className="shrink-0 text-brand" aria-hidden="true" />
                    March payslip
                  </p>
                  <div className="mt-3 max-w-[8rem] space-y-2" aria-hidden="true">
                    <div className="h-1.5 w-full rounded-full bg-ink/15" />
                    <div className="h-1.5 w-3/4 rounded-full bg-brand/25" />
                    <div className="h-1.5 w-1/2 rounded-full bg-ink/15" />
                  </div>
                </div>
                <div className="min-w-0 px-3 py-3 sm:px-5">
                  <p className="text-[12px] text-ink-3">Pre-approval gate</p>
                  <p className="mt-2 text-[13px] font-semibold leading-tight">Income matched</p>
                  <p className="mt-2 text-[12px] leading-snug text-ink-2">Credit check pending</p>
                  <p className="mt-2 text-[12px] leading-snug font-semibold text-brand">Approval on hold</p>
                </div>
              </div>
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </section>
  )
}
