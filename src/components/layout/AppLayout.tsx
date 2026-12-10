import { useState } from 'react'
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { BottomNav } from './BottomNav'
import { useAuth } from '@/contexts/AuthContext'
import { isAndroid } from '@/platform/capacitor'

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
    <div
      className="flex overflow-hidden bg-bg"
      style={{
        // h-dvh on web; on Android we use 100% of the available window height
        // and account for safe areas through CSS env() variables
        height: isAndroid ? '100%' : '100dvh',
        paddingTop: isAndroid ? 'env(safe-area-inset-top, 0px)' : undefined,
      }}
    >
      {/* Desktop/tablet: persistent sidebar */}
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

        {/* Page content */}
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>

        {/* Mobile bottom nav — hidden on md+ */}
        <BottomNav />
      </div>
    </div>
  )
}
