import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useReducedMotion } from 'framer-motion'
import {
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  Camera,
  Check,
  ChevronDown,
  Code2,
  Copy,
  GraduationCap,
  LoaderCircle,
  Mail,
  MessageSquareText,
  PanelLeft,
  Plus,
  RotateCcw,
  Square,
  SquarePen,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Kbd } from '@/components/ui/kbd'
import { contact, person } from '@/data/site'
import {
  generatePortfolioReply,
  QUICK_TOPICS,
  STARTER_PROMPTS,
  type ChatAction,
  type ChatItem,
  type PortfolioReply,
  type ResponseStyle,
} from '@/lib/portfolioChatEngine'
import { useMedia } from '@/lib/useMedia'
import { useScrollLock } from '@/lib/useScrollLock'

type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  query?: string
  text: string
  bullets?: string[]
  items?: ChatItem[]
  actions?: ChatAction[]
  followUps?: string[]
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

const TOPIC_ICONS = [BriefcaseBusiness, GraduationCap, Code2, Camera, Mail]
const STARTER_ICONS = [BriefcaseBusiness, GraduationCap, Code2, Mail]
const STARTER_TINTS = ['bg-pastel-sky', 'bg-pastel-sage', 'bg-pastel-sand', 'bg-pastel-peach']

const makeId = () => Math.random().toString(36).slice(2, 10)

const createEmptyThread = (): ChatThread => ({
  id: makeId(),
  title: 'New chat',
  updatedAt: Date.now(),
  messages: [],
})

