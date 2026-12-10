import type { ReactNode } from 'react'
import { IconAlert, IconSync } from './Icons'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {icon && <div className="grid h-12 w-12 place-items-center rounded-xl bg-surface-3 text-fg-subtle">{icon}</div>}
      <h3 className="text-base font-semibold text-fg">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-fg-muted">{description}</p>
      {action}
    </div>
  )
}

export function ErrorState({
  title,
  message,
  onRetry,
  retryLabel = 'Retry',
}: {
  title: string
  message: string
  onRetry?: () => void
  retryLabel?: string
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center"
    >
      <div className="grid h-12 w-12 place-items-center rounded-xl bg-danger/10 text-danger">
        <IconAlert className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-fg">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-fg-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-2 px-4 py-2 text-sm font-medium text-fg transition-base hover:bg-surface-3"
        >
          <IconSync className="h-4 w-4" />
          {retryLabel}
        </button>
      )}
    </div>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-8" role="status" aria-live="polite">
      <span
        className="h-6 w-6 animate-spin rounded-full border-2 border-border-subtle border-t-accent"
        aria-hidden="true"
      />
      {label && <span className="text-sm text-fg-muted">{label}</span>}
    </div>
  )
}

export function ThinkingDots() {
  return (
    <span className="inline-flex items-center gap-1.5" role="status" aria-label="NEXUS AI is thinking">
      <span className="nx-thinking-dot h-2 w-2 rounded-full bg-accent" />
      <span className="nx-thinking-dot h-2 w-2 rounded-full bg-accent" />
      <span className="nx-thinking-dot h-2 w-2 rounded-full bg-accent" />
    </span>
  )
}
