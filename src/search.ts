import type { LessonSummary, SearchText } from './content/parse'

type SearchSection = { id: string; title: string }
type RankedLesson = { item: LessonSummary; rank: number }
type RankedFollow = { item: LessonSummary; detail: LessonSummary['followUps'][number]; rank: number }

const normalize = (text: string) => text.normalize('NFKC').toLocaleLowerCase('uk').replace(/[’ʼ‘]/g, "'").trim().replace(/\s+/g, ' ')
const operators = /^[=<>!&|+*-]+$/

function containsWord(text: string, word: string) {
  return operators.test(word) ? Boolean(text.match(/[=<>!&|+*-]+/g)?.some(operator => operator === word)) : text.includes(word)
}

function fieldRank(text: string, query: string, words: string[]) {
  const normalized = normalize(text)
  if (normalized === query) return 0
  if (words.every(word => containsWord(normalized, word))) {
    if (normalized.startsWith(query)) return 1
    return normalized.includes(query) ? 2 : 3
  }
  if (words.length === 1 && /^[\p{L}\p{N}]{5,}$/u.test(query) && normalized.includes(' ') &&
      normalized.replaceAll(' ', '').includes(query)) return 4
  return Infinity
}

export function searchCatalog(lessons: LessonSummary[], sections: SearchSection[], input: string, text?: SearchText) {
  const query = normalize(input)
  const words = query.split(' ')
  const sectionMatches = sections.map(section => ({ section, rank: fieldRank(section.title, query, words) }))
    .filter(({ rank }) => rank <= 3)
    .sort((a, b) => a.rank - b.rank)
  const exactSections = new Set(sectionMatches.filter(({ rank }) => rank === 0).map(({ section }) => section.id))
  const questions: RankedLesson[] = []
  const followUps: RankedFollow[] = []
  for (const item of lessons) {
    const full = text?.[item.id]
    const rank = Math.min(
      fieldRank(item.english, query, words),
      fieldRank(item.question, query, words),
      exactSections.has(item.section) ? 10 : Infinity,
      full ? fieldRank(full.lesson, query, words) + 20 : Infinity,
    )
    if (rank < Infinity) questions.push({ item, rank })
    item.followUps.forEach((detail, index) => {
      const body = full?.followUps[index]
      const rank = Math.min(fieldRank(detail.question, query, words), body ? fieldRank(body, query, words) + 20 : Infinity)
      if (rank < Infinity) followUps.push({ item, detail, rank })
    })
  }
  return {
    sections: sectionMatches.map(({ section }) => section),
    questions: questions.sort((a, b) => a.rank - b.rank),
    followUps: followUps.sort((a, b) => a.rank - b.rank),
  }
}

function oneEditApart(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false
  let first = 0
  while (first < a.length && a[first] === b[first]) first++
  if (a.length === b.length) {
    return a.slice(first + 1) === b.slice(first + 1) ||
      (a[first] === b[first + 1] && a[first + 1] === b[first] && a.slice(first + 2) === b.slice(first + 2))
  }
  return a.length > b.length ? a.slice(first + 1) === b.slice(first) : a.slice(first) === b.slice(first + 1)
}

export function suggestSearch(lessons: LessonSummary[], input: string) {
  const query = normalize(input)
  if (!/^\p{L}{4,24}$/u.test(query)) return []
  const candidates = new Set(lessons.flatMap(lesson =>
    normalize(`${lesson.english} ${lesson.question}`).match(/\p{L}{4,25}/gu) ?? [],
  ))
  return [...candidates].filter(candidate => candidate !== query && oneEditApart(candidate, query)).slice(0, 3)
}
