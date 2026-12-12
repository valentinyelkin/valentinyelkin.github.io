import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { parseSection } from './src/content/parse.ts'

const catalogId = 'virtual:lesson-catalog'
const searchId = 'virtual:lesson-search'

export function lessonContent(): Plugin {
  const directory = resolve('src/content')

  return {
    name: 'practice-lesson-content',
    resolveId(id) {
      if (id === catalogId || id === searchId) return '\0' + id
    },
    load(id) {
      if (id !== '\0' + catalogId && id !== '\0' + searchId) return
      const lessons = readdirSync(directory).filter(file => file.endsWith('.txt')).flatMap(file => {
        const path = resolve(directory, file)
        this.addWatchFile(path)
        return parseSection(file.slice(0, -4), readFileSync(path, 'utf8'))
      })
      const data = id === '\0' + catalogId
        ? lessons.map(({ id, section, group, number, english, question, followUps }) => ({
          id, section, group, number, english, question,
          followUps: followUps.map(({ id, question }) => ({ id, question })),
        }))
        : Object.fromEntries(lessons.map(({ id, short, example, spoken, explanation, pitfall, followUps }) => [
          id,
          { lesson: [short, example, spoken, explanation, pitfall].join(' '), followUps: followUps.map(follow => follow.answer) },
        ]))
      return `export default ${JSON.stringify(data)}`
    },
    handleHotUpdate({ file, server }) {
      if (!file.startsWith(directory + '/') || !file.endsWith('.txt')) return
      for (const id of [catalogId, searchId]) {
        const module = server.moduleGraph.getModuleById('\0' + id)
        if (module) server.moduleGraph.invalidateModule(module)
      }
      server.ws.send({ type: 'full-reload' })
      return []
    },
    generateBundle(_options, bundle) {
      const template = readFileSync(resolve('src/service-worker.js'), 'utf8')
      this.addWatchFile(resolve('src/service-worker.js'))
      const assets = Object.values(bundle)
        .filter(asset => asset.type === 'chunk' ? asset.facadeModuleId !== '\0' + searchId : /\.(html|css|woff2)$/.test(asset.fileName))
        .map(asset => asset.fileName)
      const shell = [...new Set(['index.html', ...assets])].sort()
      const revision = createHash('sha256').update(template).update(JSON.stringify(shell)).digest('hex').slice(0, 12)
      this.emitFile({
        type: 'asset',
        fileName: 'service-worker.js',
        source: template.replace('__SHELL_FILES__', JSON.stringify(shell)).replace('__SHELL_REVISION__', JSON.stringify(revision)),
      })
    },
  }
}
