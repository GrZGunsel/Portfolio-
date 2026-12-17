// Verified facts only (LinkedIn + Kshitiz). Anything unconfirmed is commented UNCONFIRMED and never rendered.

export const person = {
  name: 'Kshitiz Moktan Tamang',
  shortName: 'Kshitiz Moktan',
  handle: '@Gunsel',
  role: 'Senior UI/UX Designer',
  location: 'Lalitpur, Nepal',
  years: '4+ years',
  projects: '~40 Projects', // from PLAN.md, stated by Kshitiz
  avatar: { src: '/assets/nav-clay-avatar.jpg', width: 288, height: 288 },
}

export const contact = {
  email: 'kshitizmoktan98@gmail.com',
  phone: '+977 9808520475',
  phoneHref: 'tel:+9779808520475',
  github: { label: 'GitHub', handle: 'GrZGunsel', href: 'https://github.com/GrZGunsel' },
  instagram: { label: 'Instagram', handle: '@_Kshitiz_Moktan', href: 'https://instagram.com/_Kshitiz_Moktan' },
  linkedin: { label: 'LinkedIn', handle: 'Kshitiz Moktan Tamang', href: 'https://www.linkedin.com/in/kshitiz-moktan-tamang-920bb4218' },
}

export const nav = {
  primary: [
    { label: 'Work', href: '#work' },
    { label: 'Craft', href: '#craft' }, // "How I Build" stage (Step 3)
    { label: 'About', href: '#about' },
  ],
  // Secondary destinations and planned pages in the More menu.
  more: [
    { label: 'Experience', href: '#experience' },
    { label: 'Education', href: '#education' },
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
  { id: 'code-senior', org: 'Code Himalaya', role: 'Senior UI/UX Designer', dates: 'Jun 2024 – Nov 2025', duration: '1 yr 6 mos', employment: 'Full-time', location: 'Lalitpur District, Nepal', mode: 'On-site' },
  { id: 'pcps', org: 'PCPS College', role: 'UI/UX Lecturer', dates: 'May 2025 – Aug 2025', duration: '4 mos', employment: 'Contract', location: 'Lalitpur District, Nepal', mode: 'On-site' },
  { id: 'm3tacard', org: 'M3TACARD', role: 'UI/UX Designer', dates: 'Nov 2024 – Jul 2025', duration: '9 mos', employment: 'Freelance', location: 'Lalitpur District, Nepal', mode: 'Remote' },
  { id: 'techspire', org: 'Techspire College', role: 'UI/UX Lecturer', dates: 'Nov 2024 – Mar 2025', duration: '5 mos', employment: 'Part-time', location: 'Nepal', mode: null },
  { id: 'code-designer', org: 'Code Himalaya', role: 'UI/UX Designer', dates: 'Jun 2022 – Jun 2024', duration: '2 yrs 1 mo', employment: 'Full-time', location: 'Lalitpur District, Nepal', mode: 'On-site' },
  { id: 'code-junior', org: 'Code Himalaya', role: 'Junior UX/UI Developer', dates: 'Sep 2021 – Jun 2022', duration: '10 mos', employment: 'Full-time', location: 'Kathmandu, Bagmati, Nepal', mode: null },
  { id: 'dry-ice-intern', org: 'Dry Ice Solution', role: 'UI/UX Design Intern', dates: 'Dec 2020 – Mar 2021', duration: '4 mos', employment: 'Internship', location: 'Kathmandu, Nepal', mode: null },
] as const

export const education = [
  { org: 'London Metropolitan University', qualification: 'Bachelor’s degree in Computing', dates: '2018 – 2021', grade: 'First Class Honour' },
  { org: 'Day College', qualification: 'High school · Science', dates: '2016 – 2018', grade: '2.90' },
  { org: 'Aster Academy', qualification: 'School Leaving Certificate', dates: '2003 – 2016', grade: '3.40' },
] as const
