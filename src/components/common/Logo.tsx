import { cn } from '@/utils/cn'

export function Logo({ size = 'md', withWordmark = true }: { size?: 'sm' | 'md' | 'lg'; withWordmark?: boolean }) {
  const box = size === 'lg' ? 'h-10 w-10' : size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'
  const text = size === 'lg' ? 'text-2xl' : 'text-lg'
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={cn(
          box,
          'grid place-items-center rounded-xl bg-accent text-white font-bold',
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className={size === 'lg' ? 'h-6 w-6' : 'h-4.5 w-4.5'} fill="currentColor">
          <path d="M4 20V4h2.8l8.4 10.9V4H18v16h-2.8L6.8 9.1V20H4z" />
        </svg>
      </span>
      {withWordmark && (
        <span className={cn(text, 'font-semibold tracking-tight text-fg')}>
          NEXUS<span className="text-accent"> AI</span>
        </span>
      )}
    </span>
  )
}
