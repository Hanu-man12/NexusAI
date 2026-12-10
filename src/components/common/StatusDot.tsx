import type { SyncState } from '@/types/models'
import { cn } from '@/utils/cn'

const COLORS: Record<SyncState, string> = {
  online: 'bg-success',
  offline: 'bg-fg-subtle',
  'sync-pending': 'bg-warning',
  syncing: 'bg-info',
  synced: 'bg-success',
  error: 'bg-danger',
}

const LABELS: Record<SyncState, string> = {
  online: 'Online',
  offline: 'Offline',
  'sync-pending': 'Sync pending',
  syncing: 'Syncing',
  synced: 'Synced',
  error: 'Connection error',
}

export function StatusDot({ state, className }: { state: SyncState; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-xs font-medium text-fg-muted', className)}>
      <span className={cn('relative inline-flex h-2 w-2 rounded-full', COLORS[state])}>
        {(state === 'syncing' || state === 'online') && (
          <span
            className={cn('absolute inset-0 animate-ping rounded-full opacity-60', COLORS[state])}
            aria-hidden="true"
          />
        )}
      </span>
      {LABELS[state]}
    </span>
  )
}
