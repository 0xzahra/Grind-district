import { execFileSync } from 'node:child_process'
import { cpSync, readFileSync, writeFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { defineConfig } from 'vite'

// Every build carries its own version (the deployed commit on Vercel), and ships /release.json saying which
// version is live. Open games compare the two to notice a newer version (src/freshness.ts).
const BUILD = (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 12) || `local-${Date.now().toString(36)}`

// A preview only needs current narration. Production keeps the full archive so
// old clients can still fetch retired lines. Never mutate public/ or re-encode speech.
const preview = process.env.VERCEL_ENV === 'preview'
const branch = process.env.VERCEL_GIT_COMMIT_REF
// Studio is the same artwork and gameplay on the preview and the eventual main build.
// Test-only features must still separately require __PREVIEW__ and their server flags.
const studioTitle = (preview && (branch === 'studio-redesign' || branch === 'market-continuity' || branch === 'mobile-lesson-release-review')) || (process.env.VERCEL_ENV === 'production' && branch === 'main')
const marketContinuity=process.env.GD_MARKET_PROVIDER==='coinlore'||(preview&&branch==='market-continuity')
const clips = new Set<string>()
const publicPages = [
  'demo.html', 'how-it-works.html', 'certificates.html', 'shipped.html', 'vs-courses.html',
  'wallet-simulator.html', 'crypto-trading-simulator.html', 'solana-rug-pull-checker.html', 'privacy-safety.html',
]
const previewLinks = (html: string) => {
  const host = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL ?? ''
  const origin = preview && /^[a-z0-9-]+\.vercel\.app$/i.test(host) ? 'https://' + host : ''
  if (studioTitle) {
    html = html.replaceAll('og-city-explore-v1.jpg', 'og-studio-furnished-city.jpg')
      .replaceAll('Grind District logo above the 3D plaza. Explore the city. Learn Web3 by doing. Free to play. No wallet needed.',
        'Grind District. Learn by playing. The clear-glass 3D Campus and boulevard in daylight.')
      .replace('class="hero-photo" src="/og-city-v9.jpg"', 'class="hero-photo" src="/og-studio-furnished-city.jpg"')
      .replace('<img src="/demo/replay-enter.webp" data-studio-src=', '<img src="/screens/studio/sunset-opening-phone.webp" data-studio-src=')
      .replace('<html lang="en">', '<html lang="en" data-studio-preview="true">')
      .replace('<link rel="preload" as="image" href="/og-city-v9.jpg" type="image/jpeg" fetchpriority="high" />',
        '<link rel="preload" as="image" href="/screens/studio/hd/current-dusk-p.webp" type="image/webp" media="(aspect-ratio < 1)" fetchpriority="high" />\n    <link rel="preload" as="image" href="/screens/studio/hd/current-dusk-l.webp" type="image/webp" media="(min-aspect-ratio: 1/1)" fetchpriority="high" />')
      .replaceAll('Grind District · Learn it, try it and prove it.', 'Grind District · A 3D learning city for digital skills')
      .replaceAll('Read charts, spot scams and try minting NFTs with play money. Build your in-game CV as you pass lessons. Play free without a wallet.',
        'Walk into a free 3D learning city. Practise scam defence, digital skills and trading decisions with play money. Build your in-game CV. No wallet, download or sign-in needed to start.')
  }
  if (studioTitle && !preview) {
    html = html.replaceAll('Studio Preview · test build', 'Studio Edition')
      .replaceAll('Studio Preview', 'Studio Edition')
  }
  return origin ? html.replaceAll('https://www.grinddistrict.app/', origin + '/') : html
}
export default defineConfig({
  build: { copyPublicDir: !preview, rollupOptions: { input: ['index.html','watch.html','marketing.html'] } },
  define: { __BUILD__: JSON.stringify(BUILD), __PREVIEW__: JSON.stringify(preview), __STUDIO_TITLE__: JSON.stringify(studioTitle), __MARKET_CONTINUITY__: JSON.stringify(marketContinuity) },
  plugins: [
    preview && {
      name: 'preview-media',
      apply: 'build',
      buildStart() {
        const output = execFileSync(process.execPath, [
          '--experimental-strip-types', '--import', './scripts/ts-hooks.mjs', 'scripts/preview-voice.ts',
        ], { encoding: 'utf8' })
        clips.clear()
        for (const key of JSON.parse(output)) clips.add(key)
        if (!clips.size) throw new Error('Missing preview narration')
      },
      transform(_code, id) {
        if (id.endsWith('/src/zahraVoice.ts')) {
          return `export const ZAHRA_CLIPS = new Set(${JSON.stringify([...clips])})`
        }
      },
      writeBundle({ dir }) {
        if (!dir) throw new Error('Missing build destination')
        const source = resolve('public')
        cpSync(source, dir, { recursive: true, filter(file) {
          const path = relative(source, file).split(sep).join('/')
          // The two MP3s have identical audio. Vercel rewrites the old URL.
          if (path === 'assets/audio/theme.mp3') return false
          const match = /^assets\/voice\/zahra\/([a-f0-9]{8})\.mp3$/.exec(path)
          return !match || clips.has(match[1])
        } })
        // Files copied from public/ do not pass through transformIndexHtml.
        for (const name of publicPages) {
          const page = resolve(dir, name)
          let template = previewLinks(readFileSync(page, 'utf8'))
          if (studioTitle && name === 'demo.html') {
            template = template.replace('poster="/demo/mentor-preview.webp"', 'poster="/campus/mentor/zahra-demo.webp"')
              .replace('src="/demo/replay-enter.webp"', 'src="/screens/studio/sunset-opening-phone.webp"')
          }
          if (studioTitle && name === 'how-it-works.html') {
            template = template.replace('src="/og-city-v9.jpg"', 'src="/og-studio-furnished-city.jpg"')
              .replace('Zahra and the cast outside Campus, framed by the Graduation Garden flags', 'The 3D Studio Campus with clear glazing and the boulevard in daylight')
          }
          writeFileSync(page, template)
        }
      },
    },
    studioTitle && !preview && {
      name: 'studio-production-public-pages',
      apply: 'build',
      writeBundle({ dir }) {
        if (!dir) throw new Error('Missing build destination')
        for (const name of publicPages) {
          const page = resolve(dir, name)
          writeFileSync(page, previewLinks(readFileSync(page, 'utf8')))
        }
      },
    },
    {
      name: 'preview-share-links',
      apply: 'build',
      transformIndexHtml(html) {
        // Link unfurlers may follow og:url or canonical instead of the URL a player shared.
        return previewLinks(html)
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
