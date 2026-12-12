import { createRoot } from 'react-dom/client'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowRight, BookOpen, Bookmark, Check, ChevronDown, ChevronRight, Code2, Eye, Search, X } from 'lucide-react'
import { domAnimation, LazyMotion } from 'motion/react'
import '@fontsource-variable/manrope'
import '@fontsource-variable/unbounded'
import { byId, groupLabel, lessons, loadedLessons, loadSection, sections, type Lesson, type LessonSummary } from './content'
import { referenceTables } from './content/tables'
import { BlurFade } from './components/magicui/blur-fade'
import { MagicCard } from './components/magicui/magic-card'
import { NumberTicker } from './components/magicui/number-ticker'
import { SearchResults } from './components/search-results'
import { StudyResources } from './components/study-resources'
import { CodeExample, OfflineSection } from './components/lesson-tools'
import { loadProgress, nextLesson, scheduleReview, studyDay, type Progress } from './progress'
import './style.css'

type Navigate = (href: string, children: ReactNode, className?: string) => ReactNode
const storageKey = 'practice-portal-progress-v1'
const home = '#/'
const review = '#/review'
const resources = '#/resources'
const sectionHref = (id: string) => `#/section/${id}`
const lessonHref = (id: string, follow?: string) => `#/lesson/${id}${follow ? '/' + follow : ''}`

function Reveal({ title, children, id, open }: { title: string; children: ReactNode; id?: string; open?: boolean }) {
  return <details id={id} open={open}><summary>{title}<ChevronDown size={18} aria-hidden="true" /></summary><div className="detail">{children}</div></details>
}

