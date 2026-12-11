// Content for Work, Vault, How I Build and About. Facts only from PLAN.md / LinkedIn.
// Unverified numbers stay out (e.g. M3TACARD "sub-5-second" exchange: UNCONFIRMED, not rendered).

export type Flagship = {
  slug: string
  title: string
  kind: string
  dates: string | null
  image: { src: string; width: number; height: number; alt: string; dark: boolean }
  story: { friction: string; tradeoff: string; shipped: string }
  /** One real, verified fact from Kshitiz (e.g. value "5 → 1", label "tabs to verify a borrower"). null until supplied. */
  fact: { value: string; label: string } | null
}

export const flagships: Flagship[] = [
  {
    slug: 'fintech-los',
    title: 'Fintech Loan Origination System',
    kind: 'Enterprise · Fintech',
    dates: null, // UNCONFIRMED
    image: {
      src: '/assets/case-fintech-los.jpg',
      width: 1344,
      height: 756,
      alt: 'Simulated loan origination dashboard on a laptop with floating evidence and risk panels',
      dark: true,
    },
    story: {
      friction: 'Underwriters verified one borrower across disconnected tabs, holding figures in their heads.',
      tradeoff: 'Evidence moved beside the decision in a split pane, with a risk gate that holds approval until checks pass.',
      shipped: 'One screen where every figure sits next to the document that proves it.',
    },
    fact: null, // awaiting Kshitiz
  },
  {
    slug: 'm3tacard',
    title: 'M3TACARD',
    kind: 'Consumer · Digital identity',
    dates: 'Nov 2024 – Jul 2025',
    image: {
      src: '/assets/case-m3tacard.jpg',
      width: 1344,
      height: 756,
      alt: 'Two simulated phones showing a verified digital profile and a card being shared',
      dark: false,
    },
    story: {
      friction: 'Swapping contact details after a meeting meant typing, scanning, or losing the card.',
      tradeoff: 'A physical tap starts the exchange; the profile does the rest, with verification visible up front.',
      shipped: 'A tap-to-share identity flow that turns a card into a living profile.',
    },
    fact: null, // awaiting Kshitiz
  },
  {
    slug: 'student-life',
    title: 'Simplifying Student Life',
    kind: 'Mobile · Education',
    dates: '2025',
    image: {
      src: '/assets/case-student-ux.jpg',
      width: 1344,
      height: 756,
      alt: 'Two simulated phones showing a colour-coded campus timeline and calendar',
      dark: false,
    },
    story: {
      friction: 'College notices arrived scattered across groups, boards and email; students missed what mattered today.',
      tradeoff: 'Everything collapses into a Today-first timeline, with the week one swipe away.',
      shipped: 'A classroom-born campus companion that opens on what is due today.',
    },
    fact: null, // awaiting Kshitiz
  },
]

export type VaultItem = { title: string; detail: string; tag: string; icon: VaultIcon; href?: string }
export type VaultIcon = 'cloud' | 'video' | 'gym' | 'task' | 'bag' | 'heart' | 'lock'

export const vault: VaultItem[] = [
  { title: 'Harmonia-Cloud', detail: 'Cloud workspace architecture', tag: 'Private build', icon: 'cloud' },
  { title: 'Web Video Editor', detail: 'Multi-track timeline & playhead UI', tag: 'Private build', icon: 'video' },
  { title: 'GymApp', detail: 'One-handed workout & member loop', tag: 'Private build', icon: 'gym' },
  { title: 'HR & Task Operations', detail: 'Enterprise workflow simplification', tag: 'Enterprise', icon: 'task' },
  { title: 'E-Commerce & Loyalty', detail: 'Retention & checkout systems', tag: 'Consumer', icon: 'bag' },
  { title: 'Social & Dating', detail: 'Trust-first mobile onboarding', tag: 'Mobile', icon: 'heart' },
  { title: 'Work under NDA', detail: 'Request a live walkthrough', tag: 'On request', icon: 'lock', href: 'mailto:kshitizmoktan98@gmail.com?subject=Portfolio%20walkthrough' },
]

export const beats = [
  { n: '01', title: 'Untangle the story', body: 'Messy domain rules and real user pain, reduced to one clear flow before a pixel is styled.', state: 'Wireframe' },
  { n: '02', title: 'Systemize with HIG precision', body: 'Type, 8pt spacing, contrast and component states turned into tokens a team can reuse.', state: 'Redlined spec' },
  { n: '03', title: 'Vibe software engineering', body: 'Computing roots in HTML, CSS and JS plus React and AI-accelerated engineering: real UI, not a handoff PDF.', state: 'Live code' },
  { n: '04', title: 'Tactile ship', body: 'Springs, press states and zero layout shift, tuned until the interface feels like it is listening.', state: 'Shipped widget' },
] as const

export type Lens = 'designer' | 'engineer' | 'photographer' | 'gamer'

export const lenses: { id: Lens; label: string; title: string; body: string; points: string[] }[] = [
  {
    id: 'designer',
    label: 'Designer & Educator',
    title: 'Senior UI/UX Designer and lecturer',
    body: 'Four-plus years designing fintech, enterprise and consumer products, and teaching the next designers the same craft.',
    points: ['UI/UX Lecturer, PCPS College', 'UI/UX Lecturer, Techspire College', 'UI/UX Designer, Jun 2022 – Jun 2024'],
  },
  {
    id: 'engineer',
    label: 'Vibe Engineer',
    title: 'Design and code speak one language',
    body: 'Computing at London Metropolitan University and developer roots in HTML, CSS and JS. Now shipping living apps with React and AI-accelerated engineering.',
    points: ['Junior UX/UI Developer, Sep 2021 – Jun 2022', 'Harmonia-Cloud · Web Video Editor · GymApp', 'React, TypeScript, Tailwind, Motion'],
  },
  {
    id: 'photographer',
    label: 'Photographer',
    title: 'Light, framing, depth',
    body: 'A hobby that trains the eye for hierarchy: where light lands, what the frame leaves out, and what stays in focus.',
    points: ['Light leads the eye', 'Framing decides the story', 'Depth of field sets priority'],
  },
  {
    id: 'gamer',
    label: '@Gunsel',
    title: 'Tactical FPS player',
    body: 'Split-second HUD legibility, ping-wheel communication and frame-accurate response: lessons that show up in every dense enterprise screen.',
    points: ['Apex Legends (main)', 'Valorant · Counter-Strike', 'Rainbow Six Siege'],
  },
]
