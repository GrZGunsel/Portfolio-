export type PortfolioProject = {
  id: string
  name: string
  category: string
  description: string
  fileKey?: string
  nodeId?: string
  preview: string
  previewWidth: number
  previewHeight: number
  previewMode: 'mobile' | 'desktop'
  platform?: string
  previewCaption?: string
  /**
   * Promo video, muted and looping. Plays in the bento tile while on screen and in the drawer with controls.
   * Put files in public/assets/projects/videos/ (see the README there). The poster defaults to `preview`.
   */
  video?: { src: string; webm?: string; poster?: string }
  gallery?: { src: string; alt: string; caption: string; width: number; height: number }[]
}

// Original Figma files supplied by Kshitiz. Dates, outcomes and team details
// stay omitted until confirmed; these entries replace the sample case studies.
export const portfolioProjects: PortfolioProject[] = [
  {
    id: 'harmonia',
    name: 'Harmonia Desktop',
    category: 'Music & audio',
    description: 'A desktop music app for audio extraction, playback and playlists, with optional 432 Hz retuning. Built with Next.js, React, TypeScript, Tauri and Rust.',
    preview: '/assets/projects/harmonia/01-desktop-retune.webp',
    previewWidth: 1365,
    previewHeight: 1000,
    previewMode: 'desktop',
    platform: 'Desktop app · Windows & macOS',
    previewCaption: 'Harmonia Desktop · 432 Hz view · existing QA capture',
    gallery: [
      {
        src: '/assets/projects/harmonia/02-favorites.webp',
        alt: 'Harmonia desktop Favorites playlist with a track list, sidebar and playback controls',
        caption: 'Favorites & playback · existing QA capture',
        width: 1365,
        height: 1000,
      },
      {
        src: '/assets/projects/harmonia/03-playlist-import.webp',
        alt: 'Harmonia desktop playlist creation with fields for multiple YouTube links',
        caption: 'Playlist import · existing QA capture',
        width: 1365,
        height: 1000,
      },
    ],
  },
  {
    id: 'layacut',
    name: 'LayaCut',
    category: 'Creative tools',
    description: 'A desktop video editor with music-synced montage generation and a multitrack timeline, built with React, TypeScript, Tauri and Rust.',
    preview: '/assets/projects/layacut/01-layacut-editor.webp',
    previewWidth: 1800,
    previewHeight: 1130,
    previewMode: 'desktop',
    platform: 'Desktop app',
    previewCaption: 'LayaCut editor · demo capture',
    gallery: [
      {
        src: '/assets/projects/layacut/02-multitrack-timeline.webp',
        alt: 'LayaCut multitrack timeline with gameplay, titles and a music waveform',
        caption: 'Multitrack timeline · demo capture',
        width: 1604,
        height: 732,
      },
      {
        src: '/assets/projects/layacut/03-sequence-inspector.webp',
        alt: 'LayaCut sequence inspector showing format, duration, tracks and music tempo',
        caption: 'Sequence inspector · demo capture',
        width: 738,
        height: 1154,
      },
    ],
  },
  {
    id: 'gym-app',
    preview: '/assets/projects/gym.webp',
    previewWidth: 430,
    previewHeight: 1640,
    previewMode: 'mobile',
    name: 'Gym App',
    category: 'Fitness',
    description: 'A fitness app design for workouts, training progress and daily goals.',
    fileKey: '38t6nDcDQtLgPZgUuhgQ0F',
    nodeId: '10:2',
  },
  {
    id: 'task-management',
    preview: '/assets/projects/tasks.webp',
    previewWidth: 1800,
    previewHeight: 1257,
    previewMode: 'desktop',
    name: 'Task Management System',
    category: 'Productivity',
    description: 'Projects, task boards and timelines in a shared workspace.',
    fileKey: 'gG1NIS3wUfcYysbHwAru4S',
    nodeId: '654:48107',
  },
  {
    id: 'retailer-app',
    preview: '/assets/projects/retailer.webp',
    previewWidth: 430,
    previewHeight: 1288,
    previewMode: 'mobile',
    name: 'Retailer App',
    category: 'Retail',
    description: 'A retailer dashboard for scheme points, rewards and product discovery.',
    fileKey: 'GD3I8lswXyxB66nfNm24Ft',
    nodeId: '1:5',
  },
  {
    id: 'sasto-loan',
    preview: '/assets/projects/loan.webp',
    previewWidth: 1205,
    previewHeight: 3600,
    previewMode: 'desktop',
    name: 'Sasto Loan',
    category: 'Fintech',
    description: 'A loan comparison website with eligibility checks and an EMI calculator.',
    fileKey: 'fWgeg7xY2gcjdwn1y3NJRy',
    nodeId: '1:14',
  },
  {
    id: 'lumbini',
    preview: '/assets/projects/lumbini.webp',
    previewWidth: 1800,
    previewHeight: 1100,
    previewMode: 'desktop',
    name: 'Lumbini',
    category: 'Government',
    description: 'A monitoring and evaluation dashboard for Lumbini Province.',
    fileKey: 'Wc9Gz1MADFrPKJVb1qo03T',
    nodeId: '1:14',
  },
  {
    id: 'm3ta',
    preview: '/assets/projects/m3ta.webp',
    previewWidth: 430,
    previewHeight: 939,
    previewMode: 'mobile',
    name: 'M3TA',
    category: 'Fintech',
    description: 'Accounts, cards, wallets and transfers in a mobile finance interface.',
    fileKey: 'nu65wMiKdUi0FKDwlTZPjJ',
    nodeId: '1:15',
  },
]

