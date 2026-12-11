import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { Landing } from '@/pages/landing/Landing'
import { GetApp } from '@/pages/get-app/GetApp'
import { SignIn } from '@/pages/auth/SignIn'
import { SignUp } from '@/pages/auth/SignUp'
import { Onboarding } from '@/pages/onboarding/Onboarding'
import { Workspace } from '@/pages/workspace/Workspace'
import { Documents } from '@/pages/documents/Documents'
import { Analytics } from '@/pages/analytics/Analytics'
import { Domains } from '@/pages/domains/Domains'
import { Sync } from '@/pages/sync/Sync'
import { Settings } from '@/pages/settings/Settings'
import { Organisation } from '@/pages/organisation/Organisation'
import { useAuth } from '@/contexts/AuthContext'
import { isBrowserPlatform } from '@/platform/capacitor'

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (user) return <Navigate to={sessionOnboarded() ? '/app' : '/onboarding'} replace />
  return <>{children}</>
}

function sessionOnboarded(): boolean {
  try {
    const raw = localStorage.getItem('nexusai:onboarding.complete')
    return raw ? (JSON.parse(raw) as boolean) : false
  } catch {
    return false
  }
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      {/*
       * /get-app is a browser-only route.
       * On native platforms (Android, iOS, future desktop apps) this path
       * redirects to home — the GetApp component also returns null defensively,
       * but the redirect here prevents any flash of content.
       */}
      <Route
        path="/get-app"
        element={isBrowserPlatform ? <GetApp /> : <Navigate to="/" replace />}
      />

      <Route
        path="/signin"
        element={
          <PublicOnly>
            <SignIn />
          </PublicOnly>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicOnly>
            <SignUp />
          </PublicOnly>
        }
      />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route element={<AppLayout />}>
        <Route path="/app" element={<Workspace />} />
        <Route path="/app/documents" element={<Documents />} />
        <Route path="/app/analytics" element={<Analytics />} />
        <Route path="/app/domains" element={<Domains />} />
        <Route path="/app/sync" element={<Sync />} />
        <Route path="/app/settings" element={<Settings />} />
        <Route path="/app/organisation" element={<Organisation />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
