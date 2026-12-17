/**
 * Project data lives in projects.json: one record per project drives the home bento,
 * the /projects/ archive, the drawers and every /work/<id>/ detail page.
 * Add or edit a project there; this file only types it and derives helpers.
 */
import data from './projects.json'

export type ProjectStory = {
  /** True while the narrative is a sample, pending the final project story. */
  sample: boolean
  challenge: string
  goal: string
  decisions: string[]
  outcome: string
}

export type ProjectDetails = {
  role: string
  platform: string
  deliverables: string
  tools: string[]
}

export type ProjectScreen = {
  title: string
  description: string
  src: string
  alt: string
  width: number
  height: number
}

export type PortfolioProject = {
  id: string
  name: string
  category: string
  description: string
  fileKey?: string
  nodeId?: string
  showFigmaLink?: boolean
  preview: string
  previewAlt?: string
  previewWidth: number
  previewHeight: number
  previewMode: 'mobile' | 'desktop'
  previewTint?: 'sky' | 'peach' | 'sand' | 'sage' | 'mist'
  platform?: string
  previewCaption?: string
  /**
   * Promo video, muted and looping. Plays in the drawer and on the detail page with controls.
   * Put files beside the project's screenshots, e.g. public/assets/projects/harmonia/. The poster defaults to `preview`.
   */
  video?: { src: string; webm?: string; poster?: string; label?: string }
  walkthrough?: ProjectScreen[]
  gallery?: { src: string; alt: string; caption: string; width: number; height: number }[]
  details: ProjectDetails
  /** The project's own accent for details such as lines and markers. */
  accent?: string
  darkAccent?: string
  /** Optional clay illustration (art only), e.g. /assets/projects/harmonia/clay.png. */
  illustration?: string
  navigationIcon?: string
  story?: ProjectStory
  /** Figures, each with a note saying where it comes from; `sample` marks illustrative ones for design concepts. */
  stats?: { value: number; decimals?: number; suffix?: string; label: string; note?: string; sample?: boolean }[]
  /** A step-by-step diagram of how the product is used. */
  flow?: { title: string; steps: { label: string; detail: string }[] }
  /** Layers of the system, top (interface) to bottom (storage/engine). */
  architecture?: { title: string; layers: { name: string; items: string[] }[] }
  features?: { title: string; body: string; icon?: string }[]
  /** How the project was built or designed, in order. `sample` marks a proposed process for a design concept. */
  process?: {
    title: string
    sample?: boolean
    steps: { label: string; detail: string; tool?: string }[]
    /** Full-length screens from the design, shown after the steps. */
    screens?: { src: string; alt: string; caption: string; width: number; height: number }[]
  }
  /** Charts of real data only; each caption says where the numbers come from. */
  charts?: ProjectChart[]
}

export type ProjectChart = {
  type: 'bar' | 'radial'
  layout?: 'horizontal'
  /** Illustrative data for a design concept, labelled as such on the page. */
  sample?: boolean
  title: string
  caption: string
  unit?: string
  decimals?: number
  data?: { label: string; value: number }[]
  /** radial only */
  value?: number
  max?: number
  center?: string
}

export const portfolioProjects = data.projects as PortfolioProject[]
export const featuredProjectIds: string[] = data.featured

export const projectFigmaUrl = (project: PortfolioProject) =>
  project.fileKey && project.nodeId
    ? `https://www.figma.com/design/${project.fileKey}/?node-id=${project.nodeId.replace(':', '-')}`
    : undefined

/** The project's own page. */
export const projectDetailUrl = (project: Pick<PortfolioProject, 'id'>) => `/work/${project.id}/`

export const findProject = (id: string | null | undefined) => portfolioProjects.find(p => p.id === id)

/** Kept for the drawers: the story fields in the older shape. */
export type SampleCaseStudy = Omit<ProjectStory, 'sample'>
export const sampleCaseStudies: Partial<Record<string, SampleCaseStudy>> = Object.fromEntries(
  portfolioProjects.filter(p => p.story).map(p => [p.id, p.story!]),
)