export const projectFigmaUrl = (project: PortfolioProject) =>
  project.fileKey && project.nodeId
    ? `https://www.figma.com/design/${project.fileKey}/?node-id=${project.nodeId.replace(':', '-')}`
    : undefined

// Sample narrative for the portfolio drawers, pending the final project stories.
export type SampleCaseStudy = {
  challenge: string
  goal: string
  decisions: [string, string, string]
  outcome: string
}

export const sampleCaseStudies: Record<string, SampleCaseStudy> = {
  harmonia: {
    challenge: 'Adding music, managing a local library and controlling playback need to feel like parts of one listening experience.',
    goal: 'Create a focused desktop workspace for importing tracks, organizing playlists and listening, with optional retuning clearly separated from standard playback.',
    decisions: ['Keep library, playlists and music tools in a persistent sidebar.', 'Keep playback controls available while moving between views.', 'Present multi-link playlist imports as a sequence users can review before processing.'],
    outcome: 'A desktop music workspace connecting audio extraction, local playback, playlists and optional 432 Hz retuning.',
  },
  layacut: {
    challenge: 'Editing a short montage involves coordinating footage, music and titles while keeping track of sequence settings.',
    goal: 'Bring the preview, media library, timeline and sequence controls into one focused editing workspace.',
    decisions: ['Keep the video preview central, with media and sequence settings on either side.', 'Separate gameplay, titles and music into clearly labeled timeline tracks.', 'Expose music tempo and montage controls close to the editing workflow.'],
    outcome: 'A desktop editing workspace that brings music-synced montage generation and multitrack editing together.',
  },
  'gym-app': {
    challenge: 'Workout plans, nutrition and progress can feel like separate jobs. The design exercise brings them together around the question: what should I do today?',
    goal: 'Give the next workout a clear starting point, with progress available at a glance.',
    decisions: ['Put the next workout above the daily statistics.', 'Use a weekly chart to show training consistency.', 'Group nutrition, body weight and recent activity into focused cards.'],
    outcome: 'A proposed daily training hub that connects the next action with the bigger picture of progress.',
  },
  'task-management': {
    challenge: 'Tasks become difficult to follow when ownership, status and project context are scattered across different views.',
    goal: 'Create a workspace where a team can understand what needs attention and who owns it.',
    decisions: ['Organize work into clear status columns.', 'Keep priority, assignee and task details close to each item.', 'Provide board, backlog and timeline views within the same project.'],
    outcome: 'A proposed shared workspace that makes project context and task status easier to scan.',
  },
  'retailer-app': {
    challenge: 'Retailers need a simple way to understand scheme points and rewards while exploring available products.',
    goal: 'Make rewards progress visible and help retailers find their next useful action.',
    decisions: ['Lead with scheme progress and redeemable points.', 'Give reward claims a distinct action.', 'Use image-led product cards with point costs visible.'],
    outcome: 'A proposed retail dashboard that brings rewards, product discovery and account activity together.',
  },
  'sasto-loan': {
    challenge: 'Comparing loan options can be overwhelming when eligibility, rates and monthly repayments are presented separately.',
    goal: 'Help visitors understand their options before beginning an application.',
    decisions: ['Introduce eligibility checks as a clear first step.', 'Present loan categories in a consistent comparison layout.', 'Make the EMI calculator easy to find and understand.'],
    outcome: 'A proposed journey from exploring loan options to understanding affordability and eligibility.',
  },
  lumbini: {
    challenge: 'Monitoring a broad set of indicators requires both a high-level overview and a path into detailed sector performance.',
    goal: 'Make status, progress and areas needing attention easy to identify.',
    decisions: ['Summarize key indicator statuses at the top.', 'Compare targets and achievements in one chart.', 'Keep geographic and reporting filters close to the dashboard.'],
    outcome: 'A proposed monitoring workspace that connects summary indicators with sector-level reporting.',
  },
  m3ta: {
    challenge: 'Accounts, wallets, cards and transfers need to feel connected without crowding the mobile home screen.',
    goal: 'Give users a clear overview of their finances and quick access to common actions.',
    decisions: ['Make the portfolio balance the main point of orientation.', 'Group send, receive and account details into quick links.', 'Use separate cards for account summaries, membership and tokens.'],
    outcome: 'A proposed finance dashboard with a clear balance overview and predictable access to everyday actions.',
  },
}
