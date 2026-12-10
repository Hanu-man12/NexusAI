import { useState } from 'react'
import type { ChatMessage } from '@/types/models'
import { useToast } from '@/contexts/ToastContext'
import { ThinkingDots } from '@/components/common/States'
import { IconCopy, IconRefresh, IconAlert, IconChat } from '@/components/common/Icons'
import { cn } from '@/utils/cn'

export function MessageItem({
  message,
  onRegenerate,
}: {
  message: ChatMessage
  onRegenerate?: () => void
}) {
  const { notify } = useToast()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      notify('Copying is not available in this browser context.', 'error')
    }
  }

  const isUser = message.role === 'user'

  return (
    <article
      className={cn('flex w-full gap-3', isUser ? 'justify-end' : 'justify-start')}
      aria-label={isUser ? 'Your message' : 'NEXUS AI response'}
    >
      {!isUser && (
        <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-white">
          <IconChat className="h-4 w-4" />
        </span>
      )}
      <div className={cn('group max-w-[85%] sm:max-w-[75%]', isUser && 'order-first')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words',
            isUser
              ? 'rounded-br-md bg-accent text-white'
              : message.status === 'error'
                ? 'rounded-bl-md border border-danger/40 bg-surface text-fg'
                : 'rounded-bl-md border border-border-subtle bg-surface text-fg',
          )}
        >
          {message.status === 'sending' && !isUser ? (
            <span className="flex items-center gap-3 py-1">
              <ThinkingDots />
              <span className="text-xs text-fg-subtle">NEXUS AI is thinking…</span>
            </span>
          ) : message.status === 'error' ? (
            <span className="flex items-start gap-2">
              <IconAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
              <span>
                {message.errorMessage ?? 'The response could not be completed.'}
              </span>
            </span>
          ) : (
            message.content
          )}
        </div>

        {!isUser && message.status === 'complete' && (
          <div className="mt-1.5 flex items-center gap-1 opacity-0 transition-base group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-fg-subtle hover:bg-surface-2 hover:text-fg"
              aria-label="Copy response"
            >
              <IconCopy className="h-3.5 w-3.5" />
              {copied ? 'Copied' : 'Copy'}
            </button>
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-fg-subtle hover:bg-surface-2 hover:text-fg"
                aria-label="Regenerate response"
              >
                <IconRefresh className="h-3.5 w-3.5" />
                Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
