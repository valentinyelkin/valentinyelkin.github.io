import type { LessonSummary } from './content/parse'

type Schedule = { due: string; interval: number }
export type Progress = { learned: string[]; review: string[]; schedule: Record<string, Schedule>; last?: string }

export function loadProgress(storage: () => Storage, byId: Map<string, LessonSummary>, key: string): Progress {
  try {
    const saved = JSON.parse(storage().getItem(key) ?? '{}') ?? {}
    const ids = (items: unknown) => Array.isArray(items) ? [...new Set(items.filter(value => byId.has(value)))] : []
    const review = ids(saved.review)
    const schedule: Progress['schedule'] = {}
    for (const id of review) {
      const entry = saved.schedule?.[id]
      if (typeof entry?.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.due) &&
          studyDay(new Date(entry.due + 'T12:00:00')) === entry.due && Number.isInteger(entry.interval) &&
          entry.interval >= 1 && entry.interval <= 30) schedule[id] = entry
    }
    return { learned: ids(saved.learned), review, schedule, last: byId.has(saved.last) ? saved.last : undefined }
  } catch {
    return { learned: [], review: [], schedule: {} }
  }
}

export function studyDay(date = new Date(), offset = 0) {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset)
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
}

export function scheduleReview(progress: Progress, id: string, recalled: boolean, date = new Date()): Progress {
  const previous = progress.schedule[id]?.interval
  const interval = recalled && previous ? Math.min(previous * 2 + 1, 30) : 1
  return {
    ...progress,
    schedule: { ...progress.schedule, [id]: { due: studyDay(date, interval), interval } },
  }
}

export function nextLesson(lessons: LessonSummary[], progress: Progress) {
  const index = lessons.findIndex(item => item.id === progress.last)
  const last = lessons[index]
  if (last && !progress.learned.includes(last.id)) return last
  const following = lessons.slice(index + 1).concat(lessons.slice(0, index + 1))
  return following.find(item => !progress.learned.includes(item.id)) ?? last ?? lessons[0]
}
