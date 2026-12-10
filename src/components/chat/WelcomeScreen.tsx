import {
  IconChat,
  IconDocument,
  IconTable,
  IconChart,
} from '@/components/common/Icons'

const SUGGESTIONS = [
  {
    icon: IconChat,
    title: 'Explain a complex topic',
    prompt: 'Explain ',
    hint: 'Break a difficult subject into clear, simple language.',
  },
  {
    icon: IconDocument,
    title: 'Analyse a document',
    prompt: 'I want to analyse a document',
    hint: 'Attach a PDF and ask grounded questions about it.',
  },
  {
    icon: IconTable,
    title: 'Explore a dataset',
    prompt: 'I want to explore a dataset',
    hint: 'Upload a CSV or Excel file and get a structured summary.',
  },
  {
    icon: IconChart,
    title: 'Create a visualisation',
    prompt: 'I want to create a visualisation',
    hint: 'Turn selected columns into a chart for your report.',
  },
]

export function WelcomeScreen({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-4 py-10">
      <h2 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
        Welcome to NEXUS AI
      </h2>
      <p className="mt-2 text-sm text-fg-muted sm:text-base">What would you like to explore today?</p>

      <div className="mt-10 grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.title}
            type="button"
            onClick={() => onPick(s.prompt)}
            className="group flex flex-col items-start gap-2 rounded-xl border border-border-subtle bg-surface p-5 text-left transition-base hover:border-accent/50 hover:bg-surface-2"
          >
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent-soft text-accent">
              <s.icon className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-fg">{s.title}</span>
            <span className="text-xs leading-relaxed text-fg-muted">{s.hint}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
