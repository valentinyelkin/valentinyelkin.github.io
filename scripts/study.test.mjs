import assert from 'node:assert/strict'
import test from 'node:test'
import { loadProgress, nextLesson, scheduleReview } from '../src/progress.ts'
import { searchCatalog, suggestSearch } from '../src/search.ts'

const sections = [{ id: 'nosql', title: 'NoSQL' }, { id: 'sql', title: 'SQL' }]
const lessons = [
  { id: 'a', section: 'js', english: 'Abstraction', question: 'Що таке абстракція?', followUps: [] },
  { id: 'b', section: 'sql', english: 'What is SQL?', question: 'Що таке SQL?', followUps: [] },
  { id: 'c', section: 'js', english: 'Hoisting', question: 'Що таке hoisting?', followUps: [] },
  { id: 'd', section: 'js', english: '== vs ===', question: 'Чим відрізняються == і ===?', followUps: [] },
]
const byId = new Map(lessons.map(lesson => [lesson.id, lesson]))

test('search places section and question titles before body matches', () => {
  const fullText = { a: { lesson: 'Репозиторій приховує SQL', followUps: [] } }
  const results = searchCatalog(lessons, sections, 'sql', fullText)
  assert.deepEqual(results.sections.map(section => section.id), ['sql', 'nosql'])
  assert.deepEqual(results.questions.map(({ item }) => item.id), ['b', 'a'])
})

test('search distinguishes comparison operators and suggests a transposed title', () => {
  const fullText = { a: { lesson: 'a === b', followUps: [] } }
  const results = searchCatalog(lessons, sections, '==', fullText)
  assert.deepEqual(results.questions.map(({ item }) => item.id), ['d'])
  assert.deepEqual(suggestSearch(lessons, 'hoisitng'), ['hoisting'])
})

test('legacy progress keeps review items due and resumes at the next unfinished lesson', () => {
  const progress = loadProgress(() => ({ getItem: () => '{"last":"b","learned":["b"],"review":["a"]}' }), byId, 'progress')
  assert.deepEqual(progress.review, ['a'])
  assert.deepEqual(progress.schedule, {})
  assert.equal(nextLesson(lessons, progress).id, 'c')
  assert.equal(nextLesson(lessons, { ...progress, last: 'd', learned: ['b', 'd'] }).id, 'a')
})

test('review intervals grow when recalled and reset to tomorrow after a miss', () => {
  const progress = { learned: [], review: ['a'], schedule: {} }
  const first = scheduleReview(progress, 'a', true, new Date(2026, 11, 31))
  assert.deepEqual(first.schedule.a, { due: '2027-01-01', interval: 1 })
  const second = scheduleReview(first, 'a', true, new Date(2027, 0, 1))
  assert.deepEqual(second.schedule.a, { due: '2027-01-04', interval: 3 })
  const third = scheduleReview(second, 'a', false, new Date(2027, 0, 4))
  assert.deepEqual(third.schedule.a, { due: '2027-01-05', interval: 1 })

  const malformed = { ...third, schedule: { a: { due: '2027-02-31', interval: 1 } } }
  const restored = loadProgress(() => ({ getItem: () => JSON.stringify(malformed) }), byId, 'progress')
  assert.deepEqual(restored.schedule, {})
  assert.deepEqual(restored.review, ['a'])
})
