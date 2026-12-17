// node --experimental-strip-types tests/visit-path.check.mjs
// Run the actual path picker in memory. CSS and Junior's renderer are the only
// imports replaced: no DOM, account credentials, network or database needed.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

registerHooks({
  resolve(spec, context, next) {
    if (spec === './playControls.css') return { shortCircuit: true, url: 'data:text/javascript,export default {}' }
    if (spec === './juniorCampus.ts') return { shortCircuit: true, url: 'data:text/javascript,export const juniorCampus = teen => window.teen = teen' }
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
  body: { append(node) { dlg = node } },
  createElement() {
    return {
      keys: [], append(node) { this.keys.push(node) },
      setAttribute() {}, querySelector() { return {} }, remove() { dlg = undefined },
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
console.log('Visit paths: all three routes, refresh, Back, disabled storage, account changes and sign-out passed')
