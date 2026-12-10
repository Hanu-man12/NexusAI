import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Conversation } from '@/types/models'
import { localSession } from '@/services/auth.service'
import { uid } from '@/utils/id'

interface ConversationsContextValue {
  conversations: Conversation[]
  activeId: string | null
  setActiveId: (id: string | null) => void
  /** Creates a conversation and returns its id synchronously. */
  createConversation: (title?: string) => string
  renameConversation: (id: string, title: string) => void
  deleteConversation: (id: string) => void
  search: (q: string) => Conversation[]
}

const ConversationsContext = createContext<ConversationsContextValue | null>(null)

export function ConversationsProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    localSession.getConversations(),
  )
  const [activeId, setActiveIdState] = useState<string | null>(null)

  const persist = useCallback((list: Conversation[]) => {
    setConversations(list)
    localSession.setConversations(list)
  }, [])

  const setActiveId = useCallback((id: string | null) => {
    setActiveIdState(id)
  }, [])

  const createConversation = useCallback(
    (title = 'New conversation') => {
      const conv: Conversation = {
        id: uid('conv'),
        title,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        mode: 'online',
        messageCount: 0,
      }
      persist([conv, ...conversations])
      setActiveIdState(conv.id)
      return conv.id
    },
    [conversations, persist],
  )

  const renameConversation = useCallback(
    (id: string, title: string) => {
      persist(conversations.map((c) => (c.id === id ? { ...c, title } : c)))
    },
    [conversations, persist],
  )

  const deleteConversation = useCallback(
    (id: string) => {
      const next = conversations.filter((c) => c.id !== id)
      persist(next)
      if (activeId === id) setActiveIdState(next[0]?.id ?? null)
    },
    [conversations, persist, activeId],
  )

  const search = useCallback(
    (q: string) => {
      const needle = q.trim().toLowerCase()
      if (!needle) return conversations
      return conversations.filter((c) => c.title.toLowerCase().includes(needle))
    },
    [conversations],
  )

  const value = useMemo(
    () => ({
      conversations,
      activeId,
      setActiveId,
      createConversation,
      renameConversation,
      deleteConversation,
      search,
    }),
    [conversations, activeId, setActiveId, createConversation, renameConversation, deleteConversation, search],
  )

  return <ConversationsContext.Provider value={value}>{children}</ConversationsContext.Provider>
}

export function useConversations(): ConversationsContextValue {
  const ctx = useContext(ConversationsContext)
  if (!ctx) throw new Error('useConversations must be used within ConversationsProvider')
  return ctx
}