function App() {
  const [route, setRoute] = useState(() => location.hash || home)
  const [query, setQuery] = useState('')
  const [progress, updateProgress] = useState(() => loadProgress(() => localStorage, byId, storageKey))
  const learnedCount = progress.learned.length
  const lastShownCount = useRef(learnedCount)
  const [positions] = useState(() => new Map<string, number>())
  const [screen, id, follow] = route.slice(2).split('/')
  const lesson = screen === 'lesson' ? byId.get(id) : undefined
  const section = sections.find(item => item.id === (lesson?.section ?? id))
  const day = studyDay()
  const saved = lessons.filter(item => progress.review.includes(item.id))
  const due = saved.filter(item => (progress.schedule[item.id]?.due ?? '') <= day)
  const later = saved.filter(item => (progress.schedule[item.id]?.due ?? '') > day)
    .sort((a, b) => progress.schedule[a.id].due.localeCompare(progress.schedule[b.id].due))
  const resume = nextLesson(lessons, progress)
  const searching = Boolean(query.trim())

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const update = () => setRoute(location.hash || home)
    addEventListener('hashchange', update)
    addEventListener('popstate', update)
    return () => {
      removeEventListener('hashchange', update)
      removeEventListener('popstate', update)
    }
  }, [])

  useLayoutEffect(() => {
    const summary = follow && document.querySelector<HTMLElement>(`#follow-${CSS.escape(follow)} summary`)
    if (summary) {
      summary.focus({ preventScroll: true })
      summary.scrollIntoView({ block: 'center' })
    } else {
      document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
      scrollTo(0, lesson ? 0 : positions.get(route) ?? 0)
    }
  }, [route, follow, lesson, positions])

  useEffect(() => {
    if (lesson) updateProgress(previous => previous.last === lesson.id ? previous : { ...previous, last: lesson.id })
  }, [lesson])

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)) } catch { /* Storage may be unavailable. */ }
  }, [progress])

  useLayoutEffect(() => {
    if (route === home) lastShownCount.current = learnedCount
  }, [route, learnedCount])

  function onNavigate(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    if (href === route) return
    positions.set(route, scrollY)
    const returnTo = href.startsWith('#/lesson/') ? (lesson ? history.state?.returnTo : route) : undefined
    history.pushState({ returnTo }, '', href)
    setRoute(href)
  }

  const link: Navigate = (href, children, className) =>
    <a href={href} className={className} onClick={event => onNavigate(event, href)}>{children}</a>

  function toggle(key: 'learned' | 'review', item: LessonSummary) {
    updateProgress(previous => {
      if (!previous[key].includes(item.id)) return { ...previous, [key]: [...previous[key], item.id] }
      const remaining = previous[key].filter(id => id !== item.id)
      if (key === 'learned') return { ...previous, learned: remaining }
      const { [item.id]: omitted, ...schedule } = previous.schedule
      return { ...previous, review: remaining, schedule }
    })
  }

  function row(item: LessonSummary, date?: string) {
    return link(lessonHref(item.id), <>
      <span className={progress.learned.includes(item.id) ? 'number done' : 'number'}>
        {progress.learned.includes(item.id) ? <Check size={17} aria-label="Вивчено" /> : item.number}
      </span>
      <span className="row-label"><strong>{item.question}</strong><small lang="en">{item.english}</small>{date && <small>{formatReviewDay(date)}</small>}</span>
      {progress.review.includes(item.id) && <Bookmark size={16} aria-label="Позначено для повторення" />}
      <ChevronRight size={17} aria-hidden="true" />
    </>, 'question-row')
  }

  return <>
    <header><div className="top-inner">
      {link(home, <><span className="brand-icon"><Code2 size={22} /></span>Практикум</>, 'brand')}
      <nav aria-label="Основна навігація">
        {link(home, <><BookOpen size={17} /> Розділи</>, `nav-link sections-nav ${route === home ? 'selected' : ''}`)}
        {link(review, <><Bookmark size={17} /> Повторення {due.length > 0 && <b>{due.length}</b>}</>, `nav-link ${route === review ? 'selected' : ''}`)}
      </nav>
    </div></header>
    <main className={route === home ? 'layout' : 'layout inner'}>
      <BlurFade key={route} offset={follow ? 0 : 4} blur={route === home ? 1 : 0}>
      {route === home ? <>
        <section className="hero shine-border">
          <div>
            <h1 tabIndex={-1}>Підготовка до<br />співбесіди<span>.</span></h1>
            {resume && link(lessonHref(resume.id), <>
              <span className="button primary">Продовжити навчання <ArrowRight size={18} aria-hidden="true" /></span>
              <span className="resume-lesson"><BookOpen size={16} aria-hidden="true" />{resume.question}</span>
            </>, 'hero-resume')}
          </div>
          <div className="hero-progress shine-border">
            <ArrowDownRight size={22} aria-hidden="true" />
            <span>Ваш прогрес</span>
            <strong><NumberTicker value={learnedCount} startValue={lastShownCount.current} /><small> / {lessons.length}</small></strong>
            <progress aria-label="Вивчені питання" value={learnedCount} max={lessons.length || 1} />
            <small>вивчено питань</small>
          </div>
        </section>
        <form className="search shine-border" role="search" onSubmit={event => event.preventDefault()}>
          <Search size={21} aria-hidden="true" />
          <input type="search" aria-label="Пошук питань і уточнень" placeholder="Пошук питань і термінів" value={query} onChange={event => setQuery(event.target.value)} />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Очистити пошук"><X size={20} /></button>}
        </form>
        <BlurFade key={searching ? 'results' : 'catalog'} offset={3} blur={0}>
        {searching ? <SearchResults query={query} choose={setQuery} row={row} link={link} /> : <section>
          <div className="catalog-heading">
            <h2>Розділи <small>{sections.length}</small></h2>
            {link(resources, <>Ще питання <ArrowRight size={16} aria-hidden="true" /></>, 'back')}
          </div>
          <div className="section-grid">{sections.map(item => {
            const href = sectionHref(item.id)
            return <MagicCard key={item.id} href={href} onClick={event => onNavigate(event, href)} className="tile">
              <span className={`tile-icon ${item.color}`}><item.Icon size={23} /></span>
              <ChevronRight className="tile-arrow" size={19} />
              <strong lang="en">{item.title}</strong>
              <small>{item.lessons.filter(lesson => progress.learned.includes(lesson.id)).length} з {item.lessons.length} вивчено</small>
            </MagicCard>
          })}</div>
        </section>}
        </BlurFade>
      </> : lesson && section ? <LessonLoader key={route} summary={lesson} section={section} follow={follow} link={link}
        returnTo={history.state?.returnTo ?? sectionHref(section.id)} progress={progress} toggle={key => toggle(key, lesson)}
        rate={recalled => updateProgress(previous => scheduleReview(previous, lesson.id, recalled))} />
      : route === resources ? <>
        {link(home, <><ArrowLeft size={18} /> До розділів</>, 'back')}
        <StudyResources />
      </> : route === review ? <>
        {link(home, <><ArrowLeft size={18} /> До розділів</>, 'back')}
        <h1 tabIndex={-1}>Повторення</h1>
        {saved.length ? <>
          <section className="group">
            <h2>На сьогодні <small>{due.length}</small></h2>
            {due.length
              ? <div className="question-list">{due.map(item => <div key={item.id}>{row(item)}</div>)}</div>
              : <p className="empty">Сьогодні всі заплановані питання повторено.</p>}
          </section>
          {later.length > 0 && <section className="group">
            <h2>Заплановано <small>{later.length}</small></h2>
            <div className="question-list">{later.map(item => <div key={item.id}>{row(item, progress.schedule[item.id].due)}</div>)}</div>
          </section>}
        </> : <p className="empty">Позначте питання дією «Повторити пізніше», щоб знайти його тут.</p>}
      </> : section && screen === 'section' ? <>
        {link(home, <><ArrowLeft size={18} /> До розділів</>, 'back')}
        <div className="section-heading"><span className={`tile-icon ${section.color}`}><section.Icon size={23} /></span><h1 tabIndex={-1} lang="en">{section.title}</h1></div>
        <OfflineSection key={section.id} url={section.url} />
        {[...new Set(section.lessons.map(item => item.group))].map(group => <section className="group" key={group}>
          <h2>{groupLabel(group)}</h2>
          <div className="question-list">{section.lessons.filter(item => item.group === group).map(item => <div key={item.id}>{row(item)}</div>)}</div>
        </section>)}
      </> : <>{link(home, <><ArrowLeft size={18} /> До розділів</>, 'back')}<h1 tabIndex={-1}>Сторінку не знайдено</h1></>}
      </BlurFade>
    </main>
  </>
}

