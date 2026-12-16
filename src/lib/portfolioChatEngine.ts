import { portfolioProjects, sampleCaseStudies, type PortfolioProject } from '@/data/projects'
import { contact, education, person, teaching, timeline } from '@/data/site'

export type ResponseStyle = 'concise' | 'detailed'

export type ChatAction = {
  label: string
  href: string
  external?: boolean
  kind: 'section' | 'page' | 'email' | 'link'
}

export type ChatItem = {
  title: string
  meta?: string
  body: string
}

export type PortfolioReply = {
  thinkingLabel?: string
  text: string
  bullets?: string[]
  items?: ChatItem[]
  actions?: ChatAction[]
  followUps: string[]
}

export const STARTER_PROMPTS = [
  {
    title: 'What I’ve built',
    description: 'Desktop apps, mobile products & Figma work',
    prompt: 'What have you designed and built?',
  },
  {
    title: 'My path & teaching',
    description: '4+ years of design, code & lecturing',
    prompt: 'Walk me through your experience and teaching.',
  },
  {
    title: 'Tools & stack',
    description: 'How I go from Figma to working code',
    prompt: 'What tools and code do you work with?',
  },
  {
    title: 'Say hello',
    description: 'Email, phone, timezone & availability',
    prompt: 'How can I get in touch with you?',
  },
] as const

export const QUICK_TOPICS = [
  { label: 'Work & projects', prompt: 'What have you designed and built?' },
  { label: 'Experience & teaching', prompt: 'Walk me through your experience and teaching.' },
  { label: 'Tools & process', prompt: 'What tools and code do you work with?' },
  { label: 'Photography & games', prompt: 'What are you into outside of work?' },
  { label: 'Get in touch', prompt: 'How can I get in touch with you?' },
] as const

const PROJECT_MATCHERS: { id: string; terms: string[] }[] = [
  { id: 'harmonia', terms: ['harmonia', '432', 'music app', 'audio', 'playlist'] },
  { id: 'layacut', terms: ['layacut', 'video editor', 'montage', 'timeline', 'tauri'] },
  { id: 'gym-app', terms: ['gym', 'fitness', 'workout', 'training'] },
  { id: 'task-management', terms: ['task management', 'backlog', 'task board', 'productivity'] },
  { id: 'retailer-app', terms: ['retailer', 'scheme', 'rewards', 'retail'] },
  { id: 'sasto-loan', terms: ['sasto', 'loan', 'emi', 'eligibility'] },
  { id: 'lumbini', terms: ['lumbini', 'government', 'monitoring', 'province'] },
  { id: 'm3ta', terms: ['m3ta', 'm3tacard', 'm3ta card', 'wallet', 'crypto', 'cryptocurrency'] },
]

