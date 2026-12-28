import { defineConfig } from 'vite'

// Keep the dated sale snapshot cacheable separately from the application.
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/guides/') && id.includes('.md?')) return 'guide-text'
          if (id.endsWith('/src/data/trades.json')) return 'gear-trades'
        }
      }
    }
  }
})
