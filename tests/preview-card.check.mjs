// Run after a preview build (VERCEL_BRANCH_URL=…) or a local production-mode build.
// Inspect the initial HTML, not the DOM: social crawlers may never execute JS.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

const host = process.env.VERCEL_ENV === 'production'
  ? 'www.grinddistrict.app'
  : process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL
assert.ok(host && (host === 'www.grinddistrict.app' || /^[a-z0-9-]+\.vercel\.app$/i.test(host)), 'Choose a build host')
const card = '/og-city-explore-v1.jpg'
const pages = ['index', 'demo', 'how-it-works', 'certificates', 'shipped', 'vs-courses']
for (const page of pages) {
  const html = readFileSync('dist/' + page + '.html', 'utf8').split('</head>')[0]
  const field = key => {
    const tags = [...html.matchAll(new RegExp('<meta (?:name|property)="' + key + '" content="([^"]+)"', 'g'))]
    assert.equal(tags.length, 1, page + ': expected one ' + key)
    assert.ok(Buffer.byteLength(html.slice(0, tags[0].index)) < 8192, page + ': keep share tags early')
    return tags[0][1]
  }
  const path = page === 'index' ? '/' : page === 'shipped' ? '/shipped.html' : '/' + page
  const url = 'https://' + host + path
  assert.equal(field('og:url'), url)
  assert.equal(field('og:site_name'), 'Grind District')
  assert.equal(field('og:image'), 'https://' + host + card)
  assert.equal(field('og:image:secure_url'), field('og:image'))
  assert.equal(field('twitter:image'), field('og:image'))
  assert.equal(field('twitter:card'), 'summary_large_image')
  assert.equal(field('twitter:title'), field('og:title'))
  assert.equal(field('twitter:description'), field('og:description'))
  assert.equal(field('og:image:alt'), 'Grind District logo above the 3D plaza. Explore the city. Learn Web3 by doing. Free to play. No wallet needed.')
  assert.equal(field('twitter:image:alt'), field('og:image:alt'))
  assert.equal(field('og:image:type'), 'image/jpeg')
  assert.equal(field('og:image:width'), '1200')
  assert.equal(field('og:image:height'), '630')
  assert.ok(html.includes('rel="canonical" href="' + url + '"'))
  if (page === 'index') {
    assert.equal(field('og:title'), 'Grind District · Learn it, try it and prove it.')
    assert.match(field('og:description'), /play money.*free without a wallet/i)
  }
}
const bytes = readFileSync('dist' + card)
assert.ok(bytes.length < 280000, 'Keep the thumbnail light on mobile')
const data = await sharp(bytes).metadata()
assert.deepEqual([data.width, data.height, data.format, data.isProgressive], [1200, 630, 'jpeg', false])
await sharp(bytes, { failOn: 'warning' }).raw().toBuffer()
console.log(pages.length + ' link previews: canonical, Open Graph, X and 1200 × 630 JPEG OK for ' + host)
