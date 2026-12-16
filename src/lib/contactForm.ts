import { contact } from '@/data/site'

export const contactEndpoint = `https://formsubmit.co/ajax/${contact.email}`

export type ContactMessage = { name: string; email: string; enquiry: string; message: string; website: string }

export async function sendContactMessage(values: ContactMessage, signal: AbortSignal): Promise<'accepted' | 'activation'> {
  if (values.website) throw new Error('Please leave the website field empty.')
  const name = values.name.trim()
  const email = values.email.trim()
  const message = values.message.trim()
  if (name.length < 2 || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || message.length < 20 || message.length > 5000) {
    throw new Error('Please check your name, email, and message (at least 20 characters).')
  }
  const response = await fetch(contactEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    signal,
    body: JSON.stringify({
      name, email, message,
      enquiry: values.enquiry,
      _subject: `Portfolio enquiry · ${values.enquiry}`,
      _replyto: email,
      _template: 'table',
      _honey: values.website,
      _url: `${window.location.origin}${window.location.pathname}`,
    }),
  })
  const result: unknown = await response.json()
  if (!response.ok || !result || typeof result !== 'object') throw new Error('Submission failed.')
  const data = result as { success?: unknown; message?: unknown }
  // An HTTP 200 and the string "false" are both possible failure responses.
  if (typeof data.message === 'string' && /activat/i.test(data.message)) return 'activation'
  if (data.success !== true && data.success !== 'true') throw new Error('Submission failed.')
  return 'accepted'
}
