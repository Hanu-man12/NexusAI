import { useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { Badge } from '@/components/common/Badge'
import { StatusDot } from '@/components/common/StatusDot'
import { IconChevronLeft, IconMenu } from '@/components/common/Icons'

const TITLES: Array<[string, string]> = [
  ['/app', 'AI Workspace'],
  ['/app/documents', 'Documents'],
  ['/app/analytics', 'Data Analysis'],
  ['/app/domains', 'Domain Knowledge'],
  ['/app/sync', 'Sync Centre'],
  ['/app/settings', 'Settings'],
  ['/app/organisation', 'Organisation'],
]

export function Topbar({
  onMenuClick,
  onToggleSidebar,
  sidebarCollapsed,
}: {
  onMenuClick: () => void
  onToggleSidebar: () => void
  sidebarCollapsed: boolean
}) {
  const { pathname } = useLocation()
  const { mode, isOnline, user } = useAuth()

  const title = [...TITLES]
    .sort((a, b) => b[0].length - a[0].length)
    .find(([p]) => pathname === p || pathname.startsWith(p + '/'))?.[1] ?? 'NEXUS AI'

  return (
    <header className="flex h-14 items-center gap-3 border-b border-border-subtle bg-surface px-4">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="grid h-9 w-9 place-items-center rounded-lg text-fg-muted transition-base hover:bg-surface-2 md:hidden"
      >
        <IconMenu className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onToggleSidebar}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="hidden h-9 w-9 place-items-center rounded-lg text-fg-subtle transition-base hover:bg-surface-2 hover:text-fg md:grid"
      >
        <IconChevronLeft
          className={`h-5 w-5 transition-transform duration-200 ${sidebarCollapsed ? 'rotate-180' : ''}`}
        />
      </button>

      <h1 className="text-sm font-semibold text-fg">{title}</h1>

      <div className="ml-auto flex items-center gap-3">
        <Badge tone={mode === 'online' ? 'accent' : 'neutral'}>
          {mode === 'online' ? 'Online Mode' : 'Offline Mode'}
        </Badge>
        <StatusDot state={isOnline ? 'online' : 'offline'} className="hidden sm:inline-flex" />
        {user?.organisation && (
          <span className="hidden truncate text-xs text-fg-subtle lg:inline">
            {user.organisation.name}
          </span>
        )}
        <ThemeToggle />
      </div>
    </header>
  )
}
