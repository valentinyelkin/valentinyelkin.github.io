import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const directory = new URL('../src/content/', import.meta.url)
const standard = { basics: 10, deep: 10, deeper: 10 }
const sourceCounts = {
  js: { basics: 16, continuation: 8, deeper: 5 },
  ts: { basics: 15, deep: 17, deeper: 6 },
  oop: { basics: 10, deep: 9, deeper: 9 },
  git: { basics: 8, deep: 4, deeper: 7 },
  api: standard, alg: standard, front: standard, react: standard, angular: standard,
  node: standard, sql: standard, nosql: standard, devops: standard, pm: standard, security: standard,
}

const files = readdirSync(directory).filter(file => file.endsWith('.txt')).sort()
assert.deepEqual(files, Object.keys(sourceCounts).map(name => name + '.txt').sort())
const ids = new Set()
const links = []
let followCount = 0
for (const [section, counts] of Object.entries(sourceCounts)) {
  let group
  let index = 0
  const actual = {}
  for (const row of readFileSync(new URL(section + '.txt', directory), 'utf8').split('\n').map(line => line.trim()).filter(Boolean)) {
    if (row.startsWith('## ')) {
      group = row.slice(3)
      assert.ok(Object.hasOwn(counts, group) && !Object.hasOwn(actual, group), `Invalid group: ${section}/${group}`)
      actual[group] = 0
      index = 0
      continue
    }
    const [title, question, answer, example, english, pitfall, explanation, ...details] = row.split('¦')
    assert.ok(group && title && question && answer && example && english && pitfall?.trim() && explanation?.trim(), `Incomplete lesson: ${section}/${group}/${title}`)
    const numbered = title.match(/^([\d.]+) (.+)$/)
    assert.ok(!numbered || (section === 'js' && group === 'basics' && index === 11 && numbered[1] === '11.2'))
    const id = [section, group, numbered?.[1] ?? ++index].join('-')
    assert.ok(!ids.has(id), `Duplicate ID: ${id}`)
    ids.add(id)
    actual[group]++
    assert.ok(details.length >= 2 && details.length <= 4, `Expected 2–4 follow-ups in ${id}`)
    const questions = new Set()
    for (const detail of details) {
      const split = detail.indexOf('→')
      assert.ok(split > 0, `Missing follow-up question in ${id}`)
      const question = detail.slice(0, split).trim()
      const [answer, link, ...extra] = detail.slice(split + 1).split('⤷').map(field => field.trim())
      assert.ok(question && answer && !extra.length && !questions.has(question), `Invalid or duplicate follow-up in ${id}`)
      questions.add(question)
      if (link) links.push(link)
    }
    followCount += details.length
  }
  assert.deepEqual(Object.entries(actual), Object.entries(counts), `Source group counts differ in ${section}`)
  console.log(section, Object.values(actual).reduce((a,b) => a+b, 0))
}
for (const link of links) assert.ok(ids.has(link), `Invalid lesson link: ${link}`)
console.log(`${ids.size} source questions in ${files.length} sections; ${followCount} follow-ups`)