function formatReviewDay(day: string) {
  return new Intl.DateTimeFormat('uk', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(day + 'T12:00:00'))
}

type LessonNavigation = {
  section: (typeof sections)[number]
  follow?: string
  returnTo: string
  progress: Progress
  toggle: (key: 'learned' | 'review') => void
  rate: (recalled: boolean) => void
  link: Navigate
}

function LessonLoader({ summary, ...navigation }: LessonNavigation & { summary: LessonSummary }) {
  const [lesson, setLesson] = useState(() => loadedLessons.get(summary.id))
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  const { section, returnTo, link } = navigation

  useEffect(() => {
    if (lesson) return
    let active = true
    loadSection(section).then(() => {
      if (!active) return
      const result = loadedLessons.get(summary.id)
      if (result) setLesson(result)
      else setFailed(true)
    }).catch(() => {
      if (active) setFailed(true)
    })
    return () => { active = false }
  }, [attempt, lesson, section, summary.id])

  if (lesson) return <LessonCard {...navigation} lesson={lesson} />
  return <>
    {link(returnTo, <><ArrowLeft size={18} /> До списку</>, 'back')}
    <h1 tabIndex={-1}>{summary.question}</h1>
    {failed ? <>
      <p className="empty" role="status">Урок не завантажився. Підключіться до інтернету або відкрийте розділ, збережений офлайн.</p>
      <button className="button secondary" onClick={() => { setFailed(false); retry(current => current + 1) }}>Спробувати ще раз</button>
    </> : <p className="empty" role="status">Завантажуємо урок…</p>}
  </>
}

