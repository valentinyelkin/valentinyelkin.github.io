import { defineConfig } from 'vite'

const previewHost = process.env.PRACTICE_PREVIEW_HOST

export default defineConfig({
  preview: {
    allowedHosts: previewHost ? [previewHost] : [],
  },
})
