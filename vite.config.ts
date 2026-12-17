import { defineConfig } from 'vite'

// Even small sprites need same-origin URLs under the site's image policy.
// GitHub Pages serves this project from /strong-type/, so every asset URL is relative.
export default defineConfig({ base: './', build: { assetsInlineLimit: 0 } })
