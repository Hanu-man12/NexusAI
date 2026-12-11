import { useTheme } from '@/contexts/ThemeContext'
import { IconMoon, IconSun } from './Icons'
import { cn } from '@/utils/cn'

/**
 * Theme toggle button.
 *
 * Icon shown = the action that will happen when clicked:
 *   Dark mode  → show Sun  → "switch to light mode"
 *   Light mode → show Moon → "switch to dark mode"
 *
 * This is the standard convention used by most apps.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'grid h-9 w-9 shrink-0 place-items-center rounded-lg',
        'border border-border-subtle bg-surface-2 text-fg-muted',
        'transition-base hover:bg-surface-3 hover:text-fg',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        className,
      )}
    >
      {isDark
        ? <IconSun  className="h-4 w-4" />
        : <IconMoon className="h-4 w-4" />}
    </button>
  )
}
