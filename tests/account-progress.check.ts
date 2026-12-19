import assert from 'node:assert/strict'

let device = new Map<string, string>()
const storage = {
  getItem: (k: string) => device.get(k) ?? null,
  setItem: (k: string, v: string) => device.set(k, v),
  removeItem: (k: string) => device.delete(k),
}
const events = new EventTarget()
Object.assign(globalThis, {
  localStorage: storage,
  window: Object.assign(events, { setTimeout, clearTimeout, setInterval }),
  document: Object.assign(new EventTarget(), { hidden: false }),
})
let puts = 0
let wantConflict = false
let apiRevision: string | null = null
let apiSave: Record<string, any> | null = null
let holder: ((res: Response) => void) | undefined
let hold = false
let checked = 0
let lastHeaders = ''
const alpha = { userId: 'did:privy:test-alpha', username: 'alpha_demo' }
const beta = { userId: 'did:privy:test-beta', username: 'beta_demo' }
Object.assign(globalThis, {
  fetch: async (url: string, init: RequestInit = {}) => {
    if (url === '/api/profile?op=grant') return Response.json({ fresh: false })
    if (url !== '/api/profile?op=progress') return Response.json({})
    puts++
    lastHeaders = new Headers(init.headers).get('authorization') || ''
    const j = JSON.parse(String(init.body))
    if (hold) return new Promise<Response>(resolve => { holder = resolve })
    assert.equal(j.expectedRevision, apiRevision)
    if (wantConflict) return Response.json({ error: 'newer save' }, { status: 409 })
    apiSave = j.save
    apiRevision = 'fixture-revision-' + puts
    return Response.json({ ok: true, saveRevision: apiRevision })
  },
})
const { bindProgress, finishAvatar, hasCachedProgress, isProgressReady, progressNotice, recoveryCopy, syncAccountProgress } = await import(process.cwd() + '/src/accountProgress.ts')
const st = await import(process.cwd() + '/src/state.ts')
const mo = await import(process.cwd() + '/src/morph.ts')
const logic = await import(process.cwd() + '/src/logic.ts')

st.loadSave('low')
const first = bindProgress({ ...alpha, created: true, saveRevision: null }, { token: 'local-fixture-a' }, true)
assert.equal(first?.needsAvatar, true)
assert.equal(isProgressReady(), false)
assert.equal(await syncAccountProgress(true), false)
st.setBody('zuri'); mo.setMorph({ hair: 0x2a1a12 })
assert.equal(puts, 0)
assert.equal(await finishAvatar(), true)
assert.equal(apiSave?.body, 'zuri')
assert.equal(apiSave?.extras.morph.hair, 0x2a1a12)
assert.equal(lastHeaders, 'Bearer local-fixture-a')
checked++

st.getSave().skills.internet = { passed: true, tries: 1 }; st.saveNow()
assert.equal(await syncAccountProgress(true), true)
const saved = structuredClone(apiSave)
const revision = apiRevision
const chrome = device
device = new Map()
st.loadSave('low')
assert.equal(hasCachedProgress(alpha.userId), false)
const clean = bindProgress({ ...alpha, save: saved, saveRevision: revision }, { token: 'local-fixture-a' })
assert.equal(clean?.needsAvatar, false)
assert.equal(st.getSave().body, 'zuri')
assert.equal(st.getSave().skills.internet?.passed, true)
assert.equal(mo.getMorph().hair, 0x2a1a12)
assert.equal(puts, 2)
assert.equal(await syncAccountProgress(true), true)
assert.equal(puts, 2, 'an unchanged save does not advance the shared revision')
checked++

device = chrome
const slot = st.accountSlot(alpha.userId)
const localBefore = device.get(slot)
assert.equal(bindProgress({ ...alpha, saveRevision: apiRevision, save: null }, { token: 'local-fixture-a' }), null)
assert.equal(device.get(slot), localBefore)
assert.equal(puts, 2)
checked++

const v1 = { ...logic.createSave(), username: alpha.username, signedUp: true, body: 'player' }
device.delete(slot + '.cloud')
const legacy = JSON.parse(localBefore ?? '{}'); legacy.body = 'zuri'; legacy.skills.internet = { passed: true, tries: 1 }
device.set(slot, JSON.stringify(legacy))
apiRevision = 'fixture-legacy-rev'
const r = bindProgress({ ...alpha, saveRevision: apiRevision, save: v1 }, { token: 'local-fixture-a' })
assert.equal(r?.needsAvatar, false)
assert.equal(st.getSave().body, 'player')
assert.equal((recoveryCopy() as Record<string, any>).body, 'zuri')
assert.equal((recoveryCopy() as Record<string, any>).skills.internet.passed, true)
assert.match(progressNotice(), /local copy is kept/)
assert.equal(puts, 2)
checked++

