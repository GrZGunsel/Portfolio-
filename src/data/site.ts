// Verified facts only (LinkedIn + Kshitiz). Anything unconfirmed is commented UNCONFIRMED and never rendered.

export const person = {
  name: 'Kshitiz Moktan Tamang',
  shortName: 'Kshitiz Moktan',
  handle: '@Gunsel',
  role: 'Senior UI/UX Designer',
  location: 'Lalitpur, Nepal',
  years: '4+ Years',
  projects: '~40 Projects', // from PLAN.md, stated by Kshitiz
  avatar: { src: '/assets/nav-clay-avatar.jpg', width: 288, height: 288 },
}

export const contact = {
  email: 'kshitizmoktan98@gmail.com',
  phone: '+977 9808520475',
  phoneHref: 'tel:+9779808520475',
  github: { label: 'GitHub', handle: 'GrZGunsel', href: 'https://github.com/GrZGunsel' },
  instagram: { label: 'Instagram', handle: '@_Kshitiz_Moktan', href: 'https://instagram.com/_Kshitiz_Moktan' },
  linkedin: null as null | { label: string; href: string }, // UNCONFIRMED: profile URL not supplied yet
}

export const nav = {
  primary: [
    { label: 'Work', href: '#work' },
    { label: 'Craft', href: '#craft' }, // "How I Build" stage (Step 3)
    { label: 'Photography', href: '#photography' }, // Photographer lens inside About (Step 4)
    { label: 'About', href: '#about' },
  ],
  // Future pages: listed in More, shown as "Soon" until each route exists
  more: [
    { label: 'Playground', href: null },
    { label: 'Design Tokens', href: null },
    { label: 'Teaching Notes', href: null },
    { label: 'Case Archive', href: null },
    { label: 'Writing', href: null },
  ] as { label: string; href: string | null }[],
}

export const teaching = {
  lecturer: 'UI/UX Lecturer at PCPS College & Techspire College',
  computing: 'Computing, London Metropolitan University',
  stack: ['HTML', 'CSS', 'JS', 'React'],
}

export const timeline = [
  { org: 'Code Himalaya, Lalitpur', role: 'Senior UI/UX Designer', dates: 'Jun 2024 – Nov 2025' },
  { org: 'M3TACARD, Lalitpur', role: 'UI/UX Designer', dates: 'Nov 2024 – Jul 2025' },
  { org: 'PCPS College', role: 'UI/UX Lecturer', dates: null }, // UNCONFIRMED dates
  { org: 'Techspire College', role: 'UI/UX Lecturer', dates: null }, // UNCONFIRMED dates
  { org: null, role: 'UI/UX Designer', dates: 'Jun 2022 – Jun 2024' },
  { org: null, role: 'Junior UX/UI Developer', dates: 'Sep 2021 – Jun 2022' },
  { org: 'Dry Ice Solution, Kathmandu', role: 'UI/UX Designer', dates: null }, // UNCONFIRMED dates; may be the Jun 2022 – Jun 2024 role
  { org: 'London Metropolitan University', role: 'Computing', dates: null }, // UNCONFIRMED dates
]
