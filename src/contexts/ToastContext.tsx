import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { uid } from '@/utils/id'

interface Toast {
  id: string
  message: string
  kind: 'info' | 'success' | 'warning' | 'error'
}

interface ToastContextValue {
  notify: (message: string, kind?: Toast['kind']) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const notify = useCallback((message: string, kind: Toast['kind'] = 'info') => {
    const id = uid('toast')
    setToasts((prev) => [...prev, { id, message, kind }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4200)
  }, [])

  const value = useMemo(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`rounded-lg border px-4 py-3 text-sm shadow-lg transition-base ${
              t.kind === 'error'
                ? 'border-danger/40 bg-surface text-danger'
                : t.kind === 'warning'
                  ? 'border-warning/40 bg-surface text-fg'
                  : t.kind === 'success'
                    ? 'border-success/40 bg-surface text-fg'
                    : 'border-border-subtle bg-surface text-fg'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
