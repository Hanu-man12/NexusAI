import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { Card } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { EmptyState, ErrorState, Spinner } from '@/components/common/States'
import { documentService } from '@/api/services'
import { ApiNotConfiguredError } from '@/api/http'
import { formatBytes } from '@/utils/format'
import { IconDocument, IconSend } from '@/components/common/Icons'
import { cn } from '@/utils/cn'

type DocStatus = 'uploaded' | 'processing' | 'ready' | 'error'

interface LocalDoc {
  name: string
  size: number
  pages: number | null
  uploadedAt: string
  status: DocStatus
  objectUrl: string
}

export function Documents() {
  const { mode } = useAuth()
  const { notify } = useToast()
  const [docs, setDocs] = useState<LocalDoc[]>([])
  const [selected, setSelected] = useState<LocalDoc | null>(null)
  const [question, setQuestion] = useState('')
  const [answers, setAnswers] = useState<Array<{ q: string; a: string; error: boolean }>>([])
  const [asking, setAsking] = useState(false)

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((f) =>
      f.name.toLowerCase().endsWith('.pdf'),
    )
    if (files.length !== (e.target.files ?? []).length) {
      notify('Only PDF files are supported for document analysis.', 'warning')
    }
    e.target.value = ''

    for (const file of files) {
      const doc: LocalDoc = {
        name: file.name,
        size: file.size,
        pages: null,
        uploadedAt: new Date().toISOString(),
        status: 'uploaded',
        objectUrl: URL.createObjectURL(file),
      }
      setDocs((prev) => [doc, ...prev])
      setSelected(doc)

      // Attempt backend processing; without the backend the document stays
      // locally available for preview only.
      setDocs((prev) => prev.map((d) => (d.name === doc.name ? { ...d, status: 'processing' } : d)))
      try {
        const result = await documentService.uploadDocument(file)
        setDocs((prev) =>
          prev.map((d) =>
            d.name === doc.name ? { ...d, status: 'ready', pages: result.pages } : d,
          ),
        )
      } catch (err) {
        const reason = err instanceof ApiNotConfiguredError ? null : err instanceof Error ? err.message : 'Upload failed'
        if (reason) notify(reason, 'error')
        setDocs((prev) =>
          prev.map((d) => (d.name === doc.name ? { ...d, status: 'error' } : d)),
        )
      }
    }
  }

  const ask = async (e: FormEvent) => {
    e.preventDefault()
    if (!question.trim() || !selected || asking) return
    const q = question.trim()
    setQuestion('')
    setAsking(true)
    try {
      const { answer } = await documentService.askAboutDocument(selected.name, q)
      setAnswers((prev) => [...prev, { q, a: answer, error: false }])
    } catch (err) {
      const msg =
        err instanceof ApiNotConfiguredError
          ? 'Document Q&A requires the NEXUS AI backend, which is not connected. The PDF is previewed locally and stored on this device only.'
          : err instanceof Error
            ? err.message
            : 'The question could not be answered.'
      setAnswers((prev) => [...prev, { q, a: msg, error: true }])
    } finally {
      setAsking(false)
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-fg">Document Analysis</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Upload PDFs, preview them and ask grounded questions.
          </p>
        </div>
        <input type="file" accept=".pdf" multiple onChange={onFile} className="hidden" id="pdf-upload" />
        <Button onClick={() => document.getElementById('pdf-upload')?.click()}>
          Upload PDF
        </Button>
      </div>

      {docs.length === 0 ? (
        <Card>
          <EmptyState
            icon={<IconDocument className="h-6 w-6" />}
            title="No documents yet"
            description="Upload a PDF to begin. Files stay on this device until processed and synced through the backend."
          />
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Document list */}
          <div className="flex flex-col gap-3">
            {docs.map((d) => (
              <button
                key={d.name + d.uploadedAt}
                type="button"
                onClick={() => setSelected(d)}
                className={cn(
                  'rounded-xl border p-4 text-left transition-base',
                  selected?.name === d.name
                    ? 'border-accent bg-accent-soft'
                    : 'border-border-subtle bg-surface hover:bg-surface-2',
                )}
              >
                <p className="truncate text-sm font-medium text-fg">{d.name}</p>
                <p className="mt-1 text-xs text-fg-subtle">
                  {formatBytes(d.size)}
                  {d.pages ? ` · ${d.pages} pages` : ''}
                </p>
                <div className="mt-2">
                  {d.status === 'uploaded' && <Badge>Uploaded</Badge>}
                  {d.status === 'processing' && <Badge tone="info">Processing…</Badge>}
                  {d.status === 'ready' && <Badge tone="success">Ready</Badge>}
                  {d.status === 'error' && <Badge tone="danger">Backend unavailable</Badge>}
                </div>
              </button>
            ))}
          </div>

          {/* Detail / preview / Q&A */}
          <div className="flex flex-col gap-6">
            {selected && (
              <>
                <Card className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-fg">{selected.name}</h3>
                      <p className="mt-0.5 text-xs text-fg-subtle">
                        Uploaded {new Date(selected.uploadedAt).toLocaleString()} · {mode} mode
                      </p>
                    </div>
                    {selected.status === 'processing' && <Spinner label="Processing document…" />}
                  </div>
                </Card>

                <Card className="overflow-hidden">
                  <div className="border-b border-border-subtle px-5 py-3">
                    <p className="text-sm font-medium text-fg">Preview</p>
                  </div>
                  <iframe
                    src={selected.objectUrl}
                    title={`${selected.name} preview`}
                    className="h-[420px] w-full bg-surface-2"
                  />
                </Card>

                <Card className="p-5">
                  <h3 className="text-sm font-semibold text-fg">Ask about this document</h3>
                  <form onSubmit={ask} className="mt-3 flex flex-col gap-3 sm:flex-row">
                    <div className="flex-1">
                      <Input
                        label="Question"
                        name="question"
                        placeholder="e.g. Summarise the key findings"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button type="submit" disabled={asking || !question.trim()} className="w-full sm:w-auto">
                        <IconSend className="h-4 w-4" />
                        {asking ? 'Asking…' : 'Ask'}
                      </Button>
                    </div>
                  </form>
                </Card>

                {answers.length > 0 && (
                  <div className="flex flex-col gap-3">
                    {answers.map((item, i) => (
                      <Card key={i} className="p-5">
                        <p className="text-sm font-medium text-fg">{item.q}</p>
                        <p className={cn('mt-2 text-sm leading-relaxed', item.error ? 'text-fg-muted' : 'text-fg')}>
                          {item.a}
                        </p>
                      </Card>
                    ))}
                  </div>
                )}

                {selected.status === 'error' && (
                  <ErrorState
                    title="Processing unavailable"
                    message="Document processing runs on the NEXUS AI backend. It is not connected yet, so this PDF is previewed and stored locally only."
                  />
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
