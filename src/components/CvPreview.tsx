import { lazy, Suspense, type ReactElement } from 'react'
import { ArrowUpRight, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

const CvViewer = lazy(() => import('./CvViewer'))

const cvUrl = '/assets/kshitiz-moktan-tamang-cv.pdf'
const cvFile = 'Kshitiz-Moktan-Tamang-CV.pdf'

/** The CV, read in our own plain viewer: the pages on a quiet background, download in the footer. */
export default function CvPreview({ open, onOpenChange, trigger }: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: ReactElement
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="flex h-[min(calc(100dvh-2rem),62rem)] max-w-[min(calc(100%-1.5rem),52rem)] flex-col gap-0 overflow-hidden p-0 text-ink sm:max-w-[min(calc(100%-2rem),52rem)]">
        <DialogHeader className="border-b border-hairline py-4 pr-16 pl-5 text-left sm:pl-6">
          <DialogTitle className="text-lg">Curriculum vitae</DialogTitle>
          <DialogDescription className="text-[13px]">Kshitiz Moktan Tamang · Senior UI/UX Designer & Lecturer</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-studio px-4 py-6 sm:px-10 sm:py-10">
          <Suspense fallback={<div aria-hidden="true" className="mx-auto aspect-[1/1.414] max-w-[46rem] rounded-[4px] bg-white/80" />}>
            <CvViewer url={cvUrl} title="Kshitiz Moktan Tamang CV" />
          </Suspense>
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
