// The share pages (/s/stats, /p/<flyer>): each carries its picture as the link preview, and unknown flyers
// send people to the game instead of a broken page.
import assert from 'node:assert/strict'
import handler from '../api/page.ts'
import { FLYER_PAGES } from '../api/_posters.ts'
import { existsSync } from 'node:fs'

type Out = { status: number; headers: Record<string, string>; body: string }
async function call(query: Record<string, string>): Promise<Out> {
  const out: Out = { status: 0, headers: {}, body: '' }
  const res = { setHeader(k: string, v: string) { out.headers[k.toLowerCase()] = v }, status(n: number) { out.status = n; return { send(b: string | Buffer) { out.body = String(b) } } } }
  await handler({ query } as never, res as never)
  return out
}

let pass = 0, fail = 0
const t = async (name: string, fn: () => Promise<void> | void) => { try { await fn(); pass++; console.log('  ok', name) } catch (e) { fail++; console.log('  FAIL', name, (e as Error).message) } }

const branch = process.env.VERCEL_BRANCH_URL
const target = process.env.VERCEL_ENV
try {
  process.env.VERCEL_ENV = 'production'
  await t('stats page has the live stats picture as its preview', async () => {
    const r = await call({ kind: 'stats' })
    assert.equal(r.status, 200)
    assert.match(r.body, /<meta property="og:image" content="https:\/\/www\.grinddistrict\.app\/api\/og\?kind=stats&amp;h=\d+">/)
    assert.match(r.body, /twitter:card" content="summary_large_image"/)
    assert.match(r.body, /href="https:\/\/www\.grinddistrict\.app\/\?src=stats"/)
  })
  await t('preview stats links stay on the configured Vercel branch', async () => {
    process.env.VERCEL_ENV = 'preview'
    process.env.VERCEL_BRANCH_URL = 'grind-district-git-lesson-art-zahra-projects.vercel.app'
    const r = await call({ kind: 'stats' })
    const origin = 'https://' + process.env.VERCEL_BRANCH_URL
    assert.ok(r.body.includes('property="og:image" content="' + origin + '/api/og?kind=stats&amp;h='))
    assert.ok(r.body.includes('href="' + origin + '/?src=stats"'))
    assert.ok(r.body.includes('property="og:url" content="' + origin + '/s/stats"'))
    process.env.VERCEL_BRANCH_URL = 'unexpected.example.org/redirect.vercel.app'
    assert.ok(!(await call({ kind: 'stats' })).body.includes('unexpected.example.org'))
  })
} finally {
  if (target === undefined) delete process.env.VERCEL_ENV
  else process.env.VERCEL_ENV = target
  if (branch === undefined) delete process.env.VERCEL_BRANCH_URL
  else process.env.VERCEL_BRANCH_URL = branch
}
await t('a flyer page shows the flyer picture', async () => {
  const r = await call({ kind: 'poster', id: 'mcgrind-1' })
  assert.equal(r.status, 200)
  assert.match(r.body, /og:image" content="https:\/\/www\.grinddistrict\.app\/posters\/mcgrind-1\.jpg"/)
  assert.match(r.body, /Get hired at McGrind in Grind District/)
})
await t('an unknown flyer goes to the game', async () => {
  const r = await call({ kind: 'poster', id: 'nope<script>' })
  assert.equal(r.status, 302)
  assert.equal(r.headers.location, 'https://www.grinddistrict.app/?src=poster')
})
await t('every flyer page has its picture in public/posters', () => {
  for (const id of Object.keys(FLYER_PAGES)) assert.ok(existsSync(new URL(`../public/posters/${id}.jpg`, import.meta.url)), id)
})
console.log(`sharepage: ${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
