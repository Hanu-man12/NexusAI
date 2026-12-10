import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useConversations } from '@/contexts/ConversationsContext'
import { useToast } from '@/contexts/ToastContext'
import { useConversationMessages } from '@/hooks/useMessages'
import { WelcomeScreen } from '@/components/chat/WelcomeScreen'
import { MessageItem } from '@/components/chat/MessageItem'
import { Composer, type PendingAttachment } from '@/components/chat/Composer'
import { Badge } from '@/components/common/Badge'
import { IconCloud, IconWifiOff } from '@/components/common/Icons'
import { conversationService } from '@/api/services'
import { ApiNotConfiguredError } from '@/api/http'
import { uid } from '@/utils/id'
import { cn } from '@/utils/cn'
import type { ChatMessage } from '@/types/models'

export function Workspace() {
  const { mode, setMode, isOnline, user } = useAuth()
  const { activeId, setActiveId, conversations, createConversation, renameConversation } =
    useConversations()
  const { conversationId, setConversationId, messages, reload, mutate } = useConversationMessages()
  const { notify } = useToast()
  const [draft, setDraft] = useState('')
  const [attachments, setAttachments] = useState<PendingAttachment[]>([])
  const [busy, setBusy] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const convIdRef = useRef<string | null>(null)
  useEffect(() => {
    convIdRef.current = activeId
    setConversationId(activeId)
  }, [activeId, setConversationId])

  const activeConv = conversations.find((c) => c.id === conversationId)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, busy])

  const send = useCallback(async () => {
    const text = draft.trim()
    if ((!text && attachments.length === 0) || busy) return

    let id = convIdRef.current
    if (!id) {
      id = createConversation(text.slice(0, 48) || 'New conversation')
      convIdRef.current = id
      setConversationId(id)
    } else if (messages.length === 0 && text) {
      renameConversation(id, text.slice(0, 48))
    }

    const userMsg: ChatMessage = {
      id: uid('msg'),
      conversationId: id,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
      status: 'complete',
      attachments: attachments.map((a) => a.name),
    }
    const aiMsg: ChatMessage = {
      id: uid('msg'),
      conversationId: id,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
      status: 'sending',
    }

    setDraft('')
    setAttachments([])
    setBusy(true)
    mutate(id, (list) => [...list, userMsg, aiMsg])

    try {
      const reply = await conversationService.sendMessage({
        conversationId: id,
        message: text,
        mode,
        attachments: attachments.map((a) => ({ name: a.name, size: a.size })),
      })
      mutate(id, (list) =>
        list.map((m) =>
          m.id === aiMsg.id ? { ...m, content: reply.content, status: 'complete' } : m,
        ),
      )
    } catch (err) {
      const reason =
        err instanceof ApiNotConfiguredError
          ? 'AI responses require the NEXUS AI backend (FastAPI) or a connected local runtime. Your message was saved locally.'
          : err instanceof Error
            ? err.message
            : 'The response could not be completed.'
      mutate(id, (list) =>
        list.map((m) =>
          m.id === aiMsg.id ? { ...m, status: 'error', errorMessage: reason } : m,
        ),
      )
    } finally {
      setBusy(false)
    }
  }, [draft, attachments, busy, createConversation, renameConversation, messages.length, mutate, mode, setConversationId])

  const regenerate = useCallback(async () => {
    const id = convIdRef.current
    if (!id || busy) return
    const lastAi = [...messages].reverse().find((m) => m.role === 'assistant')
    if (!lastAi) return
    setBusy(true)
    mutate(id, (list) =>
      list.map((m) =>
        m.id === lastAi.id
          ? { ...m, status: 'sending', content: '', errorMessage: undefined }
          : m,
      ),
    )
    try {
      const reply = await conversationService.regenerate(id)
      mutate(id, (list) =>
        list.map((m) =>
          m.id === lastAi.id
            ? { ...m, content: reply.content, status: 'complete', errorMessage: undefined }
            : m,
        ),
      )
    } catch {
      mutate(id, (list) =>
        list.map((m) =>
          m.id === lastAi.id
            ? {
                ...m,
                status: 'error',
                errorMessage:
                  'Regeneration requires the NEXUS AI backend or a connected local runtime, which is not available right now.',
              }
            : m,
        ),
      )
    } finally {
      setBusy(false)
    }
  }, [busy, messages, mutate])

  const newChat = () => {
    setActiveId(null)
    convIdRef.current = null
    setConversationId(null)
    reload(null)
    setDraft('')
    setAttachments([])
  }

  const addAttachment = (file: File) => {
    const kind = file.name.toLowerCase().endsWith('.pdf')
      ? 'pdf'
      : /\.(csv|xlsx|xls)$/.test(file.name.toLowerCase())
        ? 'data'
        : 'other'
    if (kind === 'other') {
      notify('Only PDF, CSV and Excel files can be attached.', 'warning')
      return
    }
    setAttachments((prev) =>
      prev.some((a) => a.name === file.name)
        ? prev
        : [...prev, { name: file.name, size: file.size, kind }],
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Mode bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border-subtle bg-surface px-4 py-2">
        <div className="flex overflow-hidden rounded-lg border border-border-subtle">
          <ModeButton active={mode === 'online'} onClick={() => setMode('online')} icon={<IconCloud className="h-4 w-4" />}>
            Online
          </ModeButton>
          <ModeButton
            active={mode === 'offline'}
            onClick={() => {
              if (isOnline) {
                notify(
                  'Offline mode switches to the local AI runtime. Cloud features are paused until you return online.',
                  'info',
                )
              }
              setMode('offline')
            }}
            icon={<IconWifiOff className="h-4 w-4" />}
          >
            Offline
          </ModeButton>
        </div>
        {mode === 'offline' && <Badge tone="warning">Local runtime — cloud features paused</Badge>}
        {user?.isGuest && <Badge tone="neutral">Guest — data stays local</Badge>}
        <div className="ml-auto flex items-center gap-2">
          {activeConv && (
            <span className="hidden max-w-40 truncate text-xs text-fg-subtle sm:inline">
              {activeConv.title}
            </span>
          )}
          <button
            type="button"
            onClick={newChat}
            className="rounded-lg border border-border-subtle bg-surface-2 px-3 py-1.5 text-xs font-medium text-fg transition-base hover:bg-surface-3"
          >
            New conversation
          </button>
        </div>
      </div>

      {/* Messages / welcome */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <WelcomeScreen onPick={(p) => setDraft(p)} />
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6">
            {messages.map((m) => (
              <MessageItem key={m.id} message={m} onRegenerate={m.status === 'complete' ? regenerate : undefined} />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-border-subtle bg-bg px-4 py-3">
        <div className="mx-auto max-w-3xl">
          <Composer
            value={draft}
            onChange={setDraft}
            onSend={send}
            onAttachment={addAttachment}
            attachments={attachments}
            onRemoveAttachment={(name) => setAttachments((prev) => prev.filter((a) => a.name !== name))}
            mode={mode}
            disabled={busy}
          />
          <p className="mt-2 text-center text-xs text-fg-subtle">
            Messages are saved locally. AI responses require the backend or the local runtime.
          </p>
        </div>
      </div>
    </div>
  )
}

function ModeButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-base',
        active ? 'bg-accent text-white' : 'bg-surface text-fg-muted hover:text-fg',
      )}
    >
      {icon}
      {children}
    </button>
  )
}
