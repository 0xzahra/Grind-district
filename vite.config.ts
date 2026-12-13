import { defineConfig } from 'vite'

// Every build carries its own version (the deployed commit on Vercel), and ships /release.json saying which
// version is live. Open games compare the two to notice a newer version (src/freshness.ts).
const BUILD = (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 12) || `local-${Date.now().toString(36)}`

export default defineConfig({
  define: { __BUILD__: JSON.stringify(BUILD) },
  plugins: [
    {
      name: 'preview-share-links',
      apply: 'build',
      transformIndexHtml(html) {
        // Link unfurlers may follow og:url or canonical instead of the URL a player shared.
        const host = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL ?? ''
        if (process.env.VERCEL_ENV !== 'preview' || !/^[a-z0-9-]+\.vercel\.app$/i.test(host)) return html
        return html.replaceAll('https://www.grinddistrict.app/', `https://${host}/`)
      },
    },
    {
      name: 'release-json',
      apply: 'build',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'release.json', source: JSON.stringify({ id: BUILD, at: new Date().toISOString() }) })
      },
    },
  ],
  server: {
    host: '0.0.0.0',
    port: 47321,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 47321,
    strictPort: true,
  },
})
