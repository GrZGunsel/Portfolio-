import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, LoaderCircle, Mail } from 'lucide-react'
import { contact } from '@/data/site'
import { sendContactMessage, type ContactMessage } from '@/lib/contactForm'

const enquiries = ['A project', 'A role', 'Teaching', 'Just saying hello']

export default function ContactForm() {
  const id = useId()
  const [enquiry, setEnquiry] = useState(enquiries[0])
  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error' | 'activation'>('idle')
  const [error, setError] = useState('')
  const pending = useRef(false)
  const request = useRef<AbortController | null>(null)
  const mounted = useRef(true)
  const status = useRef<HTMLDivElement>(null)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; request.current?.abort() }
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    if (!form.reportValidity()) return
    const fields = new FormData(form)
    const values: ContactMessage = {
      name: String(fields.get('name') ?? ''),
      email: String(fields.get('email') ?? ''),
      message: String(fields.get('message') ?? ''),
      website: String(fields.get('_honey') ?? ''),
      enquiry,
    }
    pending.current = true
    setState('sending')
    setError('')
    const controller = new AbortController()
    request.current = controller
    const timer = window.setTimeout(() => controller.abort(), 20000)
    try {
      const outcome = await sendContactMessage(values, controller.signal)
      if (!mounted.current) return
      if (outcome === 'activation') {
        setState('activation')
      } else {
        form.reset()
        setEnquiry(enquiries[0])
        setState('success')
      }
      requestAnimationFrame(() => status.current?.focus())
    } catch {
      if (!mounted.current) return
      setState('error')
      setError('Your message couldn’t be sent. Please try again, or email me directly below.')
      requestAnimationFrame(() => status.current?.focus())
    } finally {
      window.clearTimeout(timer)
      pending.current = false
      request.current = null
    }
  }

  const fieldClass = 'mt-2 min-h-12 w-full rounded-xl border border-black/10 bg-[#fafaf9] px-4 py-3 text-[16px] text-ink outline-none transition-colors placeholder:text-ink-3 hover:border-black/20 focus:border-brand focus:ring-3 focus:ring-brand/10 disabled:opacity-60'

  return (
    <div className="rounded-[28px] border border-black/[0.07] bg-white p-6 shadow-[0_16px_60px_-36px_#172f4a35] sm:p-8 lg:p-10">
      <div className="mb-7 flex items-center justify-between gap-4"><h3 className="text-[22px] font-semibold tracking-[-0.035em]">A good place to start.</h3><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-studio text-ink-2"><Mail size={18} strokeWidth={1.6} /></span></div>
      <form onSubmit={submit} action={`https://formsubmit.co/${contact.email}`} method="POST" aria-busy={state === 'sending'}>
        <input type="hidden" name="_subject" value="New portfolio enquiry" />
        <input type="hidden" name="_template" value="table" />
        <fieldset disabled={state === 'sending'} className="min-w-0">
          <fieldset className="mb-6">
            <legend className="mb-3 text-[13px] font-medium text-ink-2">What’s on your mind?</legend>
            <div className="flex flex-wrap gap-2">
              {enquiries.map(item => <label key={item} className="cursor-pointer"><input type="radio" name="enquiry" value={item} checked={enquiry === item} onChange={() => setEnquiry(item)} className="peer sr-only" /><span className="inline-flex min-h-11 items-center rounded-full border border-black/10 px-3.5 text-[13px] font-medium text-ink-2 transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus">{item}</span></label>)}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label htmlFor={`${id}-name`} className="text-[13px] font-medium text-ink-2">Your name</label><input id={`${id}-name`} name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Alex Morgan" className={fieldClass} /></div>
            <div><label htmlFor={`${id}-email`} className="text-[13px] font-medium text-ink-2">Email address</label><input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={254} placeholder="alex@company.com" className={fieldClass} /></div>
          </div>
          <div className="mt-5"><label htmlFor={`${id}-message`} className="text-[13px] font-medium text-ink-2">Tell me a little about it</label><textarea id={`${id}-message`} name="message" required minLength={20} maxLength={5000} rows={5} placeholder="The idea, the challenge, or what you’d like to work on together…" className={`${fieldClass} min-h-36 resize-y leading-relaxed`} /></div>
          <div aria-hidden="true" className="hidden"><label htmlFor={`${id}-website`}>Leave this empty</label><input id={`${id}-website`} name="_honey" tabIndex={-1} autoComplete="off" /></div>
          <button type="submit" className="mt-5 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-brand px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#0055aa] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus disabled:cursor-wait disabled:opacity-65">
            {state === 'sending' ? <><LoaderCircle size={17} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />Sending…</> : <>Send message <ArrowUpRight size={17} aria-hidden="true" /></>}
          </button>
        </fieldset>
        <div ref={status} tabIndex={-1} role="status" aria-live="polite" className="mt-4 text-[13px] leading-relaxed outline-none">
          {state === 'success' && <p className="flex items-start gap-2 text-[#237149]"><Check size={16} className="mt-0.5 shrink-0" aria-hidden="true" />Thanks for reaching out. Your message has been submitted.</p>}
          {state === 'error' && <p className="text-[#b42318]">{error}</p>}
          {state === 'activation' && <p className="text-ink-3">The form is awaiting email verification. Please email me directly for now: <a href={`mailto:${contact.email}`} className="font-medium text-brand underline underline-offset-3">{contact.email}</a>.</p>}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-ink-3">Your name, email, and message are sent via <a href="https://formsubmit.co/" target="_blank" rel="noreferrer" className="underline underline-offset-3">FormSubmit</a> so I can reply.</p>
      </form>
    </div>
  )
}
