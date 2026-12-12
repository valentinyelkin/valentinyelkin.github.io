import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowDownRight, ChevronRight } from 'lucide-react'
import { lessons, sections, type LessonSummary } from '../content'
import type { SearchText } from '../content/parse'
import { searchCatalog, suggestSearch } from '../search'

type Link = (href: string, children: ReactNode, className?: string) => ReactNode

let fullText: SearchText | undefined

export function SearchResults({ query, choose, row, link }: {
  query: string
  choose: (query: string) => void
  row: (item: LessonSummary) => ReactNode
  link: Link
}) {
  const [text, setText] = useState(fullText)
  const [loading, setLoading] = useState(!fullText)

  useEffect(() => {
    if (fullText) return
    let active = true
    import('virtual:lesson-search').then(module => {
      fullText = module.default
      if (active) setText(fullText)
    }).catch(() => {
      // The catalog still searches titles and follow-up questions offline.
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const results = useMemo(() => searchCatalog(lessons, sections, query, text), [query, text])
  const count = results.sections.length + results.questions.length + results.followUps.length
  const suggestions = count ? [] : suggestSearch(lessons, query)
  return <section>
    <h2>Результати пошуку <small aria-live="polite">{count}</small></h2>
    {results.sections.length > 0 && <div className="search-group">
      <h3>Розділи</h3>
      <div className="question-list">{results.sections.map(section => <div key={section.id}>
        {link(`#/section/${section.id}`, <><span className="row-label"><strong lang="en">{section.title}</strong></span><ChevronRight size={17} aria-hidden="true" /></>, 'question-row')}
      </div>)}</div>
    </div>}
    {results.questions.length > 0 && <div className="search-group">
      <h3>Питання</h3>
      <div className="question-list">{results.questions.map(({ item }) => <div key={item.id}>{row(item)}</div>)}</div>
    </div>}
    {results.followUps.length > 0 && <div className="search-group">
      <h3>Уточнення</h3>
      <div className="question-list">{results.followUps.map(({ item, detail }) => <div key={`${item.id}/${detail.id}`}>
        {link(`#/lesson/${item.id}/${detail.id}`, <>
          <span className="number"><ArrowDownRight size={17} aria-hidden="true" /></span>
          <span className="row-label"><strong>{detail.question}</strong><small>Уточнення · {item.english}</small></span>
          <ChevronRight size={17} aria-hidden="true" />
        </>, 'question-row')}
      </div>)}</div>
    </div>}
    {loading && !count && <p className="empty" role="status">Шукаємо в текстах уроків…</p>}
    {!loading && !count && <p className="empty" role="status">Збігів немає. Спробуйте інший термін.</p>}
    {suggestions.length > 0 && <div className="actions">
      {suggestions.map(word => <button key={word} className="button secondary" onClick={() => choose(word)}>Шукати «{word}»</button>)}
    </div>}
  </section>
}
