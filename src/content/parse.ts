export type FollowUp = { id: string; question: string; answer: string; link?: string }

export type Lesson = {
  id: string
  section: string
  group: string
  number: string
  english: string
  question: string
  short: string
  explanation: string
  example: string
  pitfall: string
  spoken: string
  followUps: FollowUp[]
}

export type LessonSummary = Pick<Lesson, 'id' | 'section' | 'group' | 'number' | 'english' | 'question'> & {
  followUps: Pick<FollowUp, 'id' | 'question'>[]
}

export type SearchText = Record<string, { lesson: string; followUps: string[] }>

export function parseSection(section: string, data: string): Lesson[] {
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
    const followUps = details.map((entry, index) => {
      const split = entry.indexOf('→')
      const [answer, link] = entry.slice(split + 1).split('⤷')
      if (split < 1 || !answer) throw new Error(`Incomplete follow-up ${id}`)
      return { id: String(index + 1), question: entry.slice(0, split), answer, link }
    })
    records.push({ id, section, group, number, english, question, short, example, spoken, pitfall, explanation, followUps })
  }
  return records
}
