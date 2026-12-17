// Run after a preview build. No upload or third-party unfurl requests.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'

const host = process.env.VERCEL_BRANCH_URL
assert.ok(host && host.endsWith('.vercel.app'), 'Choose the preview branch host')
for (const page of ['index', 'demo', 'how-it-works']) {
  const html=readFileSync('dist/'+page+'.html','utf8')
  const field = key => html.match(new RegExp('<meta (?:name|property)="'+key+'" content="([^"]+)"'))?.[1]
  const url = 'https://'+host + (page === 'index' ? '/' : '/' + page)
  assert.equal(field('og:url'),url)
  assert.equal(field('og:image'),'https://'+host+'/og-city-v5.jpg')
  assert.equal(field('twitter:image'),field('og:image'))
  assert.equal(field('twitter:card'),'summary_large_image')
  assert.equal(field('twitter:title'),field('og:title'))
  assert.equal(field('twitter:description'),field('og:description'))
  assert.ok(field('og:image:alt')?.includes('3D plaza'))
  assert.equal(field('twitter:image:alt'),field('og:image:alt'))
  assert.equal(field('og:image:type'),'image/jpeg')
  assert.ok(html.includes('rel="canonical" href="'+url+'"'))
}
const data = await sharp('dist/og-city-v5.jpg').metadata()
assert.deepEqual([data.width,data.height,data.format],[1200,630,'jpeg'])
console.log('Game, replay and guide: branch-specific canonical, title, descriptions, Twitter/OG and 1200 × 630 JPEG OK')
