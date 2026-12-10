import { NavLink } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
  IconChat,
  IconDocument,
  IconChart,
  IconDomain,
  IconSync,
  IconSettings,
  IconBuilding,
} from '@/components/common/Icons'
import { cn } from '@/utils/cn'

/**
 * Mobile bottom navigation bar.
 * Shown only on small screens (< md breakpoint) inside the app layout.
 * Provides fast thumb-reach access to primary sections.
 */

interface NavItem {
  to: string
  label: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  end?: boolean
}

export function BottomNav() {
  const { user } = useAuth()
  const role = user?.orgRole ?? 'personal'
  const isAdmin =
    role === 'institution_admin' || role === 'business_admin' || role === 'super_admin'

  const items: NavItem[] = [
    { to: '/app', label: 'Chat', icon: IconChat, end: true },
    { to: '/app/documents', label: 'Docs', icon: IconDocument },
    { to: '/app/analytics', label: 'Data', icon: IconChart },
    { to: '/app/domains', label: 'Domains', icon: IconDomain },
    ...(isAdmin
      ? [{ to: '/app/organisation', label: 'Org', icon: IconBuilding }]
      : [{ to: '/app/sync', label: 'Sync', icon: IconSync }]),
    { to: '/app/settings', label: 'Settings', icon: IconSettings },
  ]

  return (
    <nav
      aria-label="Mobile navigation"
      className="safe-area-bottom flex border-t border-border-subtle bg-surface md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-base',
              isActive ? 'text-accent' : 'text-fg-subtle hover:text-fg',
            )
          }
        >
          {({ isActive }) => (
            <>
              <item.icon
                className={cn('h-5 w-5 shrink-0', isActive && 'scale-110')}
                style={{ transition: 'transform 150ms' }}
              />
              {item.label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
