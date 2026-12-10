import type { ReactNode } from 'react'

export function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="my-5 flex items-center gap-3" role="separator">
      <span className="h-px flex-1 bg-border-subtle" />
      <span className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{children}</span>
      <span className="h-px flex-1 bg-border-subtle" />
    </div>
  )
}
