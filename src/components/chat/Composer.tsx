import { useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react'
import { Button } from '@/components/common/Button'
import { IconSend, IconAttach, IconX } from '@/components/common/Icons'
import { formatBytes } from '@/utils/format'
import { cn } from '@/utils/cn'

export interface PendingAttachment {
  name: string
  size: number
  kind: 'pdf' | 'data' | 'other'
}

const ACCEPTED = '.pdf,.csv,.xlsx,.xls'

export function Composer({
  value,
  onChange,
  onSend,
  onAttachment,
  attachments,
  onRemoveAttachment,
  mode,
  disabled,
}: {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  onAttachment: (file: File) => void
  attachments: PendingAttachment[]
  onRemoveAttachment: (name: string) => void
  mode: 'online' | 'offline'
  disabled?: boolean
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!disabled) onSend()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!disabled) onSend()
    }
  }

  const pickFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    files.forEach(onAttachment)
    e.target.value = ''
  }

  const dropFiles = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    Array.from(e.dataTransfer.files).forEach(onAttachment)
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        'rounded-2xl border bg-surface p-3 shadow-sm transition-base',
        dragOver ? 'border-accent' : 'border-border-subtle',
      )}
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={dropFiles}
    >
      {attachments.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {attachments.map((a) => (
            <li
              key={a.name}
              className="flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-2 px-3 py-1.5 text-xs text-fg"
            >
              <span className="font-medium">{a.name}</span>
              <span className="text-fg-subtle">{formatBytes(a.size)}</span>
              <button
                type="button"
                onClick={() => onRemoveAttachment(a.name)}
                aria-label={`Remove ${a.name}`}
                className="grid h-5 w-5 place-items-center rounded text-fg-subtle hover:bg-surface-3 hover:text-fg"
              >
                <IconX className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-end gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          aria-label="Attach PDF or data file"
          title="Attach PDF, CSV or Excel"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-fg-muted transition-base hover:bg-surface-2 hover:text-fg"
        >
          <IconAttach className="h-5 w-5" />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPTED}
          multiple
          onChange={pickFiles}
          className="hidden"
        />

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={`Message NEXUS AI (${mode === 'online' ? 'online' : 'offline'} mode)…`}
          aria-label="Message NEXUS AI"
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2 text-sm text-fg placeholder:text-fg-subtle focus:outline-none"
        />

        <Button type="submit" disabled={disabled || (!value.trim() && attachments.length === 0)} aria-label="Send message" className="h-10 w-10 !px-0">
          <IconSend className="h-4.5 w-4.5" />
        </Button>
      </div>
    </form>
  )
}