st.setBody('zuri')
wantConflict = true
assert.equal(await syncAccountProgress(true), false)
assert.equal(puts, 3)
assert.equal(await syncAccountProgress(true), false)
assert.equal(puts, 3)
assert.match(progressNotice(), /newer account save/)
assert.equal(JSON.parse(device.get(slot) ?? '{}').body, 'zuri')
checked++

// Another tab can replace localStorage markers while this page still holds A's state.
storage.setItem('gd.privy.userId', beta.userId); storage.setItem('gd.privy.username', beta.username)
st.saveNow()
assert.equal(device.get(st.accountSlot(beta.userId)), undefined)
assert.equal(await syncAccountProgress(true), false)
assert.equal(puts, 3)
checked++

// A response to A arriving after B has bound must not advance B's revision or write A into B's slot.
device = new Map()
wantConflict = false; apiRevision = revision
assert.equal(bindProgress({ ...alpha, saveRevision: revision, save: saved }, { token: 'local-fixture-a' })?.needsAvatar, false)
st.setBody('player') // An authored edit, not an unchanged forced flush.
hold = true
const inFlight = syncAccountProgress(true)
assert.equal(lastHeaders, 'Bearer local-fixture-a')
apiRevision = 'fixture-b'
const b = { ...logic.createSave(), signedUp: true, username: beta.username, body: 'player' }
assert.equal(bindProgress({ ...beta, saveRevision: apiRevision, save: b }, { token: 'local-fixture-b' })?.needsAvatar, false)
assert.ok(holder, 'the authored change is in flight')
holder(Response.json({ ok: true, saveRevision: 'fixture-old-a' }))
assert.equal(await inFlight, false)
assert.equal(JSON.parse(device.get(st.accountSlot(beta.userId) + '.cloud') ?? '{}').revision, 'fixture-b')
assert.equal(st.getSave().body, 'player')
assert.equal(mo.getMorph().hair, null)
checked++

// A verified existing username on a fresh browser is not evidence of new account creation.
device = new Map()
st.loadSave('low')
const guestBefore = JSON.stringify([...device])
const writesBefore = puts
assert.equal(bindProgress({ ...alpha, saveRevision: null }, {token:'local-fixture-a'}, true), null)
assert.equal(JSON.stringify([...device]), guestBefore)
assert.equal(await syncAccountProgress(true), false)
assert.equal(puts,writesBefore)
assert.match(progressNotice(), /original browser/)
checked++

// Interrupted first setup can resume on its original browser, not a sibling's.
assert.equal(bindProgress({ ...alpha, created:true, saveRevision:null }, {token:'local-fixture-a'}, true)?.needsAvatar,true)
assert.equal(bindProgress({ ...alpha, saveRevision:null }, {token:'local-fixture-a'})?.needsAvatar,true)
assert.equal(hasCachedProgress(alpha.userId),false,'unfinished setup is not a completed offline save')
device.set(slot+'.cloud', JSON.stringify({revision:'previous',ready:true,dirty:true}))
const accountBefore = device.get(slot)
assert.equal(bindProgress({ ...alpha, saveRevision:null }, {token:'local-fixture-a'}),null)
assert.equal(device.get(slot),accountBefore)
assert.equal(hasCachedProgress(alpha.userId),true)
device.set('gd.privy.username',beta.username)
assert.equal(hasCachedProgress(alpha.userId),false,'mismatched cached handle')
device.set('gd.privy.userId',beta.userId)
assert.equal(hasCachedProgress(alpha.userId),false,'another identity owns the active browser')
assert.equal(bindProgress({ ...beta, saveRevision:'new',save:saved },{token:'local-fixture-b'}),null)
assert.equal(puts,writesBefore)
checked++
// Exercise the same preflight as Continue. A rejected credential/another identity
// may not use the last player's cached avatar. Only loss of service can use an own ready cache.
const {prepareAccountProgress} = await import(process.cwd() + '/src/login.ts')
device.set('gd.privy.userId',alpha.userId)
device.set('gd.privy.username',alpha.username)
const token = async () => 'synthetic-owner-token'
const getResponse = (status:number,body:object) => {
  globalThis.fetch = async (input,init) => {
    assert.equal(input, '/api/claim-username')
    assert.equal(new Headers(init?.headers).get('authorization'),'Bearer synthetic-owner-token')
    return Response.json(body,{status})
  }
}
getResponse(200,{...beta,save:b,saveRevision:'fixture-b'})
assert.equal(await prepareAccountProgress(token),'verify')
getResponse(403,{error:'sign in again'})
assert.equal(await prepareAccountProgress(token),'verify')
getResponse(200,{...alpha,save:null,saveRevision:null})
assert.equal(await prepareAccountProgress(token),'verify')
getResponse(503,{error:'unavailable'})
assert.equal(await prepareAccountProgress(token),'local')
assert.equal(await syncAccountProgress(true),false)
checked++
console.log('PASS', checked, 'account avatar and progress, fresh browser, no default upload, local recovery, conflict, tab ownership')
process.exit(0)
