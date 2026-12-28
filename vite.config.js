import { defineConfig } from 'vite'

// Keep the dated sale snapshot cacheable separately from the application.
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const edition = id.match(/\/src\/guides\/([\w-]+)\/\d+\.md/)
          if (edition && edition[1] !== 'en') return 'guides-' + edition[1]
          if (edition) return 'guide-text'
          if (id.endsWith('/src/data/trades.json')) return 'gear-trades'
        }
      }
    }
  }
})