function projectReply(project: PortfolioProject, style: ResponseStyle): PortfolioReply {
  const story = sampleCaseStudies[project.id]
  const kind = project.platform ?? (project.previewMode === 'mobile' ? 'Mobile app' : 'Web design')

  if (style === 'concise') {
    return {
      thinkingLabel: `Pulling up ${project.name}…`,
      text: `${project.name} is a ${kind.toLowerCase()} project under ${project.category}. ${project.description}`,
      bullets: story ? [story.decisions[0], story.decisions[1]] : undefined,
      actions: [
        { label: `Jump to ${project.name}`, href: `#work-${project.id}`, kind: 'section' },
        { label: 'Browse all 8 projects', href: '/projects/', kind: 'page' },
      ],
      followUps: [
        'What else have you shipped?',
        'What tools and code do you work with?',
      ],
    }
  }

  return {
    thinkingLabel: `Opening ${project.name} notes…`,
    text: `${project.name} (${project.category} · ${kind}) — ${project.description} Just to keep things honest: since most client work stays under NDA, the breakdown on the site uses sample framing while the visual studies speak for the screens.`,
    items: story
      ? [
          { title: 'The challenge', body: story.challenge },
          { title: 'The goal', body: story.goal },
          { title: 'Key decisions', body: story.decisions.join(' ') },
          { title: 'Summary', body: story.outcome },
        ]
      : undefined,
    actions: [
      { label: `Open ${project.name} section`, href: `#work-${project.id}`, kind: 'section' },
      { label: 'Open /projects/ archive', href: '/projects/', kind: 'page' },
    ],
    followUps: [
      'What else have you designed and built?',
      'Walk me through your experience and teaching.',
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

  if (
    includesAny(q, [
      'contact',
      'email',
      'mail',
      'phone',
      'call',
      'hire',
      'available',
      'reach',
      'get in touch',
      'linkedin',
      'github',
      'instagram',
      'location',
      'timezone',
      'nepal',
    ])
  ) {
    return {
      thinkingLabel: 'Grabbing contact details…',
      text:
        style === 'concise'
          ? `I’m based in ${person.location} (UTC+5:45) and open to senior UI/UX roles, hands-on product builds, or design talks. Drop me an email at ${contact.email} or call ${contact.phone}.`
          : `I work out of ${person.location} (UTC+5:45). Whether you’re hiring for a senior product role, need design paired with front-end code, or want to run a UI/UX workshop for students, email is the fastest way to reach me.`,
      items:
        style === 'detailed'
          ? [
              { title: 'Email', body: contact.email },
              { title: 'Phone', body: contact.phone },
              { title: 'GitHub', body: `github.com/${contact.github.handle}` },
              { title: 'LinkedIn', body: 'linkedin.com/in/kshitiz-moktan-tamang-920bb4218' },
              { title: 'Instagram', body: contact.instagram.handle },
            ]
          : undefined,
      bullets: style === 'concise' ? [`${contact.email} · ${contact.phone}`] : undefined,
      actions: [
        { label: 'Email me', href: `mailto:${contact.email}`, kind: 'email' },
        { label: 'LinkedIn profile', href: contact.linkedin.href, external: true, kind: 'link' },
        { label: 'Go to Contact footer', href: '#contact', kind: 'section' },
      ],
      followUps: [
        'What have you designed and built?',
        'Walk me through your experience and teaching.',
      ],
    }
  }

  if (
    includesAny(q, [
      'tool',
      'stack',
      'code',
      'tech',
      'figma',
      'react',
      'typescript',
      'vibe',
      'tailwind',
      'rust',
      'design system',
      'process',
      'how do you build',
    ])
  ) {
    return {
      thinkingLabel: 'Pulling up toolkit notes…',
      text:
        style === 'concise'
          ? `I think through systems in Figma and build directly in ${teaching.stack.join(', ')}, TypeScript, Tailwind CSS, and Motion — and for desktop apps like Harmonia and LayaCut, I ship with Next.js, Tauri, and Rust.`
          : `I started out as a Junior UX/UI Developer after studying Computing at London Metropolitan University, so design and implementation have always gone hand in hand for me. I map screens and tokens in Figma, then carry them straight into working front-end code.`,
      items:
        style === 'detailed'
          ? [
              {
                title: 'Design & systems',
                meta: 'Figma',
                body: 'User flows, reusable component libraries, design tokens, and practical handoff specs.',
              },
              {
                title: 'Web & UI engineering',
                meta: 'Front-end',
                body: `${teaching.stack.join(', ')}, TypeScript, Tailwind CSS, and Framer Motion.`,
              },
              {
                title: 'Desktop software',
                meta: 'Harmonia & LayaCut',
                body: 'Next.js, React, TypeScript, Tauri, and Rust.',
              },
              {
                title: 'How it shows here',
                body: 'Calm hierarchy, keyboard-friendly controls, 60fps transforms, and zero layout jump.',
              },
            ]
          : [
              {
                title: 'Design',
                body: 'Figma systems, user flows, prototypes & dev handoff',
              },
              {
                title: 'Code',
                body: `${teaching.stack.join(', ')}, TypeScript, Tailwind CSS, Motion, Tauri & Rust`,
              },
            ],
      actions: [
        { label: 'See Harmonia & LayaCut', href: '#work', kind: 'section' },
        { label: 'GitHub (@GrZGunsel)', href: contact.github.href, external: true, kind: 'link' },
      ],
      followUps: [
        'Tell me more about LayaCut',
        'Walk me through your experience and teaching.',
      ],
    }
  }

  if (
    includesAny(q, [
      'education',
      'university',
      'degree',
      'qualification',
      'school',
      'aster',
      'day college',
      'first class',
    ])
  ) {
    return {
      thinkingLabel: 'Checking education…',
      text: 'I graduated with a Bachelor’s degree in Computing from London Metropolitan University (2018–2021) with First Class Honour.',
      items: education.map(item => ({
        title: item.org,
        meta: item.dates,
        body: `${item.qualification} · ${item.grade === 'First Class Honour' ? item.grade : `Grade: ${item.grade}`}`,
      })),
      actions: [{ label: 'Jump to Path & foundation', href: '#experience', kind: 'section' }],
      followUps: [
        'Walk me through your experience and teaching.',
        'What tools and code do you work with?',
      ],
    }
  }

  if (
    includesAny(q, [
      'experience',
      'career',
      'timeline',
      'work history',
      'path',
      'teach',
      'teaching',
      'lecturer',
      'college',
      'pcps',
      'techspire',
      'code himalaya',
      'years',
    ])
  ) {
    return {
      thinkingLabel: 'Looking through my timeline…',
      text:
        style === 'concise'
          ? `I’ve spent ${person.years} (2020–2025) bridging UI/UX design, front-end code, and teaching — moving from Junior UX/UI Developer to Senior UI/UX Designer at Code Himalaya, designing at M3TACARD, and lecturing at PCPS and Techspire College.`
          : `Over ${person.years} across roughly ${person.projects.replace('~', '')}, I started writing production HTML, CSS, and JS before moving full-time into product design, leading design systems at Code Himalaya, crafting wallet flows for M3TACARD, and teaching UI/UX at PCPS College and Techspire College.`,
      items: timeline.map(item => ({
        title: `${item.role} · ${item.org}`,
        meta: [item.dates, item.duration].filter(Boolean).join(' · '),
        body: [item.employment, item.mode, style === 'detailed' ? item.location : null]
          .filter(Boolean)
          .join(' · '),
      })),
      actions: [
        { label: 'View Experience timeline', href: '#experience', kind: 'section' },
        { label: 'See Selected work', href: '#work', kind: 'section' },
      ],
      followUps: [
        'What tools and code do you work with?',
        'How can I get in touch with you?',
      ],
    }
  }

  if (
    includesAny(q, [
      'about',
      'hobby',
      'hobbies',
      'photo',
      'camera',
      'game',
      'gamer',
      'gaming',
      'valorant',
      'apex',
      'cs',
      'r6',
      'gunsel',
      'outside',
      'into',
    ])
  ) {
    return {
      thinkingLabel: 'Pulling up life off-screen…',
      text:
        style === 'concise'
          ? `When I step away from Figma and code, I take my camera out on trails and travels, and queue up tactical FPS matches — Apex Legends, Valorant, Counter-Strike, or Rainbow Six under ${person.handle}.`
          : `Outside design and lecturing, most of my time goes into photography on the road, building little side ideas in code, and unwinding with competitive FPS games as ${person.handle}.`,
      items: [
        {
          title: 'Photography',
          body: 'Travel, mountain trails, and street shots — pinned right on the Studio Board in About.',
        },
        {
          title: `Gaming · ${person.handle}`,
          body: 'Apex Legends, Valorant, Counter-Strike, and Rainbow Six Siege.',
        },
        {
          title: 'Home base',
          meta: 'Since 2020',
          body: `${person.location} (UTC+5:45).`,
        },
      ],
      actions: [
        { label: 'Open Studio Board', href: '#about', kind: 'section' },
        { label: 'Instagram (@_Kshitiz_Moktan)', href: contact.instagram.href, external: true, kind: 'link' },
      ],
      followUps: [
        'What have you designed and built?',
        'How can I get in touch with you?',
      ],
    }
  }

  if (includesAny(q, ['project', 'portfolio', 'work', 'build', 'built', 'shipped', 'app', 'product', 'case stud'])) {
    return {
      thinkingLabel: 'Pulling up selected projects…',
      text:
        style === 'concise'
          ? `Out of ${person.projects} I’ve worked on, I picked 8 to highlight here — 2 real desktop apps I built (Harmonia Desktop and LayaCut) and 6 mobile and web product designs.`
          : `Eight featured builds sit in Selected Work and on the /projects/ page. Harmonia Desktop and LayaCut use real captures from the apps themselves; the other six show real Figma product design with honest sample writeups because client work is under NDA.`,
      items:
        style === 'detailed'
          ? portfolioProjects.map(p => ({
              title: p.name,
              meta: p.platform ?? p.category,
              body: p.description,
            }))
          : [
              {
                title: 'Desktop apps',
                body: 'Harmonia Desktop (music player & 432 Hz retuner) and LayaCut (video editor).',
              },
              {
                title: 'Mobile products',
                body: 'Gym App, Retailer App, and M3TA (crypto wallet UI).',
              },
              {
                title: 'Web platforms',
                body: 'Task Management System, Sasto Loan, and Lumbini monitoring dashboard.',
              },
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

  if (/^(hi|hello|hey|namaste|yo)\b/.test(q) || /\b(hi|hello|hey|namaste)\b/.test(q)) {
    return {
      text: `Hey! I put everything here using my real portfolio and LinkedIn timeline. Ask me about specific builds like Harmonia or LayaCut, my 4+ years across design and engineering, teaching UI/UX, or how to reach me.`,
      actions: [
        { label: 'See Selected work', href: '#work', kind: 'section' },
        { label: 'All projects', href: '/projects/', kind: 'page' },
      ],
      followUps: [
        'What have you designed and built?',
        'Walk me through your experience and teaching.',
        'How can I get in touch with you?',
      ],
    }
  }

  return {
    thinkingLabel: 'Checking my notes…',
    text: `I didn’t put an answer for that exact question in here yet — and I’d rather be straight with you than make anything up. I can walk you through my 8 featured projects, my 2020–2025 timeline, my stack, or you can email me directly at ${contact.email}.`,
    items: [
      { title: 'Role & home base', body: `${person.role} & Lecturer · ${person.location}` },
      { title: 'Experience', body: `${person.years} (Code Himalaya, M3TACARD, PCPS & Techspire College)` },
      { title: 'Direct contact', body: `${contact.email} · ${contact.phone}` },
    ],
    actions: [
      { label: 'Email me directly', href: `mailto:${contact.email}`, kind: 'email' },
      { label: 'Browse all projects', href: '/projects/', kind: 'page' },
    ],
    followUps: [
      'What have you designed and built?',
      'Walk me through your experience and teaching.',
      'What tools and code do you work with?',
    ],
  }
}
