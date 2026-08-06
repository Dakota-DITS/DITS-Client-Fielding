import type { Prospect } from '../types'

const SAVED_KEY = 'dits-fielding-saved'

export function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as string[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function persistSavedIds(ids: string[]): void {
  localStorage.setItem(SAVED_KEY, JSON.stringify(ids))
}

export function exportProspectsCsv(prospects: Prospect[]): string {
  const headers = [
    'Name',
    'Industry',
    'Description',
    'Score',
    'Distance (mi)',
    'Phone',
    'Website',
    'Email',
    'Address',
    'City',
    'Signals',
    'Why Fit',
    'OSM ID',
  ]

  const rows = prospects.map((p) =>
    [
      p.name,
      p.industry,
      p.description,
      p.score,
      p.distanceMiles.toFixed(2),
      p.phone ?? '',
      p.website ?? '',
      p.email ?? '',
      p.address ?? '',
      p.city ?? '',
      p.signals.join('; '),
      p.whyFit.join('; '),
      p.id,
    ]
      .map(csvEscape)
      .join(','),
  )

  return [headers.join(','), ...rows].join('\n')
}

function csvEscape(value: string | number): string {
  const str = String(value)
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function downloadCsv(filename: string, contents: string): void {
  const blob = new Blob([contents], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
