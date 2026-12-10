import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useConversations } from '@/contexts/ConversationsContext'
import { Logo } from '@/components/common/Logo'
import {
  IconChat,
  IconDocument,
  IconChart,
  IconDomain,
  IconSync,
  IconSettings,
  IconPlus,
  IconBuilding,
  IconLogout,
  IconX,
  IconSearch,
} from '@/components/common/Icons'
import { cn } from '@/utils/cn'

interface SidebarProps {
  open: boolean
  onClose: () => void
  collapsed: boolean
}

export function Sidebar({ open, onClose, collapsed }: SidebarProps) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { conversations, activeId, setActiveId, deleteConversation, search } =
    useConversations()
  const [chatSearch, setChatSearch] = useState('')
  const inWorkspace = pathname === '/app'

  const role = user?.orgRole ?? 'personal'
  const isAdmin = role === 'institution_admin' || role === 'business_admin' || role === 'super_admin'

  const items = [
    { to: '/app', label: 'AI Workspace', icon: IconChat, end: true },
    { to: '/app/documents', label: 'Documents', icon: IconDocument },
    { to: '/app/analytics', label: 'Data Analysis', icon: IconChart },
    ...(role !== 'student' ? [{ to: '/app/domains', label: 'Domain Knowledge', icon: IconDomain }] : []),
    { to: '/app/sync', label: 'Sync Centre', icon: IconSync },
    ...(isAdmin ? [{ to: '/app/organisation', label: 'Organisation', icon: IconBuilding }] : []),
    { to: '/app/settings', label: 'Settings', icon: IconSettings },
  ]

  return (
    <>
      {/* Mobile drawer overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 md:hidden ${open ? 'block' : 'hidden'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Main navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border-subtle bg-surface-2 transition-transform duration-200 md:static md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
          collapsed ? 'md:w-16' : 'md:w-64',
          'w-72 md:w-auto',
        )}
      >
        <div className={cn('flex h-14 items-center border-b border-border-subtle px-4', collapsed && 'md:justify-center md:px-2')}>
          <NavLink to="/app" onClick={onClose}>
            <Logo size="sm" withWordmark={!collapsed} />
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto grid h-8 w-8 place-items-center rounded-md text-fg-muted hover:bg-surface-3 md:hidden"
            aria-label="Close navigation"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <NavLink
            to="/app"
            end
            onClick={onClose}
            className={cn(
              'mb-2 flex items-center gap-3 rounded-lg bg-accent px-3 py-2.5 text-sm font-medium text-white transition-base hover:bg-accent-hover',
              collapsed && 'md:justify-center md:px-2',
            )}
          >
            <IconPlus className="h-4.5 w-4.5 shrink-0" />
            {!collapsed && <span>New Chat</span>}
          </NavLink>

          {inWorkspace && !collapsed && (
            <div className="mb-2 flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3">
              <IconSearch className="h-4 w-4 shrink-0 text-fg-subtle" />
              <input
                type="search"
                value={chatSearch}
                onChange={(e) => setChatSearch(e.target.value)}
                placeholder="Search conversations"
                aria-label="Search conversations"
                className="h-8 w-full bg-transparent text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
              />
            </div>
          )}

          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              title={item.label}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-base',
                  isActive
                    ? 'bg-surface-3 font-medium text-fg'
                    : 'text-fg-muted hover:bg-surface-3 hover:text-fg',
                  collapsed && 'md:justify-center md:px-2',
                )
              }
            >
              <item.icon className="h-4.5 w-4.5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}

          {inWorkspace && !collapsed && (
            <div className="mt-4 border-t border-border-subtle pt-3">
              <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-wide text-fg-subtle">
                Recent
              </p>
              <ul className="flex flex-col gap-0.5">
                {search(chatSearch)
                  .slice(0, 12)
                  .map((c) => (
                    <li key={c.id} className="group relative">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveId(c.id)
                          if (pathname !== '/app') navigate('/app')
                          else onClose()
                        }}
                        className={cn(
                          'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-base',
                          activeId === c.id
                            ? 'bg-surface-3 font-medium text-fg'
                            : 'text-fg-muted hover:bg-surface-3 hover:text-fg',
                        )}
                      >
                        <span className="truncate">{c.title}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteConversation(c.id)}
                        aria-label={`Delete conversation ${c.title}`}
                        className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded p-1 text-fg-subtle hover:text-danger group-hover:block"
                      >
                        <IconX className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                {conversations.length === 0 && (
                  <li className="px-3 py-2 text-xs text-fg-subtle">
                    No conversations yet. Start a new chat.
                  </li>
                )}
              </ul>
            </div>
          )}
        </nav>

        <div className="border-t border-border-subtle p-3">
          <div className={cn('flex items-center gap-3 rounded-lg p-2', collapsed && 'md:justify-center')}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
              {user?.avatarInitials ?? '?'}
            </span>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-fg">{user?.name ?? 'Guest'}</p>
                <p className="truncate text-xs text-fg-subtle">{user?.email ?? 'Local guest session'}</p>
              </div>
            )}
            {!collapsed && (
              <button
                type="button"
                onClick={() => {
                  signOut()
                  navigate('/')
                }}
                aria-label="Sign out"
                title="Sign out"
                className="grid h-8 w-8 place-items-center rounded-md text-fg-muted transition-base hover:bg-surface-3 hover:text-fg"
              >
                <IconLogout className="h-4.5 w-4.5" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
