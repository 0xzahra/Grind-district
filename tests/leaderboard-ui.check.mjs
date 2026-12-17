// Optional DOM regression: CHROMIUM_PATH=/path/to/chromium node tests/leaderboard-ui.check.mjs
// Serve the board modules with a fake account in an isolated browser. No
// credentials, progress, grant or other request can reach an external service.
import { readFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright')
const origin = 'https://leaderboard.invalid'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const current = Date.UTC(2026, 11, 13, 23), prior = 'lb:2026-12-07'
const standings = { source: 'city', learners: 2, weekStart: current, weekEnd: current + 604800000, total: 49, week: [2, 1], allTime: [20, 16] }
const member = { ...standings, me: null, claim: { amount: 5000, rank: 1, period: prior, claimed: false },
  rewards: [5000, 3000, 2000], week: [{ rank: 1, user: 'member', name: 'Private', gained: 2 }],
  lastWeek: [], finished: [], climbing: [] }
const files = {
  '/login.ts': 'export const accessToken = async () => window.account ? "fixture" : null; export const openLogin = (_, mode) => window.opened = mode',
  '/state.ts': 'export const isAccountBound = () => !!window.account, slotKey = () => window.account, heldNearProof = () => null, getSave = () => ({}), creditBoardReward = amount => window.credits.push(amount)',
  '/playControls.ts': 'export const chooseAge = async () => true',
  '/guestLeaderboard.css': 'export default {}',
}
for (const file of ['leaderboard.ts', 'guestLeaderboard.ts', 'publicStandings.ts']) {
  files['/' + file] = stripTypeScriptTypes(readFileSync(new URL('../src/' + file, import.meta.url), 'utf-8'))
}
let claims = 0, privateReads = 0, memberStatus = 200, guestStatus = 200, hold
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, serviceWorkers: 'block' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/*', async r => {
    const req = r.request(), url = new URL(req.url())
    if (url.origin !== origin) return r.abort()
    if (url.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<main></main>' })
    if (files[url.pathname]) return r.fulfill({ contentType: 'text/javascript', body: files[url.pathname] })
    if (url.pathname === '/api/track' && url.search === '?op=leaderboard') {
      assert.equal(req.method(), 'GET')
      assert.equal(req.headers().authorization, undefined)
      return r.fulfill({ status: guestStatus, json: { ...standings, name: 'Private', claim: member.claim } })
    }
    if (url.pathname !== '/api/profile') return r.abort()
    assert.equal(req.method(), 'POST')
    assert.equal(req.headers().authorization, 'Bearer fixture')
    assert.deepEqual(req.postDataJSON(), {}) // caller cannot choose a prize or another account
    if (url.search === '?op=lb') {
      privateReads++
      return r.fulfill({ status: memberStatus, json: member })
    }
    assert.equal(url.search, '?op=lb-claim')
    claims++
    if (hold) await hold.promise
    return r.fulfill({ json: { ok: true, fresh: claims !== 2, rank: 1, amount: 5000, period: prior } })
  })
  await page.goto(origin)
  await page.evaluate(async () => {
    window.credits = []
    const { renderLeaderboard } = await import('/leaderboard.ts')
    document.querySelector('main').append(renderLeaderboard(document.createElement('span')))
  })
  const set = account => page.evaluate(who => { window.account = who; dispatchEvent(new Event('gd-auth-changed')) }, account)
  const l = s => page.locator(s)
  const checkPublic = async () => {
    await l('.gl-history').waitFor()
    assert.equal(await l('.gl-score:visible').count(), 2)
    assert.equal(await l('.lb-claim,.lb-share,.tap,a,img').count(), 0)
    assert.ok(!/Private|@member|5,000/.test(await l('body').innerText()))
  }
  await checkPublic()
  await l('.gl-history summary').click()
  assert.equal(await l('.gl-score:visible').count(), 4)
  for (const [selector, mode] of [['first-child', 'signin'], ['last-child', 'signup']]) {
    await l('.gl-actions button:' + selector).click()
    await page.waitForFunction(x => window.opened === x, mode)
  }
  assert.equal(privateReads + claims, 0)
  guestStatus = 503
  await set(null)
  await page.getByText('Scores are unavailable right now.').waitFor()
  guestStatus = 200
  await page.getByRole('button', { name: 'Retry scores' }).click()
  await checkPublic()
  memberStatus = 401
  await set('expired')
  await checkPublic()
  memberStatus = 503
  await set('offline')
  await checkPublic()
  memberStatus = 200
  await page.getByRole('button', { name: 'Retry my board' }).click()
  await l('.lb-claim').waitFor()
  assert.equal(await l('.lb-step.tap').count(), 1)
  await l('.lb-claim').click()
  await l('.lb-claim').waitFor({ state: 'detached' })
  assert.deepEqual(await page.evaluate(() => window.credits), [5000])
  await set('account-a')
  await l('.lb-claim').click()
  await l('.lb-claim').waitFor({ state: 'detached' })
  assert.deepEqual(await page.evaluate(() => window.credits), [5000])
  hold = Promise.withResolvers()
  await set('account-a')
  const pending = page.waitForRequest(r => r.url().endsWith('op=lb-claim'))
  await l('.lb-claim').click()
  await pending
  await set(null)
  await checkPublic()
  const done = page.waitForResponse(r => r.url().endsWith('op=lb-claim'))
  hold.resolve()
  await done
  await checkPublic()
  assert.deepEqual(await page.evaluate(() => window.credits), [5000])
  assert.deepEqual(errors, [])
  console.log('PASS: guest, retries, member-only profiles and prize, duplicate claim and account switch')
} finally { hold?.resolve(); await browser.close() }
