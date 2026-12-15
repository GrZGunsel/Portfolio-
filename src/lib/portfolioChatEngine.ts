import { portfolioProjects, sampleCaseStudies, type PortfolioProject } from '@/data/projects'
import { contact, person, teaching } from '@/data/site'

export type ResponseStyle = 'concise' | 'detailed'

export type ChatAction = {
  label: string
  href: string
  external?: boolean
  kind: 'section' | 'page' | 'email' | 'link'
}

export type PortfolioReply = {
  thinkingLabel?: string
  text: string
  bullets?: string[]
  actions?: ChatAction[]
  followUps: string[]
}

export const STARTER_PROMPTS = [
  {
    title: 'Walk through selected projects',
    description: 'Harmonia Desktop, LayaCut, fintech, retail & mobile builds',
    prompt: 'What products has Kshitiz designed and built?',
  },
  {
    title: 'Career timeline & teaching',
    description: '4+ years across Code Himalaya, M3TACARD, PCPS & Techspire',
    prompt: 'Tell me about Kshitiz’s experience and teaching background.',
  },
  {
    title: 'Tools & engineering stack',
    description: 'Figma systems, React, TypeScript, Tauri and Rust workflows',
    prompt: 'What tools and code stack does Kshitiz work with?',
  },
  {
    title: 'Contact & availability',
    description: 'Email, phone, timezone (Nepal UTC+5:45) & profiles',
    prompt: 'How can I contact Kshitiz for a role or project?',
  },
] as const

export const QUICK_TOPICS = [
  { label: 'Selected work overview', prompt: 'What products has Kshitiz designed and built?' },
  { label: 'Experience & lecturing', prompt: 'Tell me about Kshitiz’s experience and teaching background.' },
  { label: 'Design process & stack', prompt: 'What tools and code stack does Kshitiz work with?' },
  { label: 'Photography & gaming', prompt: 'What does Kshitiz do outside design work?' },
  { label: 'Contact Kshitiz', prompt: 'How can I contact Kshitiz for a role or project?' },
] as const

const PROJECT_MATCHERS: { id: string; terms: string[] }[] = [
  { id: 'harmonia', terms: ['harmonia', '432', 'music app', 'audio', 'playlist'] },
  { id: 'layacut', terms: ['layacut', 'video editor', 'montage', 'timeline', 'tauri'] },
  { id: 'gym-app', terms: ['gym', 'fitness', 'workout', 'training'] },
  { id: 'task-management', terms: ['task management', 'backlog', 'task board', 'productivity'] },
  { id: 'retailer-app', terms: ['retailer', 'scheme', 'rewards', 'retail'] },
  { id: 'sasto-loan', terms: ['sasto', 'loan', 'emi', 'eligibility'] },
  { id: 'lumbini', terms: ['lumbini', 'government', 'monitoring', 'province'] },
  { id: 'm3ta', terms: ['m3ta', 'm3tacard', 'wallet', 'nfc', 'digital identity'] },
]

function projectReply(project: PortfolioProject, style: ResponseStyle): PortfolioReply {
  const story = sampleCaseStudies[project.id]
  const kind = project.platform ?? (project.previewMode === 'mobile' ? 'Mobile app' : 'Web design')

  if (style === 'concise') {
    return {
      thinkingLabel: `Pulling up ${project.name}…`,
      text: `${project.name} (${project.category} · ${kind}): ${project.description}`,
      bullets: story ? [story.decisions[0], story.decisions[1]] : undefined,
      actions: [
        { label: `Jump to ${project.name}`, href: `#work-${project.id}`, kind: 'section' },
        { label: 'Browse all 8 projects', href: '/projects/', kind: 'page' },
      ],
      followUps: [
        'What other projects has he shipped?',
        'What tools and stack does he use?',
      ],
    }
  }

  return {
    thinkingLabel: `Pulling up ${project.name} case study…`,
    text: `${project.name} sits under ${project.category} (${kind}). ${project.description} Note: the case-study breakdown on the site uses sample framing while full project stories are being finalized.`,
    bullets: story
      ? [
          `Challenge: ${story.challenge}`,
          `Goal: ${story.goal}`,
          `Key decisions: ${story.decisions.join(' ')}`,
          `Summary: ${story.outcome}`,
        ]
      : undefined,
    actions: [
      { label: `Open ${project.name} section`, href: `#work-${project.id}`, kind: 'section' },
      { label: 'Open /projects/ archive', href: '/projects/', kind: 'page' },
    ],
    followUps: [
      'Show another project in the portfolio',
      'How did Kshitiz build Harmonia and LayaCut?',
    ],
  }
}

function includesAny(text: string, terms: string[]) {
  return terms.some(term => text.includes(term))
}

