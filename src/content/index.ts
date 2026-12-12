import { Braces, Code2, Boxes, GitBranch, Network, Workflow, PanelsTopLeft, Atom, Triangle, Server, Database, Layers, Cloud, ClipboardList, ShieldCheck } from 'lucide-react'

import catalogLessons from 'virtual:lesson-catalog'
import { parseSection, type Lesson } from './parse'

const catalog = [
  ['js', 'JavaScript', Braces, 'yellow'],
  ['ts', 'TypeScript', Code2, 'blue'],
  ['oop', 'OOP, SOLID and Design Patterns', Boxes, 'purple'],
  ['git', 'Git and Strategies', GitBranch, 'orange'],
  ['api', 'API (REST, gRPC, GraphQL) and WebSocket', Network, 'green'],
  ['alg', 'Data Structures and Algorithms', Workflow, 'pink'],
  ['front', 'FrontEnd', PanelsTopLeft, 'blue'],
  ['react', 'FrontEnd - React', Atom, 'purple'],
  ['angular', 'FrontEnd - Angular', Triangle, 'orange'],
  ['node', 'BackEnd - Node.js', Server, 'green'],
  ['sql', 'SQL', Database, 'pink'],
  ['nosql', 'NoSQL', Layers, 'yellow'],
  ['devops', 'DevOps', Cloud, 'blue'],
  ['pm', 'Project Management', ClipboardList, 'purple'],
  ['security', 'Software Security', ShieldCheck, 'green'],
] as const

const contentUrls = import.meta.glob<string>('./*.txt', {
  query: '?url&no-inline',
  import: 'default',
  eager: true,
})
const labels: Record<string, string> = { basics: 'Basics', deep: 'Deep', deeper: 'Deeper', continuation: 'Продовження' }

export const sections = catalog.map(([id, title, Icon, color]) => ({
  id, title, Icon, color, url: contentUrls[`./${id}.txt`],
  lessons: catalogLessons.filter(lesson => lesson.section === id),
}))

export const lessons = sections.flatMap(section => section.lessons)
export type { Lesson, LessonSummary } from './parse'
export const byId = new Map(lessons.map(lesson => [lesson.id, lesson]))
export const groupLabel = (group: string) => labels[group] ?? group

export const loadedLessons = new Map<string, Lesson>()
const loaded = new Map<string, Promise<void>>()

export function loadSection(section: typeof sections[number]) {
  const existing = loaded.get(section.id)
  if (existing) return existing

  const request = fetch(section.url).then(async response => {
    if (!response.ok) throw new Error('Unable to load section')
    for (const lesson of parseSection(section.id, await response.text())) loadedLessons.set(lesson.id, lesson)
  }).catch(error => {
    loaded.delete(section.id)
    throw error
  })
  loaded.set(section.id, request)
  return request
}
