import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Check, LoaderCircle } from 'lucide-react'
import { contact } from '@/data/site'
import { sendContactMessage, type ContactMessage } from '@/lib/contactForm'

export const ENQUIRIES = ['A project', 'A role', 'Teaching', 'Just saying hello'] as const

const MESSAGE_PLACEHOLDER: Record<string, string> = {
  'A project': 'Tell me about the product, timeline, or problem you want to design or build…',
  'A role': 'Share the team, role scope, or what you’re looking for in a designer and builder…',
  Teaching: 'Tell me about the course, workshop, cohort size, or topic you have in mind…',
  'Just saying hello': 'Say hello — share a link, ask a question, or leave a quick note…',
}

type ContactFormProps = {
  enquiry?: string
  onEnquiryChange?: (next: string) => void
}

export default function ContactForm({
  enquiry: controlledEnquiry,
  onEnquiryChange,
}: ContactFormProps = {}) {
  const id = useId()
  const still = useReducedMotion() ?? false
  const [localEnquiry, setLocalEnquiry] = useState<string>(ENQUIRIES[0])
  const enquiry = controlledEnquiry ?? localEnquiry

  const selectEnquiry = (next: string) => {
    setLocalEnquiry(next)
    onEnquiryChange?.(next)
  }

  const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error' | 'activation'>('idle')
  const [error, setError] = useState('')
  const pending = useRef(false)
  const request = useRef<AbortController | null>(null)
  const mounted = useRef(true)
  const status = useRef<HTMLDivElement>(null)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      request.current?.abort()
    }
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
        selectEnquiry(ENQUIRIES[0])
        setState('success')
      }
      requestAnimationFrame(() => status.current?.focus())
    } catch {
      if (!mounted.current) return
      setState('error')
      setError('Your message couldn’t be sent. Please try again, or email me directly on the left.')
      requestAnimationFrame(() => status.current?.focus())
    } finally {
      window.clearTimeout(timer)
      pending.current = false
      request.current = null
    }
  }

  const fieldClass =
    'mt-2 min-h-12 w-full rounded-xl border border-hairline bg-card px-4 py-3 text-[16px] text-ink outline-none transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-ink-3 hover:border-ink/25 focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:opacity-60'

  return (
    <div className="rounded-[24px] border border-hairline bg-studio/75 p-6 sm:p-8 lg:p-10">
      <h3 className="mb-6 text-[20px] font-semibold tracking-[-0.025em] text-ink">
        Send a note
      </h3>

      <form
        onSubmit={submit}
        action={`https://formsubmit.co/${contact.email}`}
        method="POST"
        aria-busy={state === 'sending'}
      >
        <input type="hidden" name="_subject" value="New portfolio enquiry" />
        <input type="hidden" name="_template" value="table" />
        <fieldset disabled={state === 'sending'} className="min-w-0">
          <fieldset className="mb-6">
            <legend className="mb-3 text-[13px] font-medium text-ink-2">
              What’s on your mind?
            </legend>
            <div className="flex flex-wrap gap-2">
              {ENQUIRIES.map((item) => {
                const selected = enquiry === item
                return (
                  <label key={item} className="cursor-pointer">
                    <input
                      type="radio"
                      name="enquiry"
                      value={item}
                      checked={selected}
                      onChange={() => selectEnquiry(item)}
                      className="peer sr-only"
                    />
                    <span
                      className={`relative inline-flex min-h-11 items-center rounded-full border px-4 text-[13px] font-medium transition-colors duration-150 active:scale-[0.97] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus ${
                        selected
                          ? 'border-ink text-canvas'
                          : 'border-hairline text-ink-2 hover:border-ink/25 hover:text-ink'
                      }`}
                    >
                      {selected &&
                        (still ? (
                          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-ink" />
                        ) : (
                          <motion.span
                            layoutId="contact-enquiry-pill"
                            aria-hidden="true"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-ink"
                          />
                        ))}
                      <span className="relative z-10">{item}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-name`} className="text-[13px] font-medium text-ink-2">
                Your name
              </label>
              <input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                placeholder="Your name"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${id}-email`} className="text-[13px] font-medium text-ink-2">
                Email address
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@domain.com"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor={`${id}-message`} className="text-[13px] font-medium text-ink-2">
              Tell me a little about it
            </label>
            <textarea
              id={`${id}-message`}
              name="message"
              required
              minLength={20}
              maxLength={5000}
              rows={5}
              placeholder={MESSAGE_PLACEHOLDER[enquiry] ?? MESSAGE_PLACEHOLDER['A project']}
              className={`${fieldClass} min-h-36 resize-y leading-relaxed`}
            />
          </div>

          <div aria-hidden="true" className="hidden">
            <label htmlFor={`${id}-website`}>Leave this empty</label>
            <input id={`${id}-website`} name="_honey" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] leading-relaxed text-ink-3">
              Sent via{' '}
              <a
                href="https://formsubmit.co/"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-3 hover:text-ink"
              >
                FormSubmit
              </a>{' '}
              so I can reply directly.
            </p>

            <button
              type="submit"
              className="group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[14px] font-semibold text-primary-foreground transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus disabled:cursor-wait disabled:opacity-65 sm:w-auto sm:px-7"
            >
              {state === 'sending' ? (
                <>
                  <LoaderCircle size={17} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  Send message
                  <ArrowUpRight
                    size={17}
                    strokeWidth={1.75}
                    className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </div>
        </fieldset>

        <div
          ref={status}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="mt-4 text-[13px] leading-relaxed outline-none"
        >
          {state === 'success' && (
            <p className="flex items-start gap-2 text-[#237149] dark:text-[#6ee79c]">
              <Check size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              Thanks for reaching out. Your message has been submitted.
            </p>
          )}
          {state === 'error' && <p className="text-destructive">{error}</p>}
          {state === 'activation' && (
            <p className="text-ink-3">
              The form is awaiting email verification. Please email me directly for now:{' '}
              <a
                href={`mailto:${contact.email}`}
                className="font-medium text-brand underline underline-offset-3"
              >
                {contact.email}
              </a>
              .
            </p>
          )}
        </div>
      </form>
    </div>
  )
}