function LessonCard({ lesson, section, follow, returnTo, progress, toggle, rate, link }: LessonNavigation & { lesson: Lesson }) {
  const [revealed, show] = useState(lesson.followUps.some(item => item.id === follow))
  const position = section.lessons.findIndex(item => item.id === lesson.id)
  const previous = section.lessons[position - 1]
  const next = section.lessons[position + 1]
  const table = referenceTables[lesson.id]
  const reviewDate = progress.schedule[lesson.id]?.due
  const inReview = returnTo === review && progress.review.includes(lesson.id)

  useLayoutEffect(() => {
    if (!follow) return
    const summary = document.querySelector<HTMLElement>(`#follow-${CSS.escape(follow)} summary`)
    if (!summary) return
    summary.focus({ preventScroll: true })
    summary.scrollIntoView({ block: 'center' })
  }, [follow])

  return <>
    {link(returnTo, <><ArrowLeft size={18} /> До списку</>, 'back')}
    <article className="lesson shine-border">
      <p className="meta">{section.title} · {groupLabel(lesson.group)} · {lesson.number}</p>
      <h1 tabIndex={-1}>{lesson.question}</h1>
      <p className="english-title" lang="en">{lesson.english}</p>
      <button className="button primary" aria-expanded={revealed} aria-controls="answer" onClick={() => show(value => !value)}>
        <Eye size={18} /> {revealed ? 'Приховати відповідь' : 'Показати відповідь'}
      </button>
      <div id="answer" className="answer-panel" data-open={revealed} inert={!revealed}>
        <div className="answer-clip">
        <div className="short"><h2>Коротка відповідь</h2><p>{lesson.short}</p></div>
        {lesson.explanation && <Reveal title="Як це працює"><p>{lesson.explanation}</p></Reveal>}
        <Reveal title="Приклад">
          {lesson.example.includes('\n') ? <CodeExample text={lesson.example} /> : <p>{lesson.example}</p>}
          {table && <div className="table-scroll" role="region" aria-label={table.caption} tabIndex={0}>
            <table><caption>{table.caption}</caption><thead><tr>{table.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
              <tbody>{table.rows.map(row => <tr key={row[0]}>{row.map((cell, i) => i ? <td key={i}>{cell}</td> : <th key={i} scope="row">{cell}</th>)}</tr>)}</tbody>
            </table>
          </div>}
        </Reveal>
        {lesson.pitfall && <Reveal title="Типова помилка"><p>{lesson.pitfall}</p></Reveal>}
        {lesson.spoken && <Reveal title="Як відповісти англійською"><p lang="en">{lesson.spoken}</p></Reveal>}
        {lesson.followUps.length > 0 && <h2 className="follow-title">Уточнення на співбесіді</h2>}
        {lesson.followUps.map(item => <Reveal key={item.id} title={item.question} id={`follow-${item.id}`} open={follow === item.id}>
          <p>{item.answer}</p>{item.link && link(lessonHref(item.link), <>Розібрати докладніше <ArrowRight size={17} /></>, 'back')}
        </Reveal>)}
        </div>
      </div>
      <div className="actions">
        <button className="button secondary" aria-pressed={progress.learned.includes(lesson.id)} onClick={() => toggle('learned')}><Check size={18} /> Вивчено</button>
        <button className="button secondary" aria-pressed={progress.review.includes(lesson.id)} onClick={() => toggle('review')}><Bookmark size={18} /> Повторити пізніше</button>
      </div>
      {inReview && ((reviewDate ?? '') <= studyDay()
        ? <div className="actions" aria-label="Результат повторення">
          <button className="button primary" onClick={() => rate(true)}>Згадав</button>
          <button className="button secondary" onClick={() => rate(false)}>Повторити завтра</button>
        </div>
        : <p className="review-status" role="status">Наступне повторення {formatReviewDay(reviewDate!)}</p>)}
    </article>
    <nav className="pager" aria-label="Питання розділу">
      {previous && link(lessonHref(previous.id), <><ArrowLeft size={18} /> Попереднє</>, 'button secondary')}
      {next && link(lessonHref(next.id), <>Наступне <ArrowRight size={18} /></>, 'button secondary next')}
    </nav>
  </>
}

createRoot(document.getElementById('root')!).render(<LazyMotion features={domAnimation} strict><App /></LazyMotion>)
