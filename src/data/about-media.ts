/*
 * Media for the About section. Photos are Kshitiz's own (sent 2026-12-11), resized to 1200px in public/assets/about/.
 * To add one: drop the file in public/assets/about/ and fill in src, width and height (and poster for clips).
 * Write `place` only from Kshitiz's own caption; never guess a location.
 * Held back until Kshitiz confirms they may be public: the family and baby photos from the same batch.
 */

export const postcards: { src?: string; alt: string; width?: number; height?: number; place?: string }[] = [
  { src: '/assets/about/zurich-river.jpg', width: 1013, height: 1200, alt: 'Kshitiz by a river in an old town, a Zürich Limmatquai sign behind him' },
  { src: '/assets/about/snow-trek.jpg', width: 1200, height: 1118, alt: 'A trekker in a yellow jacket resting on a rock below snowy mountains' },
  { src: '/assets/about/leopard.jpg', width: 1200, height: 800, alt: 'A snarling leopard against a black background' },
  { src: '/assets/about/bee-flower.jpg', width: 675, height: 1200, alt: 'A bee on an orange flower, close up' },
  { src: '/assets/about/night-portrait.jpg', width: 676, height: 1200, alt: 'Kshitiz at night in a white shirt and sunglasses' },
]

export const clips: { game: string; src?: string; poster?: string }[] = [
  { game: 'Apex Legends' },
  { game: 'Valorant' },
]

export type TestimonialNote = {
  id: string
  quote: string
  author: string
  role: string
  tint: 'peach' | 'mist' | 'sand' | 'sky' | 'sage'
  /** Set to false once replaced with a real LinkedIn recommendation or colleague/student quote. */
  placeholder: boolean
}

// PLACEHOLDER: replace each entry with a real quote from teammates, clients, or PCPS/Techspire students
// and set `placeholder: false`. Never invent real people's names or unverified metrics.
export const testimonials: TestimonialNote[] = [
  {
    id: 'quote-engineer',
    quote: 'Drop a real teammate quote here — e.g. how clearly your flows and Figma handoffs translate to code.',
    author: 'Engineering teammate',
    role: 'Placeholder · Add LinkedIn quote',
    tint: 'peach',
    placeholder: true,
  },
  {
    id: 'quote-product',
    quote: 'Drop a real product lead or client quote here — e.g. simplifying a dense workflow into one clear screen.',
    author: 'Product lead',
    role: 'Placeholder · Add LinkedIn quote',
    tint: 'mist',
    placeholder: true,
  },
  {
    id: 'quote-student',
    quote: 'Drop a real student quote from your UI/UX lectures at PCPS College or Techspire College.',
    author: 'UI/UX student',
    role: 'Placeholder · Add student quote',
    tint: 'sand',
    placeholder: true,
  },
]
