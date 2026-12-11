/*
 * Media for the About section. Kshitiz is sending his own travel photos and gaming clips (2026-12-11).
 * Until then each slot renders an honest "coming soon" placeholder. To add one: drop the file in public/assets/about/
 * and fill in src (and poster for clips). Write `place` only from Kshitiz's own caption; never guess a location.
 */

export const postcards: { src?: string; alt: string; place?: string }[] = [
  { alt: 'Travel photo by Kshitiz' },
  { alt: 'Travel photo by Kshitiz' },
  { alt: 'Travel photo by Kshitiz' },
]

export const clips: { game: string; src?: string; poster?: string }[] = [
  { game: 'Apex Legends' },
  { game: 'Valorant' },
]