export function generatePortfolioReply(rawQuery: string, style: ResponseStyle): PortfolioReply {
  const q = rawQuery.trim().toLowerCase()

  for (const { id, terms } of PROJECT_MATCHERS) {
    if (includesAny(q, terms)) {
      const match = portfolioProjects.find(p => p.id === id)
      if (match) return projectReply(match, style)
    }
  }

  if (includesAny(q, ['contact', 'email', 'mail', 'phone', 'call', 'hire', 'available', 'reach', 'linkedin', 'github', 'instagram', 'location', 'timezone', 'nepal'])) {
    return {
      thinkingLabel: 'Gathering contact details…',
      text:
        style === 'concise'
          ? `Kshitiz Moktan Tamang is based in ${person.location} (UTC+5:45) and is open to senior UI/UX roles, product builds, or design talks. Email ${contact.email} or call ${contact.phone}.`
          : `Kshitiz Moktan Tamang (${person.role}, ${person.location} · UTC+5:45) is available for senior product design roles, end-to-end UI + front-end builds, and guest lectures or critiques for design students.`,
      bullets:
        style === 'detailed'
          ? [
              `Email: ${contact.email}`,
              `Phone: ${contact.phone}`,
              `GitHub: github.com/${contact.github.handle}`,
              `LinkedIn: linkedin.com/in/kshitiz-moktan-tamang-920bb4218`,
              `Instagram: ${contact.instagram.handle}`,
            ]
          : [`${contact.email} · ${contact.phone}`],
      actions: [
        { label: 'Email Kshitiz', href: `mailto:${contact.email}`, kind: 'email' },
        { label: 'LinkedIn profile', href: contact.linkedin.href, external: true, kind: 'link' },
        { label: 'Go to Contact footer', href: '#contact', kind: 'section' },
      ],
      followUps: [
        'What products has he designed and built?',
        'Tell me about his teaching experience',
      ],
    }
  }

  if (includesAny(q, ['experience', 'career', 'timeline', 'work history', 'teach', 'lecturer', 'college', 'pcps', 'techspire', 'code himalaya', 'university', 'education', 'years'])) {
    return {
      thinkingLabel: 'Checking verified timeline…',
      text:
        style === 'concise'
          ? `Kshitiz brings ${person.years} (2021–2025) of UI/UX design, front-end implementation, and lecturing in Nepal, grounded in Computing at London Metropolitan University.`
          : `Verified timeline for ${person.name} (${person.years}, ${person.projects} overall across client & personal work): he bridges product UI, design systems, shipped code, and mentoring new designers at PCPS College & Techspire College.`,
      bullets:
        style === 'detailed'
          ? [
              'Jun 2024 – Nov 2025 · Senior UI/UX Designer at Code Himalaya, Lalitpur — product UI from first flow to shipped screen and dev handoff.',
              'Nov 2024 – Jul 2025 · UI/UX Designer at M3TACARD, Lalitpur — digital identity and tap-to-share mobile workflows.',
              'Jun 2022 – Jun 2024 · UI/UX Designer — two years designing product screens, user flows, and component systems.',
              'Sep 2021 – Jun 2022 · Junior UX/UI Developer — building HTML, CSS, and JavaScript interfaces.',
              'Alongside · UI/UX Lecturer at PCPS College & Techspire College — critiques, UI/UX courses, and design thinking.',
              'Education · Computing at London Metropolitan University.',
            ]
          : [
              'Jun 2024 – Nov 2025 · Senior UI/UX Designer, Code Himalaya (Lalitpur)',
              'Nov 2024 – Jul 2025 · UI/UX Designer, M3TACARD (Lalitpur)',
              'Jun 2022 – Jun 2024 · UI/UX Designer & Sep 2021 – Jun 2022 · Junior UX/UI Developer',
              'UI/UX Lecturer at PCPS College & Techspire College · Computing (London Metropolitan Univ.)',
            ],
      actions: [
        { label: 'View Experience timeline', href: '#experience', kind: 'section' },
        { label: 'Explore Selected work', href: '#work', kind: 'section' },
      ],
      followUps: [
        'What tools and code stack does he use?',
        'How can I contact Kshitiz?',
      ],
    }
  }

  if (includesAny(q, ['tool', 'stack', 'code', 'tech', 'figma', 'react', 'typescript', 'vibe', 'tailwind', 'rust', 'design system', 'process', 'how does he build'])) {
    return {
      thinkingLabel: 'Checking stack & tooling…',
      text:
        style === 'concise'
          ? `Kshitiz designs in Figma and builds directly in ${teaching.stack.join(', ')}, TypeScript, Tailwind CSS, and Motion — and uses Next.js, Tauri, and Rust on desktop apps like Harmonia and LayaCut.`
          : `Having started as a Junior UX/UI Developer with a Computing foundation at London Metropolitan University, Kshitiz designs component systems in Figma and carries them straight into working front-end code.`,
      bullets:
        style === 'detailed'
          ? [
              'Design & Prototyping: Figma, design tokens, multi-screen user flows, and developer handoff.',
              'Web & UI Engineering: HTML, CSS, JavaScript, TypeScript, React, Tailwind CSS, and Framer Motion.',
              'Desktop Builds: Harmonia Desktop and LayaCut use Next.js, React, TypeScript, Tauri, and Rust.',
              'Focus areas visible in this portfolio: native-feeling motion, keyboard accessibility, WCAG contrast, and 60fps transitions.',
            ]
          : [
              'Design: Figma systems, flows, prototypes & dev handoff',
              `Code: ${teaching.stack.join(', ')}, TypeScript, Tailwind CSS, Motion, Tauri & Rust`,
            ],
      actions: [
        { label: 'See Harmonia & LayaCut', href: '#work', kind: 'section' },
        { label: 'View GitHub (@GrZGunsel)', href: contact.github.href, external: true, kind: 'link' },
      ],
      followUps: [
        'Walk through LayaCut in detail',
        'Tell me about his career timeline',
      ],
    }
  }

  if (includesAny(q, ['project', 'portfolio', 'work', 'build', 'app', 'product', 'case stud'])) {
    return {
      thinkingLabel: 'Looking through selected work…',
      text:
        style === 'concise'
          ? `This portfolio highlights 8 curated builds across desktop tools, mobile apps, fintech, productivity, and public-sector dashboards (out of ~40 total projects Kshitiz has worked on).`
          : `Eight featured projects live in Selected Work and on the dedicated archive page. Two — Harmonia Desktop and LayaCut — include real desktop captures; the others preview Figma product work with honest sample case-study narratives.`,
      bullets:
        style === 'detailed'
          ? portfolioProjects.map(p => `${p.name} (${p.category}): ${p.description}`)
          : [
              'Desktop software: Harmonia Desktop (music & 432 Hz retuning), LayaCut (video editor)',
              'Mobile apps: Gym App, Retailer App, M3TA (digital identity & finance)',
              'Web platforms: Task Management System, Sasto Loan, Lumbini monitoring dashboard',
            ],
      actions: [
        { label: 'Jump to Selected work', href: '#work', kind: 'section' },
        { label: 'Open /projects/ archive', href: '/projects/', kind: 'page' },
      ],
      followUps: [
        'Tell me more about Harmonia Desktop',
        'Tell me more about LayaCut',
        'Tell me more about Sasto Loan',
      ],
    }
  }

  if (includesAny(q, ['about', 'hobby', 'hobbies', 'photo', 'camera', 'game', 'gamer', 'valorant', 'apex', 'cs', 'r6', 'gunsel', 'who is', 'outside'])) {
    return {
      thinkingLabel: 'Pulling up photography & gaming notes…',
      text:
        style === 'concise'
          ? `Off-screen, Kshitiz (${person.handle}) carries a camera on trails and travels, and plays tactical FPS games — Apex Legends, Valorant, Counter-Strike, and Rainbow Six.`
          : `Beyond client UI and lecturing, Kshitiz blends hands-on engineering ("vibe engineering"), landscape & wildlife photography, and competitive FPS gaming under the handle ${person.handle}.`,
      bullets:
        style === 'detailed'
          ? [
              'Photography: travel & trail shots showcased on the interactive Studio Board in About.',
              'Gaming (@Gunsel): Apex Legends, Valorant, Counter-Strike, and Rainbow Six.',
              'Based in Lalitpur, Nepal — designing and shipping digital products since 2021.',
            ]
          : [
              'Photography: camera on the road & trail',
              'Tactical FPS (@Gunsel): Apex Legends, Valorant, CS, Rainbow Six',
            ],
      actions: [
        { label: 'Explore the About board', href: '#about', kind: 'section' },
        { label: 'Instagram (@_Kshitiz_Moktan)', href: contact.instagram.href, external: true, kind: 'link' },
      ],
      followUps: [
        'What products has he designed?',
        'How can I reach Kshitiz?',
      ],
    }
  }

  if (includesAny(q, ['hi', 'hello', 'hey', 'namaste', 'yo'])) {
    return {
      text: `Hi there — I can answer questions using verified details from ${person.name}’s portfolio and LinkedIn history. Ask about a specific project (like Harmonia or LayaCut), his 4+ years of UI/UX & engineering experience, teaching, or how to get in touch.`,
      actions: [
        { label: 'See Selected work', href: '#work', kind: 'section' },
        { label: 'All projects', href: '/projects/', kind: 'page' },
      ],
      followUps: [
        'What products has Kshitiz designed and built?',
        'Tell me about his experience and teaching',
        'How can I contact Kshitiz?',
      ],
    }
  }

  return {
    thinkingLabel: 'Checking portfolio notes…',
    text: `I don’t have verified details on that specific question inside the portfolio data yet. Rather than guessing, I can summarize Kshitiz’s 8 featured projects, 2021–2025 timeline, stack, or connect you with him directly at ${contact.email}.`,
    bullets: [
      `Role & Location: ${person.role} & Lecturer · ${person.location}`,
      `Experience: ${person.years} (Code Himalaya, M3TACARD, PCPS & Techspire College)`,
      `Direct contact: ${contact.email} · ${contact.phone}`,
    ],
    actions: [
      { label: 'Email Kshitiz directly', href: `mailto:${contact.email}`, kind: 'email' },
      { label: 'Browse all projects', href: '/projects/', kind: 'page' },
    ],
    followUps: [
      'What products has Kshitiz designed and built?',
      'Tell me about Kshitiz’s experience and teaching background.',
      'What tools and code stack does Kshitiz work with?',
    ],
  }
}
