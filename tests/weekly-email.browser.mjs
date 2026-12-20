import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createServer, preview } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ configFile: false, build: { outDir: process.env.BUILD_DIR || 'dist' }, preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
// The real UI boots from built assets. A separate local dev origin exposes only the component used for the authenticated fixture.
const dev = await createServer({ configFile: false, server: { host: '127.0.0.1', port: 0, hmr: false, cors: { origin } } })
await dev.listen()
const devOrigin = 'http://127.0.0.1:' + dev.httpServer.address().port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--mute-audio'],
})
try {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' })
  const authPosts = []
  await c.routeWebSocket('**/*', ws => ws.close())
  await c.route('**/*', route => {
    const req = route.request(), url = new URL(req.url())
    if (url.origin === devOrigin && req.method() === 'GET') return route.continue()
    if (url.origin !== origin) return route.abort()
    if (url.pathname === '/api/profile' && url.searchParams.get('op') === 'weekly-email-off') {
      authPosts.push({ method: req.method(), body: req.postDataJSON(), authorization: req.headers().authorization })
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"subscribed":false}' })
    }
    return req.method() === 'GET' && !url.pathname.startsWith('/api/') ? route.continue() : route.abort()
  })
  const page = await c.newPage()
  page.setDefaultTimeout(42_000)
  page.on('pageerror', err => console.error(err.message))
  await page.addInitScript(() => {
    localStorage.setItem('gd.guestId', 'weekly-test')
    localStorage.setItem('gd.lang', 'en-GB')
  })
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.locator('#play').tap()
  await page.getByRole('button', { name: /18\+.*Full city/ }).tap()
  await page.locator('#menu').waitFor({ state: 'hidden' })
  assert.ok(await page.evaluate(() => {
    const gl = document.querySelector('#view')?.getContext('webgl2')
    return gl && !gl.isContextLost()
  }))
  await page.locator('#rail-toggle').tap()
  await page.locator('#nav-profile').tap()
  await page.locator('.profile-folio').getByRole('button', { name: 'Account', exact: true }).tap()
  const alerts = page.locator('.settings-glass details[data-setting="alerts"]')
  await alerts.locator(':scope > summary').tap()
  await alerts.locator('.weekly-email-settings > summary').tap()
  await alerts.getByText('Sign in with Google to choose weekly email.', { exact: true }).waitFor()
  assert.equal(await alerts.getByRole('button', { name: 'Subscribe to weekly email', exact: true }).count(), 0)

  // In the same real Settings sheet, inject a mock for a signed-in identity. No live Privy/API call.
  await page.evaluate(async fixtureOrigin => {
    const { weeklyEmailSettings } = await import(fixtureOrigin + '/src/weeklyEmailSettings.ts')
    localStorage.setItem('gd.privy.userId', 'did:privy:synthetic-weekly')
    let subscribed = false
    window.__weeklyActions = []
    const test = weeklyEmailSettings(true, async change => {
      if (change) {
        window.__weeklyActions.push(change)
        subscribed = change.action === 'subscribe'
      }
      return { eligible: true, subscribed, hasConsent: subscribed }
    })
    document.querySelector('.weekly-email-settings').replaceWith(test)
  }, devOrigin)
  await alerts.locator('.weekly-email-settings > summary').tap()
  await alerts.getByText('Weekly email is off.', { exact: true }).waitFor()
  const button = alerts.getByRole('button', { name: 'Subscribe to weekly email', exact: true })
  assert.ok(await button.isDisabled())
  await alerts.getByLabel('Send me the weekly Grind District email at the Gmail address linked to my account.', { exact: true }).check()
  assert.ok(await button.isDisabled())
  await alerts.getByLabel('I am 18 or older.', { exact: true }).check()
  assert.ok(await button.isEnabled())
  await button.tap()
  await alerts.getByText('Weekly email is on for your linked Gmail address.', { exact: true }).waitFor()
  await alerts.getByRole('button', { name: 'Unsubscribe from weekly email', exact: true }).tap()
  await alerts.getByText('You’ve unsubscribed.', { exact: true }).waitFor()
  assert.deepEqual(await page.evaluate(() => window.__weeklyActions.map(x => x.action)), ['subscribe', 'unsubscribe'])
  const { width, scroll } = await alerts.locator('.weekly-email-settings').evaluate(e => ({ width: e.clientWidth, scroll: e.scrollWidth }))
  assert.ok(scroll <= width + 1, 'weekly email fits in mobile Settings')

  const token = '1da12670-ce44-472c-84f3-aabd5049cf30.' + 'A'.repeat(43)
  await page.goto(origin + '/weekly-email-unsubscribe.html#' + token)
  assert.equal(authPosts.length, 0, 'visiting a link never opts out')
  await page.getByRole('button', { name: 'Unsubscribe from weekly email', exact: true }).tap()
  await page.getByText('You’ve unsubscribed from weekly emails.', { exact: true }).waitFor()
  assert.deepEqual(authPosts, [{ method: 'POST', body: { action: 'unsubscribe', token }, authorization: undefined }])
  assert.equal(new URL(page.url()).hash, '', 'clear the capability after confirmed use')
  await c.close()
  console.log('PASS: actual mobile Settings route; separate unchecked opt-in, mock opt-out, and explicit signed-out unsubscribe')
} finally {
  await browser.close()
  await server.close()
  await dev.close()
}
