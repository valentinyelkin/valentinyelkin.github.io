import { defineConfig } from 'vite'
import { lessonContent } from './vite.content.ts'

const previewHost = process.env.PRACTICE_PREVIEW_HOST

export default defineConfig({
  plugins: [lessonContent()],
  preview: {
    allowedHosts: previewHost ? [previewHost] : [],
  },
})
