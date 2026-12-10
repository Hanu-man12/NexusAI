import type { DatasetColumn, DatasetSummary } from '@/types/models'

/**
 * Minimal RFC-4180-ish CSV parser used for LOCAL dataset preview.
 * Only operates on files the user actually uploaded — no synthetic data.
 */

export interface ParsedCsv {
  headers: string[]
  rows: string[][]
}

export function parseCsv(text: string): ParsedCsv {
  const rows: string[][] = []
  let field = ''
  let row: string[] = []
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n') {
      row.push(field)
      field = ''
      if (row.some((c) => c !== '')) rows.push(row)
      row = []
    } else if (ch !== '\r') {
      field += ch
    }
  }
  row.push(field)
  if (row.some((c) => c !== '')) rows.push(row)

  const [headers = [], ...dataRows] = rows
  return { headers, rows: dataRows }
}

function detectType(values: string[]): DatasetColumn['type'] {
  const nonEmpty = values.filter((v) => v.trim() !== '')
  if (nonEmpty.length === 0) return 'text'
  const numberish = nonEmpty.filter((v) => v !== '' && !Number.isNaN(Number(v)))
  if (numberish.length === nonEmpty.length) return 'number'
  const dateish = nonEmpty.filter((v) => !Number.isNaN(Date.parse(v)) && /[/-]/.test(v))
  if (dateish.length === nonEmpty.length) return 'date'
  const booleans = nonEmpty.filter((v) => /^(true|false|yes|no|0|1)$/i.test(v.trim()))
  if (booleans.length === nonEmpty.length) return 'boolean'
  return 'text'
}

export function summarizeDataset(fileName: string, parsed: ParsedCsv): DatasetSummary {
  const columnInfo: DatasetColumn[] = parsed.headers.map((name, colIdx) => {
    const values = parsed.rows.map((r) => r[colIdx] ?? '')
    const missing = values.filter((v) => v.trim() === '').length
    const unique = new Set(values.filter((v) => v.trim() !== '')).size
    return { name: name.trim() || `Column ${colIdx + 1}`, type: detectType(values), missing, unique }
  })
  return { fileName, rows: parsed.rows.length, columns: parsed.headers.length, columnInfo }
}

/** Basic descriptive statistics computed from the actual uploaded data. */
export function numericStats(parsed: ParsedCsv, colIdx: number): {
  min: number
  max: number
  mean: number
  median: number
  count: number
} | null {
  const values = parsed.rows
    .map((r) => Number(r[colIdx]))
    .filter((n) => !Number.isNaN(n))
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const median =
    sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    mean: values.reduce((a, b) => a + b, 0) / values.length,
    median,
    count: values.length,
  }
}
