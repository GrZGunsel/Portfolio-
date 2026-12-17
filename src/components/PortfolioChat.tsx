import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import './chat-intro.css'
import {
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  Camera,
  Check,
  ChevronDown,
  Code2,
  Copy,
  CornerDownRight,
  FileText,
  Globe,
  GraduationCap,
  LoaderCircle,
  Mail,
  MessageCircleMore,
  Monitor,
  History,
  RotateCcw,
  Smartphone,
  Square,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react'
import CvPreview from '@/components/CvPreview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Kbd } from '@/components/ui/kbd'
import { projectDetailUrl } from '@/data/projects'
import { person } from '@/data/site'
import {
  generatePortfolioReply,
  type ChatAction,
  type ChatProjectGroup,
  type PortfolioReply,
  type ResponseStyle,
} from '@/lib/portfolioChatEngine'
import { useScrollLock } from '@/lib/useScrollLock'

type ChatMessage = Partial<Pick<PortfolioReply, 'bullets' | 'items' | 'experience' | 'projectGroups' | 'actions' | 'followUps'>> & {
  id: string
  role: 'user' | 'assistant'
  query?: string
  text: string
  feedback?: 'up' | 'down'
  thinking?: boolean
  thinkingLabel?: string
  streaming?: boolean
}

type ChatThread = {
  id: string
  title: string
  updatedAt: number
  messages: ChatMessage[]
}

// Hints only restate what the site already says, so a visitor knows what each answer covers before asking.
const STARTERS = [
  { icon: BriefcaseBusiness, tint: 'bg-pastel-sky', prompt: 'What have you designed and built?', hint: 'Desktop apps, mobile products and web platforms' },
  { icon: GraduationCap, tint: 'bg-pastel-sage', prompt: 'Where have you worked and taught?', hint: 'Code Himalaya, M3TACARD, PCPS and Techspire' },
  { icon: Code2, tint: 'bg-pastel-sand', prompt: 'What tools do you use?', hint: 'Figma, React and TypeScript' },
  { icon: Camera, tint: 'bg-pastel-peach', prompt: 'What do you do outside of work?', hint: 'Photography, riding and FPS games' },
  { icon: Mail, tint: 'bg-pastel-sky', prompt: 'How can I get in touch?', hint: 'Email, phone or LinkedIn' },
]

/** One row style for every question in the panel: the opening starters and the follow-ups under an answer. */
function PromptRow({ children, hint, lead, disabled, onClick }: {
  children: string
  hint?: string
  lead: ReactNode
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      // Inset hairline starts after the icon; it hides around the hovered row so the fill reads as one shape.
      className="prompt-row group relative flex w-full items-center gap-3.5 rounded-2xl px-3 py-3 text-left transition-[transform,background-color,box-shadow] duration-200 ease-(--ease-out) not-first:before:absolute not-first:before:inset-x-3 not-first:before:top-0 not-first:before:left-[3.875rem] not-first:before:h-px not-first:before:bg-hairline hover:bg-studio not-first:hover:before:opacity-0 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-focus disabled:opacity-40 motion-reduce:transition-none [&:hover+button]:before:opacity-0"
    >
      {lead}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-snug font-medium text-ink transition-transform duration-200 ease-(--ease-out) group-hover:translate-x-1 motion-reduce:transition-none">{children}</span>
        {hint && <span className="mt-0.5 block truncate text-[13px] leading-snug text-ink-3 transition-[transform,color] delay-[25ms] duration-200 ease-(--ease-out) group-hover:translate-x-1 group-hover:text-ink-2 motion-reduce:transition-none">{hint}</span>}
      </span>
      <ArrowUpRight
        size={17}
        strokeWidth={1.75}
        className="shrink-0 text-ink-3 transition-[transform,color] duration-200 ease-(--ease-out) group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-brand group-focus-visible:text-brand motion-reduce:transition-none"
        aria-hidden="true"
      />
    </button>
  )
}

const makeId = () => Math.random().toString(36).slice(2, 10)

const createEmptyThread = (): ChatThread => ({
  id: makeId(),
  title: 'New chat',
  updatedAt: Date.now(),
  messages: [],
})

function ExperienceTimeline({ entries }: { entries: NonNullable<PortfolioReply['experience']> }) {
  return (
    <ol role="list" aria-label="Work and teaching timeline" className="rounded-2xl border border-hairline bg-pearl px-3.5 sm:px-4">
      {entries.map(entry => (
        <li key={entry.id} className="relative pl-4 before:absolute before:top-[23px] before:-bottom-[23px] before:left-[3.5px] before:w-px before:bg-hairline last:before:hidden after:absolute after:top-[19px] after:left-0 after:size-2 after:rounded-full after:border after:border-ink-3 after:bg-pearl first:after:border-brand first:after:bg-brand sm:pl-5">
          <div className="border-b border-hairline/70 py-3.5 [li:last-child>&]:border-0 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-4">
            <div className="min-w-0">
              <p className="text-[15px] leading-5 font-semibold tracking-[-0.015em] text-ink">{entry.role}</p>
              <p className="mt-1 text-[13px] leading-[18px] text-ink-3">
                <span className="font-medium text-ink-2">{entry.org}</span>{' · '}{entry.details}
              </p>
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-xs leading-[18px] tabular-nums text-ink-3 sm:mt-0 sm:block sm:text-right">
              <span className="font-medium text-ink-2 sm:block sm:leading-5">{entry.dates}</span>
              <span className="sm:mt-1 sm:block">{entry.duration}</span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

const projectGroupStyles = {
  desktop: { Icon: Monitor, tint: 'bg-pastel-sky' },
  mobile: { Icon: Smartphone, tint: 'bg-pastel-sage' },
  web: { Icon: Globe, tint: 'bg-pastel-sand' },
}

function SelectedProjectCards({ groups }: { groups: ChatProjectGroup[] }) {
  return (
    <div className="@container">
      <div className="grid gap-2.5 @min-[33rem]:grid-cols-3">
        {groups.map(({ kind, label, projects }) => {
          const { Icon, tint } = projectGroupStyles[kind]

          return (
            <section key={kind} className="min-w-0 overflow-hidden rounded-2xl border border-hairline bg-pearl">
              <h3 className={`flex items-center gap-2 px-3.5 py-2.5 text-[13px] leading-5 font-semibold text-ink ${tint}`}>
                <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                {label}
              </h3>
              <ul role="list" className="p-1.5">
                {projects.map(project => (
                  <li key={project.id}>
                    <a
                      href={projectDetailUrl(project)}
                      className="group flex min-h-11 items-center gap-2 rounded-[10px] px-1.5 py-1 text-[13px] leading-snug font-medium text-ink transition-colors hover:bg-canvas hover:text-brand focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none"
                    >
                      <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-studio">
                        {(project.navigationIcon || project.illustration) && (
                          <img src={project.navigationIcon ?? project.illustration} alt="" width={32} height={32} loading="lazy" className="size-full object-contain" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">{project.name}</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} className="shrink-0 text-ink-3 group-hover:text-brand group-focus-visible:text-brand" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

function ChatIntro({ onFinish }: { onFinish: () => void }) {
  return (
    <button
      type="button"
      aria-label="Skip chat intro"
      className="chat-intro-film absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden bg-canvas text-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-focus"
      onClick={onFinish}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget) onFinish()
      }}
    >
      <span aria-hidden="true" className="chat-intro relative mb-4 flex h-20 w-full items-center justify-center">
        <span className="chat-intro-portrait relative size-[72px]">
          <img src={person.avatar.src} width={72} height={72} alt="" className="size-full rounded-full object-cover ring-1 ring-hairline" />
          <span className="chat-intro-badge absolute -right-1 bottom-0 grid size-7 place-items-center rounded-full bg-brand text-canvas ring-2 ring-canvas">
            <MessageCircleMore size={17} strokeWidth={1.75} />
          </span>
        </span>
        <span className="chat-intro-typing absolute top-2 right-[calc(50%+48px)] flex gap-1 rounded-2xl rounded-br-sm bg-pastel-sky px-3 py-3 text-ink">
          <i /><i /><i />
        </span>
        <span className="chat-intro-hello absolute bottom-3 left-[calc(50%+48px)] rounded-2xl rounded-bl-sm bg-brand px-4 py-2 text-base font-semibold text-canvas">
          Hi!
        </span>
      </span>
      <span className="chat-intro-title text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-tight tracking-[-0.05em]">
        Hi, I’m <span className="text-brand">Kshitiz.</span>
      </span>
      <span className="chat-intro-subtitle mt-2 text-base text-ink-2">Ask me about my work.</span>
      <span className="absolute right-4 bottom-3 px-3 py-3 text-sm font-medium text-ink-2">Skip intro</span>
    </button>
  )
}

export default function PortfolioChat({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const still = useReducedMotion() ?? false
  const [showIntro, setShowIntro] = useState(true)
  const [style, setStyle] = useState<ResponseStyle>('concise')
  const [threads, setThreads] = useState<ChatThread[]>(() => [createEmptyThread()])
  const [activeId, setActiveId] = useState<string>(() => threads[0].id)
  const [draft, setDraft] = useState('')
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const thinkTimer = useRef<number | null>(null)
  const streamTimer = useRef<number | null>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const hintId = useId()

  useScrollLock(open)

  const activeThread = threads.find(t => t.id === activeId) ?? threads[0]
  const lastMessage = activeThread.messages.at(-1)
  const lastQuestion = lastMessage?.role === 'user' ? lastMessage : activeThread.messages.at(-2)

  function stopStreaming() {
    if (thinkTimer.current !== null) {
      window.clearTimeout(thinkTimer.current)
      thinkTimer.current = null
    }
    if (streamTimer.current !== null) {
      window.clearInterval(streamTimer.current)
      streamTimer.current = null
    }
    setThreads(prev =>
      prev.map(thread => ({
        ...thread,
        messages: thread.messages.flatMap(m => {
          if (m.thinking && !m.text) return []
          return [m.streaming || m.thinking ? { ...m, thinking: false, streaming: false } : m]
        }),
      })),
    )
    setStreamingMsgId(null)
  }

  useEffect(() => {
    return () => {
      if (thinkTimer.current !== null) window.clearTimeout(thinkTimer.current)
      if (streamTimer.current !== null) window.clearInterval(streamTimer.current)
    }
  }, [])

  useEffect(() => {
    if (open) return
    stopStreaming()
    setShowIntro(true)
  }, [open])

  // Position the question once. Streaming and completed replies must leave the reader in place.
  const positionQuestion = useCallback((question: HTMLDivElement | null) => {
    const viewport = question?.closest<HTMLElement>('[data-chat-viewport]')
    if (question && viewport) viewport.scrollTop = question.offsetTop
  }, [])

  function resizeInput(el: HTMLTextAreaElement | null) {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`
  }

  function startNewChat() {
    stopStreaming()
    setShowIntro(true)
    const next = createEmptyThread()
    setThreads(prev => [next, ...prev.filter(thread => thread.messages.length > 0)])
    setActiveId(next.id)
    setDraft('')
    if (inputRef.current) inputRef.current.style.height = 'auto'
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true })
    else closeRef.current?.focus({ preventScroll: true })
  }

  function deleteCurrentChat() {
    stopStreaming()
    const remaining = threads.filter(thread => thread.id !== activeId)
    if (!remaining.length) remaining.push(createEmptyThread())
    setThreads(remaining)
    setActiveId(remaining[0].id)
    setDraft('')
  }

  function streamAssistantReply(threadId: string, msgId: string, reply: PortfolioReply, query: string) {
    if (still) {
      setThreads(prev =>
        prev.map(t =>
          t.id === threadId
            ? {
                ...t,
                updatedAt: Date.now(),
                messages: [
                  ...t.messages,
                  {
                    id: msgId,
                    role: 'assistant',
                    query,
                    text: reply.text,
                    bullets: reply.bullets,
                    items: reply.items,
                    experience: reply.experience,
                    projectGroups: reply.projectGroups,
                    actions: reply.actions,
                    followUps: reply.followUps,
                    streaming: false,
                  },
                ],
              }
            : t,
        ),
      )
      return
    }

    const tokens = reply.text.split(/(\s+)/)
    let cursor = 0
    setStreamingMsgId(msgId)

    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? {
              ...t,
              updatedAt: Date.now(),
              messages: [
                ...t.messages,
                {
                  id: msgId,
                  role: 'assistant',
                  query,
                  text: '',
                  thinking: true,
                  thinkingLabel: reply.thinkingLabel ?? 'Checking my notes…',
                  streaming: true,
                },
              ],
            }
          : t,
      ),
    )

    thinkTimer.current = window.setTimeout(() => {
      thinkTimer.current = null
      setThreads(prev =>
        prev.map(t =>
          t.id === threadId
            ? {
                ...t,
                messages: t.messages.map(m => (m.id === msgId ? { ...m, thinking: false } : m)),
              }
            : t,
        ),
      )

      streamTimer.current = window.setInterval(() => {
        cursor = Math.min(tokens.length, cursor + 3)
        const partial = tokens.slice(0, cursor).join('')
        const finished = cursor >= tokens.length

        setThreads(prev =>
          prev.map(t =>
            t.id === threadId
              ? {
                  ...t,
                  messages: t.messages.map(m =>
                    m.id === msgId
                      ? {
                          ...m,
                          text: partial,
                          bullets: finished ? reply.bullets : undefined,
                          items: finished ? reply.items : undefined,
                          experience: finished ? reply.experience : undefined,
                          projectGroups: finished ? reply.projectGroups : undefined,
                          actions: finished ? reply.actions : undefined,
                          followUps: finished ? reply.followUps : undefined,
                          streaming: !finished,
                        }
                      : m,
                  ),
                }
              : t,
          ),
        )

        if (finished) {
          if (streamTimer.current !== null) {
            window.clearInterval(streamTimer.current)
            streamTimer.current = null
          }
          setStreamingMsgId(null)
        }
      }, 22)
    }, 480)
  }

  function sendPrompt(rawText: string) {
    const query = rawText.trim()
    if (!query || streamingMsgId) return
    setShowIntro(false)

    const targetId = activeThread.id
    const reply = generatePortfolioReply(query, style)
    const userMsg: ChatMessage = { id: makeId(), role: 'user', text: query }

    setThreads(prev =>
      prev.map(thread => {
        if (thread.id !== targetId) return thread
        return {
          ...thread,
          title: thread.messages.length ? thread.title : query,
          updatedAt: Date.now(),
          messages: [...thread.messages, userMsg],
        }
      }),
    )

    setDraft('')
    if (inputRef.current) inputRef.current.style.height = 'auto'

    streamAssistantReply(targetId, makeId(), reply, query)
  }

  function regenerateMessage(msg: ChatMessage) {
    if (!msg.query || streamingMsgId) return
    const nextStyle: ResponseStyle = style === 'concise' ? 'detailed' : 'concise'
    setStyle(nextStyle)
    const reply = generatePortfolioReply(msg.query, nextStyle)

    setThreads(prev =>
      prev.map(t =>
        t.id === activeThread.id
          ? { ...t, messages: t.messages.filter(m => m.id !== msg.id) }
          : t,
      ),
    )
    streamAssistantReply(activeThread.id, makeId(), reply, msg.query)
  }

  function setFeedback(msgId: string, vote: 'up' | 'down') {
    setThreads(prev =>
      prev.map(t =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map(m =>
                m.id === msgId ? { ...m, feedback: m.feedback === vote ? undefined : vote } : m,
              ),
            }
          : t,
      ),
    )
  }

  async function copyMessage(msg: ChatMessage) {
    const itemLines = (msg.items ?? []).map(item =>
      item.meta ? `• ${item.title} (${item.meta}): ${item.body}` : `• ${item.title}: ${item.body}`,
    )
    const body = [
      msg.text,
      ...(msg.bullets ?? []).map(b => `• ${b}`),
      ...itemLines,
      ...(msg.experience ?? []).map(entry =>
        `• ${entry.role} · ${entry.org} (${entry.dates} · ${entry.duration}): ${entry.details}`,
      ),
      ...(msg.projectGroups ?? []).map(group =>
        `• ${group.label}: ${group.projects.map(project => `${project.name} (${project.category})`).join(', ')}`,
      ),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(body)
      setCopiedId(msg.id)
      window.setTimeout(() => setCopiedId(prev => (prev === msg.id ? null : prev)), 1500)
    } catch {
      /* Clipboard unavailable in this context. */
    }
  }

  function handleActionClick(action: ChatAction) {
    if (action.kind === 'section') {
      setOpen(false)
      const targetId = action.href.replace(/^#/, '')
      window.setTimeout(() => {
        const el = document.getElementById(targetId)
        el?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
      }, 220)
    }
  }

  function onComposerKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      sendPrompt(draft)
    }
  }

  return (
    <DialogContent
      showCloseButton={false}
      onKeyDownCapture={() => setShowIntro(false)}
      aria-describedby={hintId}
      overlayClassName="supports-backdrop-filter:backdrop-blur-sm duration-150 motion-reduce:animate-none!"
      style={still ? { animation: 'none' } : undefined}
      onOpenAutoFocus={event => {
        const target = window.matchMedia('(min-width: 48rem) and (pointer: fine)').matches ? inputRef.current : closeRef.current
        if (!target) return
        event.preventDefault()
        target.focus({ preventScroll: true })
      }}
      className="inset-0 top-0 left-0 grid h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 grid-rows-[minmax(0,1fr)] gap-0 overflow-hidden overscroll-none rounded-none border-0 bg-canvas p-0 text-ink sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(800px,calc(100dvh-3rem))] sm:w-[calc(100vw-3rem)] sm:max-w-[920px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px] sm:border sm:border-hairline sm:shadow-[0_32px_100px_-20px_rgb(21_40_63/0.32)]"
    >
      <DialogTitle className="sr-only">Chat with Kshitiz</DialogTitle>
      <div className="portfolio-chat-surface relative flex min-h-0 min-w-0 flex-col bg-canvas">
        <header onPointerDown={() => setShowIntro(false)} className="flex min-h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 items-center justify-between gap-2 border-b border-hairline bg-canvas/85 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-md sm:px-5 md:min-h-14 md:pt-0">
          <div className="flex min-w-0 items-center gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11 gap-2 rounded-[12px] px-2.5 text-[14px] font-semibold text-ink hover:bg-studio"
                >
                  <img
                    src={person.avatar.src}
                    width={24}
                    height={24}
                    alt=""
                    aria-hidden="true"
                    className="size-6 shrink-0 rounded-full object-cover ring-1 ring-hairline"
                  />
                  <span className="hidden sm:inline">Ask Kshitiz</span>
                  <span className="sm:hidden">Kshitiz</span>
                  <Badge variant="secondary" className="hidden h-6 rounded-full px-2 text-[13px] font-medium text-ink-2 sm:inline-flex">
                    {style === 'concise' ? 'Quick' : 'In depth'}
                  </Badge>
                  <ChevronDown size={14} strokeWidth={1.75} className="text-ink-3" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64 rounded-[16px] p-1.5 shadow-float">
                <DropdownMenuItem
                  onClick={() => setStyle('concise')}
                  className="flex min-h-11 items-start justify-between gap-2 rounded-[11px] px-3 py-2"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-ink">Quick replies</p>
                    <p className="text-[13px] text-ink-3">Short answers and direct links</p>
                  </div>
                  {style === 'concise' && <Check size={15} strokeWidth={2} className="mt-0.5 text-brand" aria-hidden="true" />}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setStyle('detailed')}
                  className="flex min-h-11 items-start justify-between gap-2 rounded-[11px] px-3 py-2"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-ink">In depth</p>
                    <p className="text-[13px] text-ink-3">Full project notes, timeline and stack</p>
                  </div>
                  {style === 'detailed' && <Check size={15} strokeWidth={2} className="mt-0.5 text-brand" aria-hidden="true" />}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-1">
            {threads.some(thread => thread.messages.length > 0) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-lg" aria-label="Chat history" title="Chat history" className="size-11 rounded-full">
                    <History size={18} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[min(20rem,90vw)] rounded-2xl p-1.5">
                  <p className="px-3 py-2 text-sm font-medium text-ink-2">Chats this visit</p>
                  {threads.map(thread => (
                    <DropdownMenuItem
                      key={thread.id}
                      className="min-h-11 rounded-xl px-3"
                      onSelect={() => {
                        if (thread.id === activeId) return
                        stopStreaming()
                        setActiveId(thread.id)
                      }}
                    >
                      <span className="flex-1 truncate">{thread.title}</span>
                      {thread.id === activeId && <Check size={16} strokeWidth={1.75} aria-label="Current chat" />}
                    </DropdownMenuItem>
                  ))}
                  {activeThread.messages.length > 0 && (
                    <DropdownMenuItem onSelect={deleteCurrentChat} className="min-h-11 rounded-xl px-3">
                      <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                      Delete current chat
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {activeThread.messages.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                onClick={startNewChat}
                aria-label="New chat"
                title="New chat"
                className="min-h-11 min-w-11 rounded-full px-2 sm:px-3"
              >
                <SquarePen size={17} strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">New chat</span>
              </Button>
            )}
            <DialogClose asChild>
              <Button
                ref={closeRef}
                type="button"
                variant="ghost"
                className="min-h-11 gap-2 rounded-full px-3 text-[13px] font-medium text-ink-2 hover:bg-studio hover:text-ink active:scale-[0.97]"
                aria-label="Close chat"
              >
                <Kbd className="hidden bg-studio text-[13px] text-ink-2 sm:inline-flex">Esc</Kbd>
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          {open && showIntro && !still && <ChatIntro onFinish={() => setShowIntro(false)} />}
          <div data-chat-viewport inert={open && showIntro && !still} className="h-full overflow-y-auto overscroll-contain px-5 py-6 [container-type:size] [overflow-anchor:none] sm:px-8">
            <div className={`mx-auto flex w-full max-w-[680px] flex-col ${activeThread.messages.length === 0 ? 'min-h-full justify-center' : ''}`}>
              {activeThread.messages.length === 0 ? (
                <div key={activeThread.id} className="mx-auto w-full max-w-[520px]">
                  <div className="flex flex-col items-center text-center">
                    <img src={person.avatar.src} width={72} height={72} alt="" className="mb-4 size-[72px] rounded-full object-cover ring-1 ring-hairline" />
                    <h2 className="text-[clamp(1.65rem,4vw,2.25rem)] leading-tight font-semibold tracking-[-0.045em]">
                      What would you like to know?
                    </h2>
                    <p className="mt-2 text-[15px] text-ink-2">Choose a question to send it, or type your own.</p>
                  </div>
                  <div className="mt-5 sm:mt-7">
                    {STARTERS.map(({ icon: Icon, tint, prompt, hint }) => (
                      <PromptRow
                        key={prompt}
                        hint={hint}
                        onClick={() => sendPrompt(prompt)}
                        lead={
                          <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-ink transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transition-none ${tint}`}>
                            <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:rotate-6 motion-reduce:transition-none" />
                          </span>
                        }
                      >
                        {prompt}
                      </PromptRow>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="relative space-y-6 pb-2" role="log" aria-live="polite" aria-relevant="additions">
                  {activeThread.messages.map((msg, idx) => {
                    const isLast = idx === activeThread.messages.length - 1
                    if (msg.role === 'user') {
                      return (
                        <div key={msg.id} ref={msg.id === lastQuestion?.id ? positionQuestion : undefined} className="flex justify-end">
                          <div className="max-w-[85%] rounded-[20px] bg-ink px-4 py-2.5 text-[15px] leading-relaxed text-canvas">
                            {msg.text}
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div key={msg.id} className={`flex items-start gap-3 ${isLast && idx > 1 ? 'min-h-[calc(100cqh-4rem)]' : ''}`}>
                        <img
                          src={person.avatar.src}
                          width={32}
                          height={32}
                          alt=""
                          aria-hidden="true"
                          className="mt-0.5 size-8 shrink-0 rounded-full object-cover ring-1 ring-hairline"
                        />
                        <div className="min-w-0 flex-1 space-y-3">
                          {msg.thinking ? (
                            <div className="space-y-3">
                              <div
                                role="status"
                                aria-live="polite"
                                className="inline-flex items-center gap-2.5 rounded-full border border-hairline bg-studio px-3.5 py-2 text-[13px] font-medium text-ink-2"
                              >
                                <LoaderCircle size={15} strokeWidth={1.75} className="shrink-0 animate-spin text-brand motion-reduce:animate-none" aria-hidden="true" />
                                <span>{msg.thinkingLabel ?? 'Checking my notes…'}</span>
                                <span aria-hidden="true" className="inline-flex items-center gap-1 pl-0.5">
                                  <span className="chat-dot size-1.5 rounded-full bg-brand/75" />
                                  <span className="chat-dot size-1.5 rounded-full bg-brand/75" />
                                  <span className="chat-dot size-1.5 rounded-full bg-brand/75" />
                                </span>
                              </div>
                              <div aria-hidden="true" className="space-y-2 pt-0.5">
                                <div className="h-3 w-3/4 rounded-full bg-studio" />
                                <div className="h-3 w-1/2 rounded-full bg-studio/70" />
                              </div>
                            </div>
                          ) : (
                            <p className="text-[15px] leading-[1.6] text-ink">
                              {msg.text}
                              {msg.streaming && (
                                <span aria-hidden="true" className="ml-1 inline-block h-4 w-1.5 translate-y-0.5 bg-brand animate-pulse motion-reduce:hidden" />
                              )}
                            </p>
                          )}

                          {msg.bullets && msg.bullets.length > 0 && (
                            <ul className="space-y-1.5 rounded-[16px] border border-hairline bg-studio/75 p-3.5 text-[14px] leading-relaxed text-ink-2">
                              {msg.bullets.map(bullet => (
                                <li key={bullet} className="flex gap-2">
                                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {msg.experience && <ExperienceTimeline entries={msg.experience} />}
                          {msg.projectGroups && <SelectedProjectCards groups={msg.projectGroups} />}

                          {msg.items && msg.items.length > 0 && (
                            <ul className="overflow-hidden rounded-[18px] bg-studio">
                              {msg.items.map(item => (
                                <li key={`${item.title}-${item.meta ?? ''}`} className="relative px-4 py-3.5 not-first:before:absolute not-first:before:inset-x-4 not-first:before:top-0 not-first:before:h-px not-first:before:bg-hairline">
                                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <span className="text-[15px] font-semibold tracking-[-0.015em] text-ink">
                                      {item.title}
                                    </span>
                                    {item.meta && (
                                      <span className="text-[12px] font-medium tabular-nums text-ink-3">
                                        {item.meta}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-1 text-[14px] leading-relaxed text-ink-2">
                                    {item.body}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          )}

                          {msg.actions && msg.actions.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {msg.actions.map(action => action.kind === 'cv' ? (
                                <CvPreview
                                  key={action.label}
                                  trigger={
                                    <Button type="button" className="h-11 gap-2 rounded-full px-4 text-[13px] font-semibold">
                                      <FileText size={15} strokeWidth={1.75} aria-hidden="true" />
                                      {action.label}
                                    </Button>
                                  }
                                />
                              ) : (
                                <a
                                  key={action.label}
                                  href={action.href}
                                  target={action.external ? '_blank' : undefined}
                                  rel={action.external ? 'noreferrer' : undefined}
                                  onClick={() => handleActionClick(action)}
                                  className="press group inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand/[0.08] px-4 text-[13px] font-semibold text-brand hover:bg-brand/[0.14] active:scale-[0.97]"
                                >
                                  {action.label}
                                  <ArrowUpRight size={14} strokeWidth={2} className="transition-transform duration-150 ease-(--ease-out) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" aria-hidden="true" />
                                </a>
                              ))}
                            </div>
                          )}

                          {!msg.streaming && (
                            <div className="flex flex-wrap items-center gap-1 pt-0.5">
                              <button
                                type="button"
                                onClick={() => void copyMessage(msg)}
                                aria-live="polite"
                                className="inline-flex min-h-11 w-[86px] items-center justify-center gap-1.5 rounded-full text-[13px] font-medium text-ink-3 hover:bg-studio hover:text-ink active:scale-[0.97]"
                              >
                                {copiedId === msg.id ? <Check size={14} strokeWidth={1.75} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.75} aria-hidden="true" />}
                                {copiedId === msg.id ? 'Copied' : 'Copy'}
                              </button>
                              <button
                                type="button"
                                onClick={() => regenerateMessage(msg)}
                                disabled={Boolean(streamingMsgId)}
                                aria-label={`Switch reply style to ${style === 'concise' ? 'in depth' : 'quick'}`}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-ink-3 hover:bg-studio hover:text-ink active:scale-[0.97] disabled:opacity-40"
                              >
                                <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
                                <span>{style === 'concise' ? 'More detail' : 'Shorter'}</span>
                              </button>
                              <button
                                type="button"
                                aria-label="Helpful reply"
                                aria-pressed={msg.feedback === 'up'}
                                onClick={() => setFeedback(msg.id, 'up')}
                                className={`grid size-11 place-items-center rounded-full active:scale-[0.97] ${
                                  msg.feedback === 'up' ? 'bg-brand/10 text-brand' : 'text-ink-3 hover:bg-studio hover:text-ink'
                                }`}
                              >
                                <ThumbsUp size={15} strokeWidth={1.75} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label="Unhelpful reply"
                                aria-pressed={msg.feedback === 'down'}
                                onClick={() => setFeedback(msg.id, 'down')}
                                className={`grid size-11 place-items-center rounded-full active:scale-[0.97] ${
                                  msg.feedback === 'down' ? 'bg-ink/10 text-ink' : 'text-ink-3 hover:bg-studio hover:text-ink'
                                }`}
                              >
                                <ThumbsDown size={15} strokeWidth={1.75} aria-hidden="true" />
                              </button>
                            </div>
                          )}

                          {isLast && !msg.streaming && msg.followUps && msg.followUps.length > 0 && (
                            <div className="-mx-3 pt-1">
                              {msg.followUps.map(follow => (
                                <PromptRow
                                  key={follow}
                                  disabled={Boolean(streamingMsgId)}
                                  onClick={() => sendPrompt(follow)}
                                  lead={
                                    <span className="grid size-9 shrink-0 place-items-center text-ink-3">
                                      <CornerDownRight size={17} strokeWidth={1.75} aria-hidden="true" />
                                    </span>
                                  }
                                >
                                  {follow}
                                </PromptRow>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
        <div onPointerDown={() => setShowIntro(false)} className="shrink-0 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-8 sm:pt-4 sm:pb-5">
          <form
            className="mx-auto max-w-[680px]"
            onSubmit={event => {
              event.preventDefault()
              sendPrompt(draft)
            }}
          >
            <div className="liquid-glass chat-composer flex items-end gap-3 rounded-[24px] p-2.5 pl-4 ring-1 ring-hairline focus-within:ring-2 focus-within:ring-brand/60 sm:pl-5">
              <textarea
                ref={inputRef}
                rows={1}
                value={draft}
                onChange={event => {
                  setDraft(event.target.value)
                  resizeInput(event.currentTarget)
                }}
                onKeyDown={onComposerKeyDown}
                placeholder="Type your question…"
                aria-label="Message Kshitiz"
                className="max-h-36 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-[16px] leading-snug text-ink placeholder:text-ink-3 focus:outline-none"
              />
              {streamingMsgId ? (
                <Button
                  type="button"
                  size="icon-lg"
                  onClick={stopStreaming}
                  aria-label="Stop typing"
                  className="size-11 shrink-0 rounded-full bg-ink text-canvas hover:opacity-90 active:scale-[0.97]"
                >
                  <Square size={14} fill="currentColor" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="icon-lg"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="size-11 shrink-0 rounded-full bg-primary text-primary-foreground hover:opacity-90 active:scale-[0.97] disabled:bg-ink/15 disabled:text-ink-3 disabled:opacity-100"
                >
                  <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
                </Button>
              )}
            </div>
            <p id={hintId} className="mt-2 text-center text-[13px] text-ink-3">
              Automated replies based on my portfolio.<span className="ml-2 hidden lg:inline">Enter to send · Shift + Enter for a new line</span>
            </p>
          </form>
        </div>
      </div>
    </DialogContent>
  )
}
