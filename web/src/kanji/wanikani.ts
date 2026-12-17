import { AppError } from '../i18n/errors'
import { storeWanikaniSyncedAt } from '../settings/localSettings'
import type { WanikaniProgress } from './progressStore'
import type { KanjiProgressTracker, WanikaniSyncSummary } from './useKanjiProgress'

const API_URL = 'https://api.wanikani.com/v2'
const API_REVISION = '20170710'

interface Collection<T> {
  data: T[]
  pages: { next_url: string | null }
}

interface KanjiSubject {
  id: number
  data: {
    characters: string
    level: number
    meanings: { meaning: string; primary: boolean }[]
  }
}

interface Assignment {
  data: {
    subject_id: number
    srs_stage: number
    available_at: string | null
  }
}

async function fetchPage<T>(url: string, token: string): Promise<Collection<T>> {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, 'Wanikani-Revision': API_REVISION },
  })
  if (response.status === 401) throw new AppError('wanikani-invalid-token')
  if (response.status === 429) throw new AppError('wanikani-rate-limited')
  if (!response.ok) throw new AppError('wanikani-unexpected-status', String(response.status))
  return response.json()
}

async function fetchAll<T>(firstUrl: string, token: string): Promise<T[]> {
  const items: T[] = []
  let url: string | null = firstUrl
  while (url) {
    const page: Collection<T> = await fetchPage<T>(url, token)
    items.push(...page.data)
    url = page.pages.next_url
  }
  return items
}

function primaryMeaning(subject: KanjiSubject): string {
  const { meanings } = subject.data
  return (meanings.find((meaning) => meaning.primary) ?? meanings[0])?.meaning ?? ''
}

export async function fetchWanikaniProgress(token: string): Promise<Map<string, WanikaniProgress>> {
  const [subjects, assignments] = await Promise.all([
    fetchAll<KanjiSubject>(`${API_URL}/subjects?types=kanji`, token),
    fetchAll<Assignment>(`${API_URL}/assignments?subject_types=kanji&started=true`, token),
  ])
  const subjectsById = new Map(subjects.map((subject) => [subject.id, subject]))
  const syncedAt = Date.now()
  const progress = new Map<string, WanikaniProgress>()
  for (const { data } of assignments) {
    const subject = subjectsById.get(data.subject_id)
    if (!subject) continue
    progress.set(subject.data.characters, {
      srsStage: data.srs_stage,
      level: subject.data.level,
      meaning: primaryMeaning(subject),
      availableAt: data.available_at ? Date.parse(data.available_at) : null,
      syncedAt,
    })
  }
  return progress
}

export async function syncWanikaniProgress(
  token: string,
  tracker: KanjiProgressTracker,
): Promise<WanikaniSyncSummary> {
  const progress = await fetchWanikaniProgress(token)
  const summary = await tracker.applyWanikani(progress)
  storeWanikaniSyncedAt(Date.now())
  return summary
}
