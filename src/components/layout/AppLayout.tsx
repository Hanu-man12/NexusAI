import { useState } from 'react'
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useAuth } from '@/contexts/AuthContext'

export function AppLayout() {
  const { user, onboarded, canAccess } = useAuth()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  if (!user) {
    return <Navigate to="/signin" state={{ from: location.pathname }} replace />
  }
  if (!onboarded) {
    return <Navigate to="/onboarding" replace />
  }
  if (!canAccess(location.pathname)) {
    return <Navigate to="/app" replace />
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-bg">
      <Sidebar
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        collapsed={collapsed}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onMenuClick={() => setDrawerOpen(true)}
          onToggleSidebar={() => setCollapsed((c) => !c)}
          sidebarCollapsed={collapsed}
        />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
