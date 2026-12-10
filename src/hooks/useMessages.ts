import { useCallback, useEffect, useState } from 'react'
import type { ChatMessage } from '@/types/models'
import { storage } from '@/services/storage.service'

const key = (convId: string) => `messages.${convId}`

/**
 * Message state for a conversation, persisted locally. Reads/writes go
 * straight to storage each call so concurrent conversation creation cannot
 * be lost to stale React closures. The future sync service uploads these
 * only after a verified backend sync.
 */
export function useConversationMessages() {
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const reload = useCallback((id: string | null) => {
    setMessages(id ? (storage.get<ChatMessage[]>(key(id)) ?? []) : [])
  }, [])

  useEffect(() => {
    reload(conversationId)
  }, [conversationId, reload])

  /** Reads the authoritative list from storage, applies the updater, persists and refreshes state. */
  const mutate = useCallback(
    (id: string, updater: (list: ChatMessage[]) => ChatMessage[]) => {
      const current = storage.get<ChatMessage[]>(key(id)) ?? []
      const next = updater(current)
      storage.set(key(id), next)
      setMessages(next)
    },
    [],
  )

  return { conversationId, setConversationId, messages, reload, mutate }
}
