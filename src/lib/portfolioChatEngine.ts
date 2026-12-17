import { featuredProjectIds, findProject, portfolioProjects, projectDetailUrl, type PortfolioProject } from '@/data/projects'
import { contact, education, person, teaching, timeline } from '@/data/site'

export type ResponseStyle = 'concise' | 'detailed'

export type ChatAction = { label: string; kind: 'cv' } | {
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

export type ChatExperience = Pick<(typeof timeline)[number], 'id' | 'role' | 'org' | 'dates' | 'duration'> & {
  details: string
}

const PROJECT_PLATFORMS = [
  { kind: 'desktop', label: 'Desktop apps', prefix: 'Desktop' },
  { kind: 'mobile', label: 'Mobile products', prefix: 'Mobile' },
  { kind: 'web', label: 'Web platforms', prefix: 'Web' },
] as const

export type ChatProjectGroup = Pick<(typeof PROJECT_PLATFORMS)[number], 'kind' | 'label'> & {
  projects: Pick<PortfolioProject, 'id' | 'name' | 'category' | 'navigationIcon' | 'illustration'>[]
}

const selectedProjectGroups: ChatProjectGroup[] = PROJECT_PLATFORMS.map(({ kind, label, prefix }) => ({
  kind,
  label,
  projects: portfolioProjects.filter(project =>
    featuredProjectIds.includes(project.id) && project.details.platform.startsWith(prefix),
  ),
})).filter(group => group.projects.length > 0)

export type PortfolioReply = {
  thinkingLabel?: string
  projectId?: string
  responseStyle?: ResponseStyle
  text: string
  bullets?: string[]
  items?: ChatItem[]
  experience?: ChatExperience[]
  projectGroups?: ChatProjectGroup[]
  actions?: ChatAction[]
  followUps: string[]
}

const PROJECT_MATCHERS: { id: string; terms: string[] }[] = [
  { id: 'harmonia', terms: ['harmonia', '432', 'music app', 'audio', 'playlist'] },
  { id: 'layacut', terms: ['layacut', 'video editor', 'montage', 'timeline', 'tauri'] },
  { id: 'love-the-padel', terms: ['love the padel', 'padel'] },
  { id: 'gym-app', terms: ['gym', 'fitness', 'workout', 'training'] },
  { id: 'task-management', terms: ['task management', 'backlog', 'task board', 'productivity'] },
  { id: 'retailer-app', terms: ['retailer', 'scheme', 'rewards', 'retail'] },
  { id: 'sasto-loan', terms: ['sasto', 'loan', 'emi', 'eligibility'] },
  { id: 'education-portal', terms: ['education portal', 'campus app', 'college app', 'student app', 'student portal', 'digital campus'] },
  { id: 'mobile-banking', terms: ['mobile banking', 'banking app', 'wallet top-up', 'load wallet', 'khalti'] },
  { id: 'm3ta', terms: ['m3ta', 'm3tacard', 'm3ta card', 'wallet', 'crypto', 'cryptocurrency'] },
]

const PROJECT_TOPICS = {
  build: /\b(?:built|build|stack|tools?|architecture|technolog\w*|implementation)\b/,
  design: /\b(?:design decisions?|tradeoffs?|trade-offs?|challenge|design goal|outcome)\b/,
  workflow: /\b(?:workflow|steps|walk me through|how (?:does|do) .+ work)\b/,
  features: /\b(?:features?|capabilities|what (?:does|can) .+ (?:do|support))\b/,
}

type ProjectTopic = keyof typeof PROJECT_TOPICS

function projectReply(project: PortfolioProject, style: ResponseStyle, topic?: ProjectTopic): PortfolioReply {
  const { details, features, flow, story, architecture } = project
  const role = { title: 'Role and tools', meta: details.platform, body: `${details.role}. Tools include ${details.tools.join(', ')}.` }
  const featureItems = features?.map(({ title, body }) => ({ title, body })) ?? []
  const flowItems = flow?.steps.map(({ label, detail }) => ({ title: label, body: detail })) ?? []
  const designItems = story ? [
    { title: 'The challenge', body: story.challenge },
    { title: 'The goal', body: story.goal },
    { title: 'Design decisions', body: story.decisions.join(' ') },
    { title: 'Outcome', body: story.outcome },
  ] : []
  const focusedItems = {
    build: [role, ...(architecture?.layers.map(({ name, items }) => ({ title: name, body: items.join(' · ') })) ?? [])],
    design: designItems,
    workflow: flowItems,
    features: featureItems,
  }
  const overview = [
    ...designItems.slice(0, 1),
    ...featureItems.slice(0, 4),
    ...(flow ? [{ title: flow.title, body: flow.steps.map(step => step.detail).join(' ') }] : []),
    role,
  ]
  const items = topic && focusedItems[topic].length ? focusedItems[topic] : overview
  const followUps = [
    { topic: 'features', prompt: `What features does ${project.name} have?`, available: featureItems.length > 0 },
    { topic: 'workflow', prompt: `Walk me through the ${project.name} workflow.`, available: flowItems.length > 0 },
    { topic: 'build', prompt: `What tools did you use for ${project.name}?`, available: true },
    { topic: 'design', prompt: `What shaped the design decisions for ${project.name}?`, available: designItems.length > 0 },
  ].filter(item => item.available && item.topic !== topic).slice(0, 3).map(item => item.prompt)

  return {
    projectId: project.id,
    responseStyle: style,
    thinkingLabel: `Opening ${project.name} notes…`,
    text: `${project.name} — ${project.description}${style === 'detailed' && story?.sample && (!topic || topic === 'design') ? ' The case study includes an illustrative design narrative.' : ''}`,
    items: style === 'detailed' ? items : undefined,
    bullets: style === 'concise'
      ? (topic ? items : featureItems.length ? featureItems : designItems).slice(0, 2).map(item => item.body)
      : undefined,
    actions: [
      { label: `Read the ${project.name} case study`, href: projectDetailUrl(project), kind: 'page' },
      { label: 'View all projects', href: '/projects/', kind: 'page' },
    ],
    followUps,
  }
}

function includesAny(text: string, terms: string[]) {
  return terms.some(term => text.includes(term))
}

export function generatePortfolioReply(
  rawQuery: string,
  style: ResponseStyle,
  options: { projectId?: string; forceStyle?: boolean } = {},
): PortfolioReply {
  const q = rawQuery.trim().toLowerCase()
  const topic = (Object.keys(PROJECT_TOPICS) as ProjectTopic[]).find(key => PROJECT_TOPICS[key].test(q))
  const asksForDetail = /\b(?:more about|more details?|more information|in detail|in depth|elaborate|explain|describe|tell me more|walk me through)\b/.test(q)
  const projectName = portfolioProjects.find(project => q.includes(project.name.toLowerCase()))
  const alias = PROJECT_MATCHERS.find(({ terms }) => includesAny(q, terms))
  const continuesProject = /^(?:tell me more|more details?|elaborate)[.!?]*$/.test(q)
    || ((topic || asksForDetail) && /\b(?:it|its|this project|that project|the app)\b/.test(q))
  const project = projectName
    ?? findProject(alias?.id)
    ?? (continuesProject ? findProject(options.projectId) : undefined)

  if (project) {
    const projectStyle = !options.forceStyle && (asksForDetail || topic) ? 'detailed' : style
    return projectReply(project, projectStyle, topic)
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
      'availability',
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
      'taught',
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
      experience: timeline.map(({ id, role, org, dates, duration, employment, mode, location }) => ({
        id,
        role,
        org,
        dates,
        duration,
        details: [employment, mode, style === 'detailed' ? location : null]
          .filter(Boolean)
          .join(' · '),
      })),
      actions: [
        { label: 'View CV', kind: 'cv' },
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
          ? `Here are ${featuredProjectIds.length} projects I’ve designed or built across desktop, mobile, and web.`
          : `The archive includes ${portfolioProjects.length} projects across desktop, mobile, and web. Harmonia Desktop and LayaCut include app captures, and Love The Padel includes an animated intro and a link to the Figma design.`,
      items:
        style === 'detailed'
          ? portfolioProjects.map(p => ({
              title: p.name,
              meta: p.platform ?? p.category,
              body: p.description,
            }))
          : undefined,
      projectGroups: style === 'concise' ? selectedProjectGroups : undefined,
      actions: [
        ...(style === 'detailed' ? [{ label: 'Jump to Selected work', href: '#work', kind: 'section' } as const] : []),
        { label: 'View all projects', href: '/projects/', kind: 'page' },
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
    text: `I didn’t put an answer for that exact question in here yet — and I’d rather be straight with you than make anything up. I can walk you through my featured projects, my 2020–2025 timeline, my stack, or you can email me directly at ${contact.email}.`,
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
