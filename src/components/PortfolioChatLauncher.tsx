import { useEffect, useRef, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Dialog, DialogTrigger } from '@/components/ui/dialog'

type Chat = typeof import('./PortfolioChat').default
type LoadState = 'idle' | 'loading' | 'error'

let preparedChat: Chat | undefined
let chatRequest: Promise<Chat> | undefined

function prepareChat() {
  chatRequest ??= import('./PortfolioChat')
    .then(module => {
      preparedChat = module.default
      return preparedChat
    })
    .catch(error => {
      chatRequest = undefined
      throw error
    })
  return chatRequest
}

function warmChat() {
  void prepareChat().catch(() => {
    // Opening the chat retries the request and reports any user-facing failure.
  })
}

export default function PortfolioChatLauncher() {
  const [Chat, setChat] = useState<Chat | null>(null)
  const [open, setOpen] = useState(false)
  const [loadState, setLoadState] = useState<LoadState>('idle')
  const loading = useRef(false)

  useEffect(() => {
    if (!('requestIdleCallback' in window)) return
    const idle = window.requestIdleCallback(warmChat)
    return () => window.cancelIdleCallback(idle)
  }, [])

  async function changeOpen(next: boolean) {
    if (!next || Chat) {
      setOpen(next)
      return
    }
    if (loading.current) return
    if (preparedChat) {
      const ReadyChat = preparedChat
      setChat(() => ReadyChat)
      setOpen(true)
      setLoadState('idle')
      return
    }

    loading.current = true
    setLoadState('loading')
    try {
      const LoadedChat = await prepareChat()
      setChat(() => LoadedChat)
      setOpen(true)
      setLoadState('idle')
    } catch {
      setLoadState('error')
    } finally {
      loading.current = false
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={loadState === 'error' ? 'Retry opening portfolio assistant chat' : 'Open portfolio assistant chat'}
          aria-busy={loadState === 'loading'}
          title="Ask Kshitiz’s portfolio assistant"
          className="portfolio-launcher"
          onFocus={warmChat}
          onPointerEnter={event => { if (event.pointerType === 'mouse') warmChat() }}
        >
          <img src="/assets/chat-clay-icon.png" width={32} height={32} alt="" draggable={false} />
          {loadState === 'loading' && (
            <LoaderCircle aria-hidden="true" strokeWidth={1.75} className="pointer-events-none absolute size-10 animate-spin text-brand motion-reduce:animate-none" />
          )}
        </button>
      </DialogTrigger>
      <span role="status" className="sr-only">
        {loadState === 'loading' && 'Loading portfolio assistant…'}
        {loadState === 'error' && 'The portfolio assistant could not load. Activate the chat button to retry.'}
      </span>
      {Chat && <Chat open={open} setOpen={setOpen} />}
    </Dialog>
  )
}
