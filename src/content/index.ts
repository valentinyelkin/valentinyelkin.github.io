import { Braces, Code2, Boxes, GitBranch, Network, Workflow, PanelsTopLeft, Atom, Triangle, Server, Database, Layers, Cloud, ClipboardList, ShieldCheck } from 'lucide-react'

export const catalog = [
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

export type FollowUp = { id: string; question: string; answer: string; link?: string }
export type Lesson = {
  id: string
  section: string
  group: string
  number: string
  english: string
  question: string
  short: string
  explanation?: string
  example: string
  pitfall?: string
  spoken?: string
  followUps: FollowUp[]
}

const files = import.meta.glob<string>('./*.txt', { query: '?raw', import: 'default', eager: true })
const labels: Record<string, string> = { basics: 'Basics', deep: 'Deep', deeper: 'Deeper', continuation: 'Продовження' }

function parse(section: string, data = '') {
  let group = ''
  let index = 0
  const records: Lesson[] = []
  for (const row of data.split('\n').map(line => line.trim()).filter(Boolean)) {
    if (row.startsWith('## ')) {
      group = row.slice(3)
      index = 0
      continue
    }
    const [name, question, short, example, spoken, pitfall, explanation, ...details] =
      row.split('¦').map(field => field.trim().replaceAll('↵', '\n'))
    const numbered = name.match(/^([\d.]+) (.+)$/)
    const number = numbered?.[1] ?? String(++index)
    const english = numbered?.[2] ?? name
    const id = `${section}-${group}-${number}`
    if (!group || !english || !question || !short || !example) throw new Error(`Incomplete lesson ${id}`)
    const followUps = details.filter(Boolean).map((entry, index) => {
      const split = entry.indexOf('→')
      const [answer, link] = entry.slice(split + 1).split('⤷')
      if (split < 1 || !answer) throw new Error(`Incomplete follow-up ${id}`)
      return { id: String(index + 1), question: entry.slice(0, split), answer, link }
    })
    records.push({ id, section, group, number, english, question, short, example, spoken, pitfall, explanation, followUps })
  }
  return records
}

export const sections = catalog.map(([id, title, Icon, color]) => ({
  id, title, Icon, color, lessons: parse(id, files[`./${id}.txt`]),
}))

export const lessons = sections.flatMap(section => section.lessons)
export const byId = new Map(lessons.map(lesson => [lesson.id, lesson]))
export const groupLabel = (group: string) => labels[group] ?? group
