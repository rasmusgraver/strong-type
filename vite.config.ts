import { defineConfig } from 'vite'

// Even small sprites need same-origin URLs under the site's image policy.
// GitHub Pages may serve this project from a subpath, so every asset URL is relative.
export default defineConfig({ base: './', build: { assetsInlineLimit: 0 } })
