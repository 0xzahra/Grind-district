// node --experimental-strip-types tests/visit-path.check.mjs
// Run the actual path picker in memory. CSS and Junior's renderer are the only
// imports replaced: no DOM, account credentials, network or database needed.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

registerHooks({
  resolve(spec, context, next) {
    if (spec === './playControls.css') return { shortCircuit: true, url: 'data:text/javascript,export default {}' }
    if (spec === './juniorCampus.ts') return { shortCircuit: true, url: 'data:text/javascript,export const juniorCampus = (teen, opts) => { window.teen = teen; window.changePath = opts.changePath }' }
    return next(spec, context)
  }
})
function storage() {
  const values = new Map()
  return {
    getItem: k => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: k => values.delete(k),
    get size() { return values.size },
  }
}
let dlg, generation = 0
globalThis.localStorage = storage()
globalThis.sessionStorage = storage()
globalThis.document = {
  documentElement: { style: { setProperty() {} } },
  querySelector() { return { focus() {} } },
  body: { append(node) { dlg = node } },
  createElement() {
    return {
      keys: [], append(...children) { this.keys.push(...children) },
      get textContent() { return this.text ?? this.keys.map(k => k.textContent).join(' ') },
      set textContent(value) { this.text = value },
      setAttribute() {}, querySelector(selector) { return { id: selector.slice(1) } }, remove() { dlg = undefined },
      showModal() { this.open = true }, close() { this.open = false; this.onclose() },
    }
  },
}
async function reload() {
  globalThis.window = new EventTarget()
  return import('../src/playControls.ts?visit=' + (++generation))
}
async function pick(pages, label, change = false) {
  const entering = pages.chooseAge(change)
  assert.ok(dlg?.open)
  const target = dlg.keys.find(k => k.textContent.startsWith(label))
  assert.ok(target, label)
  if (label !== 'Back') assert.ok(target.keys[1]?.textContent, 'each age path has a first activity')
  target.onclick()
  return entering
}

let pages = await reload()
assert.equal(await pick(pages, 'Back'), false)
assert.equal(sessionStorage.size, 0)
for (const [action, teen] of [['Under 13', false], ['13–17', true]]) {
  assert.equal(await pick(pages, action, true), false)
  pages = await reload()
  assert.equal(await pages.chooseAge(), false)
  assert.equal(window.teen, teen)
}
assert.equal(await pick(pages, '18+', true), true)
assert.equal(localStorage.size, 0, 'guest paths cannot enter persistent storage')
pages = await reload()
assert.equal(await pages.chooseAge(), true)
assert.equal(pages.hasGuestPath(), true)
localStorage.setItem('gd.privy.userId', 'one')
window.dispatchEvent(new Event('gd-auth-changed'))
assert.equal(sessionStorage.size, 0)
assert.equal(localStorage.getItem('gd.path.one'), null, 'a prior page must not seed a different account')
assert.equal(await pick(pages, '13–17'), false)
pages = await reload()
assert.equal(await pages.chooseAge(), false)
assert.equal(window.teen, true)

localStorage.setItem('gd.privy.userId', 'two')
assert.equal(await pick(pages, '18+'), true)
pages = await reload()
assert.equal(await pages.chooseAge(), true)
localStorage.removeItem('gd.privy.userId')
pages = await reload()
assert.equal(pages.hasGuestPath(), false)
assert.equal(await pick(pages, '18+'), true)
localStorage.setItem('gd.privy.userId', 'one')
window.dispatchEvent(new Event('gd-auth-changed'))
assert.equal(localStorage.getItem('gd.path.one'), 'teen', 'immediate sign-in cannot override a younger path')
assert.equal(await pages.chooseAge(), false)
assert.equal(window.teen, true)

localStorage.removeItem('gd.privy.userId')
localStorage.setItem('gd.near.account', 'sample.testnet')
assert.equal(await pick(pages, 'Under 13'), false)
pages = await reload()
assert.equal(await pages.chooseAge(), false)
assert.equal(window.teen, false)
localStorage.removeItem('gd.near.account')
const pending = pages.chooseAge()
localStorage.setItem('gd.privy.userId', 'three')
dlg.keys[2].onclick()
assert.equal(await pending, false, 'account changed while picker open')
assert.equal(localStorage.getItem('gd.path.three'), null)
localStorage.removeItem('gd.privy.userId')
globalThis.sessionStorage = {getItem() { throw Error('Storage disabled') }}
pages = await reload()
assert.equal(await pick(pages, '18+'), true)
assert.equal(await pages.chooseAge(), true)
globalThis.sessionStorage = storage()
sessionStorage.setItem('gd.guest.path', 'city')
sessionStorage.setItem = () => { throw Error('Quota exceeded') }
pages = await reload()
assert.equal(await pick(pages, 'Under 13', true), false)
assert.equal(sessionStorage.size, 0, 'a failed save must discard a previous adult choice')
assert.equal(await pages.chooseAge(), false)
assert.equal(window.teen, false)
// Both newly opened and saved youth routes can show their picker again. No implicit adult start.
for (const start of ['junior', 'teen']) {
  globalThis.sessionStorage = storage()
  sessionStorage.setItem('gd.guest.path', start)
  pages = await reload()
  let launches = 0
  window.addEventListener('gd-enter-city', () => { launches++ })
  assert.equal(await pages.chooseAge(), false)
  const switchYouth = window.changePath()
  assert.equal(window.changePath(), switchYouth, 'concurrent changes share one picker')
  assert.ok(dlg?.open, 'change path reveals the picker only once')
  const expected = start !== 'teen'
  dlg.keys[expected ? 1 : 0].onclick()
  assert.equal(await switchYouth, true, 'different youth route replaces the old activity')
  assert.equal(window.teen, expected)
  assert.equal(launches, 0)
  const samePath = window.changePath()
  dlg.keys[expected ? 1 : 0].onclick()
  assert.equal(await samePath, false, 'reselecting the current route retains the activity')
  const cancel = window.changePath()
  dlg.keys[3].onclick()
  assert.equal(await cancel, false, 'youth can keep its active dialog and stars on Back')
  assert.equal(launches, 0, 'Back cannot enter the full city')
  assert.equal(await pages.chooseAge(), false)
  const toCity = window.changePath()
  dlg.keys[2].onclick()
  assert.equal(await toCity, true)
  assert.equal(launches, 1)
  assert.equal(await pages.chooseAge(), true, 'explicit choice survives the adult entry check')
}

// A signed-in player can still explicitly switch in a tab with unavailable writes.
globalThis.localStorage = storage()
localStorage.setItem('gd.privy.userId', 'no-writes')
localStorage.setItem = () => { throw Error('Quota exceeded') }
pages = await reload()
assert.equal(await pick(pages, '18+'), true)
assert.equal(await pages.chooseAge(), true)
console.log('Visit paths: youth route round trips, explicit city choice, Back, refresh, disabled storage, account changes and sign-out passed')
