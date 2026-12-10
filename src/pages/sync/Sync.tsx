import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useConversations } from '@/contexts/ConversationsContext'
import { useToast } from '@/contexts/ToastContext'
import { Card } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { StatusDot } from '@/components/common/StatusDot'
import { syncService } from '@/api/services'
import { ApiNotConfiguredError } from '@/api/http'
import { localSession } from '@/services/auth.service'
import { formatDateTime, formatBytes, timeAgo } from '@/utils/format'
import { IconSync, IconCheck, IconCloud } from '@/components/common/Icons'

export function Sync() {
  const { isOnline, user } = useAuth()
  const { conversations } = useConversations()
  const { notify } = useToast()
  const [syncing, setSyncing] = useState(false)
  const [lastSync, setLastSync] = useState<string | null>(() => localSession.getLastSync())

  const usageBytes = localSession.getStorageUsageBytes()
  const canSync = !user?.isGuest && isOnline

  const doSync = async () => {
    if (syncing) return
    if (user?.isGuest) {
      notify('Guest data remains local and is not uploaded. Sign in to enable sync.', 'info')
      return
    }
    setSyncing(true)
    try {
      await syncService.syncNow()
      const now = new Date().toISOString()
      localSession.setLastSync(now)
      setLastSync(now)
      notify('Synchronisation complete.', 'success')
    } catch (err) {
      const msg =
        err instanceof ApiNotConfiguredError
          ? 'Synchronisation is performed by the backend, which is not connected yet. Local data is safe on this device.'
          : err instanceof Error
            ? err.message
            : 'Sync failed.'
      notify(msg, 'warning')
    } finally {
      setSyncing(false)
    }
  }

  const pendingCount = user?.isGuest ? conversations.length : isOnline ? 0 : conversations.length

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-fg">Sync Centre</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Local data, pending changes and synchronisation status.
          </p>
        </div>
        <Button onClick={doSync} disabled={syncing}>
          <IconSync className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing…' : 'Sync Now'}
        </Button>
      </div>

      {/* Status overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">Connection</p>
          <div className="mt-2">
            <StatusDot state={isOnline ? 'online' : 'offline'} />
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">Sync status</p>
          <div className="mt-2">
            {syncing ? (
              <StatusDot state="syncing" />
            ) : !user || user.isGuest ? (
              <Badge tone="neutral">Local only</Badge>
            ) : pendingCount > 0 ? (
              <StatusDot state="sync-pending" />
            ) : lastSync ? (
              <StatusDot state="synced" />
            ) : (
              <StatusDot state="offline" />
            )}
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">Last sync</p>
          <p className="mt-2 text-sm font-semibold text-fg">
            {lastSync ? formatDateTime(lastSync) : 'Never'}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">Local storage</p>
          <p className="mt-2 text-sm font-semibold text-fg">{formatBytes(usageBytes)}</p>
        </Card>
      </div>

      {/* Explanation */}
      <Card className="mt-6 p-5">
        <h3 className="text-sm font-semibold text-fg">How sync works</h3>
        <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-fg-muted">
          <li className="flex gap-2.5">
            <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            Guest data remains local and is never uploaded.
          </li>
          <li className="flex gap-2.5">
            <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            Signed-in user data syncs when the internet is available and permission allows.
          </li>
          <li className="flex gap-2.5">
            <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            Pending changes must be uploaded successfully before they are available in the cloud.
          </li>
          <li className="flex gap-2.5">
            <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            Sync always respects organisation permissions.
          </li>
          <li className="flex gap-2.5">
            <IconCloud className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            Sync operations run through the backend API, not the browser.
          </li>
        </ul>
        {!canSync && !user?.isGuest && (
          <p className="mt-4 rounded-lg bg-warning/10 px-3 py-2.5 text-xs leading-relaxed text-warning">
            You are offline. Local work continues; sync resumes automatically when the connection
            returns.
          </p>
        )}
      </Card>

      {/* Local conversations */}
      <Card className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3">
          <p className="text-sm font-medium text-fg">Local conversations</p>
          <Badge tone={pendingCount > 0 ? 'warning' : 'neutral'}>
            {pendingCount} pending
          </Badge>
        </div>
        {conversations.length === 0 ? (
          <p className="px-5 py-6 text-sm text-fg-muted">
            No local conversations yet. Start one from the AI Workspace.
          </p>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {conversations.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <span className="min-w-0 truncate text-sm text-fg">{c.title}</span>
                <span className="shrink-0 text-xs text-fg-subtle">
                  {timeAgo(c.updatedAt)} ·{' '}
                  {user?.isGuest || !isOnline ? (
                    <span className="text-warning">local</span>
                  ) : (
                    <span className="text-success">synced</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