export default function PortfolioChat({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const still = useReducedMotion() ?? false
  const isDesktop = useMedia('(min-width: 48rem)')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [style, setStyle] = useState<ResponseStyle>('concise')
  const [threads, setThreads] = useState<ChatThread[]>(() => [createEmptyThread()])
  const [activeId, setActiveId] = useState<string>(() => threads[0].id)
  const [draft, setDraft] = useState('')
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const thinkTimer = useRef<number | null>(null)
  const streamTimer = useRef<number | null>(null)
  const messagesRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const hintId = useId()

  useScrollLock(open)

  const activeThread = threads.find(t => t.id === activeId) ?? threads[0]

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
    setSidebarOpen(false)
  }, [open])

  useEffect(() => {
    const el = messagesRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: still ? 'auto' : 'smooth' })
  }, [activeThread?.messages.length, streamingMsgId, still])

  function resizeInput(el: HTMLTextAreaElement | null) {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`
  }

  function startNewChat() {
    stopStreaming()
    const current = threads.find(t => t.id === activeId)
    if (current && current.messages.length === 0) {
      setSidebarOpen(false)
      inputRef.current?.focus({ preventScroll: true })
      return
    }
    const next = createEmptyThread()
    setThreads(prev => [next, ...prev])
    setActiveId(next.id)
    setSidebarOpen(false)
    setDraft('')
    resizeInput(inputRef.current)
    window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 20)
  }

  function deleteThread(threadId: string) {
    if (threadId === activeId) stopStreaming()
    setThreads(prev => {
      const remaining = prev.filter(t => t.id !== threadId)
      if (remaining.length === 0) {
        const fresh = createEmptyThread()
        setActiveId(fresh.id)
        return [fresh]
      }
      if (threadId === activeId) setActiveId(remaining[0].id)
      return remaining
    })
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

  function sendPrompt(rawText: string, forceNewThread = false) {
    const query = rawText.trim()
    if (!query || streamingMsgId) return

    let targetId = activeThread.id
    const reply = generatePortfolioReply(query, style)
    const userMsg: ChatMessage = { id: makeId(), role: 'user', text: query }

    if (forceNewThread && activeThread.messages.length > 0) {
      const fresh = createEmptyThread()
      targetId = fresh.id
      fresh.title = query.length > 36 ? `${query.slice(0, 36).trim()}…` : query
      fresh.messages = [userMsg]
      setThreads(prev => [fresh, ...prev])
      setActiveId(fresh.id)
    } else {
      setThreads(prev =>
        prev.map(t =>
          t.id === targetId
            ? {
                ...t,
                title: t.messages.length === 0 ? (query.length > 36 ? `${query.slice(0, 36).trim()}…` : query) : t.title,
                updatedAt: Date.now(),
                messages: [...t.messages, userMsg],
              }
            : t,
        ),
      )
    }

    setDraft('')
    setSidebarOpen(false)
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
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendPrompt(draft)
    }
  }

  return (
    <DialogContent
      showCloseButton={false}
      aria-describedby={hintId}
      overlayClassName="supports-backdrop-filter:backdrop-blur-sm duration-150 motion-reduce:animate-none"
      onOpenAutoFocus={event => {
        const target = window.matchMedia('(min-width: 48rem)').matches ? inputRef.current : closeRef.current
        if (!target) return
        event.preventDefault()
        target.focus({ preventScroll: true })
      }}
      className="inset-0 top-0 left-0 grid h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 grid-rows-[minmax(0,1fr)] gap-0 overflow-hidden overscroll-none rounded-none border-0 bg-canvas p-0 text-ink data-open:animate-none data-closed:animate-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(900px,calc(100dvh-3rem))] sm:w-[calc(100vw-3rem)] sm:max-w-[1320px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px] sm:border sm:border-hairline sm:shadow-[0_32px_100px_-20px_rgb(21_40_63/0.32)]"
    >
      <DialogTitle className="sr-only">Chat with Kshitiz</DialogTitle>
      <div className="relative grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[248px_minmax(0,1fr)]">
        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close chat history"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-20 bg-black/25 md:hidden"
          />
        )}

        {/* Thread history and quick topics */}
        <aside
          aria-label="Chat history and quick topics"
          inert={!sidebarOpen && !isDesktop}
          aria-hidden={!sidebarOpen && !isDesktop}
          className={`absolute inset-y-0 left-0 z-30 flex w-[min(280px,calc(100vw-3rem))] flex-col border-r border-hairline bg-studio md:w-auto transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none md:static md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0 shadow-float' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-hairline px-3 pt-[calc(0.625rem+env(safe-area-inset-top))] pb-2.5 md:pt-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={startNewChat}
              className="min-h-12 flex-1 justify-start gap-2 rounded-[14px] border-ink bg-ink px-4 text-[14px] font-semibold text-canvas hover:opacity-90 active:scale-[0.97]"
            >
              <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
              New chat
            </Button>
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="grid size-11 place-items-center rounded-[12px] text-ink-2 hover:bg-accent active:scale-[0.97] md:hidden"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-5">
            <p className="px-2 text-[13px] font-semibold text-ink-3">Chats</p>
            <ul className="mt-1.5 space-y-1">
              {threads.map(thread => {
                const isActive = thread.id === activeThread.id
                return (
                  <li key={thread.id} className="group flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        stopStreaming()
                        setActiveId(thread.id)
                        setSidebarOpen(false)
                      }}
                      aria-current={isActive ? 'true' : undefined}
                      className={`flex min-h-11 min-w-0 flex-1 items-center rounded-[11px] px-2.5 text-left text-[13px] transition-colors active:scale-[0.98] ${
                        isActive
                          ? 'bg-card font-semibold text-ink shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
                          : 'text-ink-2 hover:bg-accent'
                      }`}
                    >
                      <MessageSquareText size={16} className="mr-2 shrink-0 text-ink-3" aria-hidden="true" />
                      <span className="truncate">{thread.title}</span>
                    </button>
                    {threads.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Delete ${thread.title}`}
                        onClick={() => deleteThread(thread.id)}
                        className="grid size-11 shrink-0 place-items-center rounded-[11px] text-ink-3 hover:bg-accent hover:text-ink active:scale-[0.97]"
                      >
                        <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>

            <p className="mt-6 px-2 text-[13px] font-semibold text-ink-3">Ask about</p>
            <ul className="mt-1.5 space-y-1">
              {QUICK_TOPICS.map((topic, index) => {
                const TopicIcon = TOPIC_ICONS[index]
                return (
                  <li key={topic.label}>
                    <button
                      type="button"
                      disabled={Boolean(streamingMsgId)}
                      onClick={() => sendPrompt(topic.prompt, true)}
                      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-[11px] px-2.5 text-left text-[13px] text-ink-2 transition-colors hover:bg-accent hover:text-ink active:scale-[0.98] disabled:opacity-50"
                    >
                      <TopicIcon size={17} strokeWidth={1.75} className="shrink-0 text-ink-3" aria-hidden="true" />
                      <span className="min-w-0 flex-1">{topic.label}</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} className="shrink-0 text-ink-3" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="border-t border-hairline p-3">
            <div className="flex items-center gap-2.5 rounded-[18px] border border-hairline bg-card p-3 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
              <img
                src={person.avatar.src}
                width={36}
                height={36}
                alt=""
                className="size-9 shrink-0 rounded-full object-cover ring-1 ring-hairline"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-ink">{person.shortName}</p>
                <p className="truncate text-[13px] text-ink-3">{person.location}</p>
              </div>
              <a
                href={`mailto:${contact.email}`}
                aria-label="Email Kshitiz"
                title={`Email ${contact.email}`}
                className="grid size-11 shrink-0 place-items-center rounded-full text-brand hover:bg-brand/10 active:scale-[0.97]"
              >
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>
        </aside>

        {/* Main conversation column */}
        <div className="portfolio-chat-surface relative flex min-h-0 min-w-0 flex-col bg-canvas">
          <header className="flex min-h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 items-center justify-between gap-2 border-b border-hairline bg-canvas/85 px-3 pt-[env(safe-area-inset-top)] backdrop-blur-md sm:px-5 md:min-h-14 md:pt-0">
            <div className="flex min-w-0 items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                onClick={() => setSidebarOpen(v => !v)}
                aria-label="Toggle chat sidebar"
                aria-expanded={sidebarOpen}
                className="size-11 rounded-full md:hidden"
              >
                <PanelLeft size={18} strokeWidth={1.75} aria-hidden="true" />
              </Button>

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
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                onClick={startNewChat}
                aria-label="New chat"
                title="New chat"
                className="size-11 rounded-full md:hidden"
              >
                <SquarePen size={17} strokeWidth={1.75} aria-hidden="true" />
              </Button>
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

          <div ref={messagesRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
            <div className={`mx-auto flex w-full max-w-[780px] flex-col ${activeThread.messages.length === 0 ? 'min-h-full justify-center' : ''}`}>
              {activeThread.messages.length === 0 ? (
                <div className="py-3 sm:py-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="relative mb-5 rounded-[28px] border border-hairline bg-card p-2 shadow-[0_8px_32px_-12px_rgb(36_62_95/0.2)]">
                      <img src={person.avatar.src} width={72} height={72} alt="Clay portrait of Kshitiz" className="size-16 rounded-[22px] object-cover sm:size-[72px]" />
                      <span aria-hidden="true" className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full border-4 border-canvas bg-pastel-sky text-brand">
                        <MessageSquareText size={13} strokeWidth={2} />
                      </span>
                    </div>
                    <h2 className="max-w-[18ch] text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.045em] text-ink">
                      Hey — what do you want to know?
                    </h2>
                    <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-ink-2">
                      Ask about my work, how I design and build, or how we can work together. Pick a prompt below or type your own.
                    </p>
                  </div>

                  <div className="mt-7 grid gap-3 sm:mt-9 sm:grid-cols-2">
                    {STARTER_PROMPTS.map((item, index) => {
                      const StarterIcon = STARTER_ICONS[index]
                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => sendPrompt(item.prompt)}
                          className="chat-starter group flex min-h-11 items-start gap-3 rounded-[20px] border border-hairline bg-card p-4 text-left shadow-[0_2px_8px_-5px_rgb(29_29_31/0.12)] transition-[border-color,transform] duration-150 hover:border-ink/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus sm:p-5"
                        >
                          <span className={`grid size-10 shrink-0 place-items-center rounded-[13px] text-ink-2 ${STARTER_TINTS[index]}`}>
                            <StarterIcon size={20} strokeWidth={1.6} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-semibold leading-snug text-ink">{item.title}</span>
                            <span className="mt-1 block text-[13px] leading-relaxed text-ink-2">{item.description}</span>
                          </span>
                          <ArrowUpRight size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink-3 transition-colors group-hover:text-brand" aria-hidden="true" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-6 pb-2" role="log" aria-live="polite" aria-relevant="additions">
                  {activeThread.messages.map((msg, idx) => {
                    const isLast = idx === activeThread.messages.length - 1
                    if (msg.role === 'user') {
                      return (
                        <div key={msg.id} className="flex justify-end">
                          <div className="max-w-[85%] rounded-[20px] bg-ink px-4 py-2.5 text-[15px] leading-relaxed text-canvas">
                            {msg.text}
                          </div>
                        </div>
                      )
                    }

                    return (
                      <div key={msg.id} className="flex items-start gap-3">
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

                          {msg.items && msg.items.length > 0 && (
                            <ul className="divide-y divide-hairline overflow-hidden rounded-[18px] border border-hairline bg-studio/75">
                              {msg.items.map(item => (
                                <li key={`${item.title}-${item.meta ?? ''}`} className="px-4 py-3">
                                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <span className="text-[14px] font-semibold tracking-[-0.015em] text-ink">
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
                              {msg.actions.map(action => (
                                <a
                                  key={action.label}
                                  href={action.href}
                                  target={action.external ? '_blank' : undefined}
                                  rel={action.external ? 'noreferrer' : undefined}
                                  onClick={() => handleActionClick(action)}
                                  className="press inline-flex min-h-11 items-center gap-1.5 rounded-full border border-hairline bg-card px-3.5 text-[13px] font-semibold text-brand hover:border-brand/40 hover:bg-brand/[0.06] active:scale-[0.97]"
                                >
                                  {action.label}
                                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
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
                                className="inline-flex min-h-11 w-[86px] items-center justify-center gap-1.5 rounded-full text-[13px] font-medium text-ink-2 hover:bg-studio hover:text-ink active:scale-[0.97]"
                              >
                                {copiedId === msg.id ? <Check size={14} strokeWidth={1.75} aria-hidden="true" /> : <Copy size={14} strokeWidth={1.75} aria-hidden="true" />}
                                {copiedId === msg.id ? 'Copied' : 'Copy'}
                              </button>
                              <button
                                type="button"
                                onClick={() => regenerateMessage(msg)}
                                disabled={Boolean(streamingMsgId)}
                                aria-label={`Switch reply style to ${style === 'concise' ? 'in depth' : 'quick'}`}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-ink-2 hover:bg-studio hover:text-ink active:scale-[0.97] disabled:opacity-40"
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
                            <div className="flex flex-wrap gap-2 pt-2">
                              {msg.followUps.map(follow => (
                                <button
                                  key={follow}
                                  type="button"
                                  disabled={Boolean(streamingMsgId)}
                                  onClick={() => sendPrompt(follow)}
                                  className="press min-h-11 rounded-full border border-hairline bg-studio px-3.5 text-left text-[13px] font-medium text-ink-2 hover:border-ink/25 hover:text-ink active:scale-[0.97] disabled:opacity-40"
                                >
                                  {follow}
                                </button>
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

          <div className="shrink-0 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-8 sm:pt-4 sm:pb-5">
            <form
              className="mx-auto max-w-[780px]"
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
                  placeholder="Ask me anything about my work…"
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
                Built from my real work and background.<span className="ml-2 hidden lg:inline">Enter to send · Shift + Enter for a new line</span>
              </p>
            </form>
          </div>
        </div>
      </div>
    </DialogContent>
  )
}
