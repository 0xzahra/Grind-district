// node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/signup-starter.check.ts
// Real state, grant handler and receipt. Only in-memory accounts, DOM and storage.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

const g = globalThis as any
const data = new Map<string, string>()
g.localStorage = {
  getItem: (k:string) => data.get(k) ?? null, setItem: (k:string,v:string) => data.set(k,String(v)),
  removeItem: (k:string) => data.delete(k), key: (n:number) => [...data.keys()][n] ?? null,
  get length() { return data.size },
}
const bus = new EventTarget()
g.window = g
g.addEventListener = bus.addEventListener.bind(bus)
const els = new Map<string,any>()
const insert = (node:any) => {
  assert.ok(!els.has(node.id), 'only one receipt per surface')
  els.set(node.id,node)
}
const creator = { before: insert }, wallet = { append: insert }
let inCreator = false
g.document = {
  addEventListener() {}, hidden:false,
  getElementById: (id:string) => els.get(id) ?? null,
  createElement() { return { id:'', style:{}, remove(){ els.delete(this.id) }, setAttribute(k:string,v:string){this[k]=v}, getAttribute(k:string){return this[k]}, removeAttribute(k:string){delete this[k]} } },
  querySelector: (q:string) => q === '#cc-status .cc-wal-text' ? wallet :
    q === '#login-dlg .creator-preview-host' && inCreator ? creator : null,
}
for (const id of ['cc-status', 'cc-balance']) els.set(id,g.document.createElement())
Object.assign(process.env, {
  SUPABASE_URL:'https://test.invalid', SUPABASE_SERVICE_ROLE_KEY:'fixture',
  PRIVY_APP_ID:'fixture', PRIVY_APP_SECRET:'fixture',
})
const players = ['one', 'two', 'legacy', 'offline', 'slow'].map(username => ({username, privy_user_id:'fixture-' + username}))
const grants = [{privy_user_id:'fixture-legacy', grant_id:'signup', amount:1000}]
g.fixtureDb = { from(table:string) {
  assert.ok(table === 'player_grants' || table === 'players')
  let rows:Record<string,any>[] = table === 'players' ? players : grants
  return {
    select() { return this },
    eq(key:string, value:string) { rows = rows.filter(r => r[key] === value); return this },
    in(key:string, values:string[]) { return { data:rows.filter(r => values.includes(r[key])) } },
    maybeSingle() { return { data:rows[0] ?? null } },
    upsert(row:typeof grants[number], options:unknown) {
      assert.equal(table,'player_grants')
      assert.deepEqual(options,{onConflict:'privy_user_id,grant_id',ignoreDuplicates:true})
      const fresh = !grants.some(r => r.privy_user_id === row.privy_user_id && r.grant_id === row.grant_id)
      if (fresh) grants.push(row)
      return { select: () => ({ data:fresh ? [row] : [] }) }
    },
  }
} }
const mocks:Record<string,string> = {
  '@privy-io/server-auth': 'export class PrivyClient { async verifyAuthToken(t) { if(!t.startsWith("fixture-"))throw Error(); return {userId:t} } }',
  '@supabase/supabase-js': 'export function createClient(){return globalThis.fixtureDb}',
  './login.ts':'export async function accessToken(){return globalThis.fixtureToken}',
}
registerHooks({resolve(spec, context, next) {
  return Object.hasOwn(mocks,spec) ? {url:'data:text/javascript,' + encodeURIComponent(mocks[spec]!),shortCircuit:true} : next(spec,context)
}})
const st = await import('../src/state.ts')
const {watchStarterReceipt,paintStarterReceipt} = await import('../src/starterReceipt.ts')
const {default:handler} = await import('../api/profile.ts')
async function request(token:string, id='starter') {
  let status = 0, row:any
  await handler({method:'POST',query:{op:'grant'},headers:{authorization:'Bearer ' + token},body:{id,amount:999999}}, {
    setHeader(){}, status(n:number){status=n;return {json(r:unknown){ row = r }}},
  })
  return {ok:status===200,status,json:async()=>row,row}
}
let paused:Promise<void> | undefined
g.fetch = async (url:string, opts:any) => {
  assert.equal(url,'/api/profile?op=grant')
  const id = JSON.parse(opts.body).id
  const token = opts.headers.authorization.slice(7)
  if (token === 'fixture-offline') return {ok:false,status:503,json:async()=>({})}
  if (paused) await paused
  return request(token,id)
}
const tick = () => new Promise<void>(res => setImmediate(res))
const bind = (username:string, firstClaim:boolean) => {
  g.fixtureToken = 'fixture-' + username
  data.set('gd.privy.username',username)
  st.adoptAccount(g.fixtureToken,username,undefined,firstClaim)
  bus.dispatchEvent(new Event('gd-auth-changed'))
}
const credit = () => els.get('cc-starter')?.textContent
const count = () => st.getSave().activities.filter(a => a.label === 'Starting balance').length
watchStarterReceipt()
st.loadSave('low')
assert.equal(st.getSave().ledger,0)
assert.equal(credit(),undefined)
assert.equal((await request('')).status,401)
assert.equal((await request('fixture-unclaimed')).status,404)
assert.equal(grants.length,1)

// Both paths race and retry. Reproduce the hidden-credit case when the rank wins.
bind('one',true)
await tick()
assert.equal(await st.grantSignupBonus(''),false)
assert.equal(st.getSave().ledger,1000)
assert.equal(count(),1)
assert.equal(grants.filter(r => r.privy_user_id === 'fixture-one').length,1)
assert.match(credit(),/\$1,000 in play money/)
assert.equal(els.get('cc-balance').textContent,'$1,000.00')
inCreator = true
paintStarterReceipt()
assert.equal(els.get('creator-starter').textContent,credit())
assert.equal(st.spendInGame(25,'Practice','Local test').ok,true)
st.loadSave('low')
bind('one',false)
await Promise.all(Array.from({length:5},()=>st.grantSignupBonus('')))
await tick()
assert.equal(st.getSave().ledger,975)
assert.equal(count(),1)
assert.equal((await request('fixture-one','start:shrimp')).row.fresh,false)
assert.equal((await request('fixture-one','signup')).row.fresh,false)

bind('legacy',false)
await tick()
assert.equal(st.getSave().ledger,0,'never repay old signup aliases')
assert.equal(credit(),undefined)
assert.ok(!els.has('creator-starter'))
assert.equal(els.get('cc-status').getAttribute('aria-describedby'),undefined)
bind('offline',true)
await st.grantSignupBonus('')
await tick()
assert.equal(st.getSave().ledger,0)
assert.equal(credit(),undefined)
assert.equal(count(),0)

// A slow response arrives after the creator mounts; never show a pending credit.
let release!:()=>void
paused = new Promise<void>(ok => {release=ok})
bind('slow',true)
const late = st.grantSignupBonus('')
await tick()
paintStarterReceipt()
assert.equal(credit(),undefined)
assert.ok(!els.has('creator-starter'))
release()
await late
await tick()
assert.equal(st.getSave().ledger,1000)
assert.equal(count(),1)
assert.equal(els.get('creator-starter').textContent,credit())
assert.match(credit(),/\$1,000 in play money/)

st.resetProgress()
await tick()
assert.equal(credit(),undefined)
assert.equal(await st.grantSignupBonus(''),false,'a reset cannot create a new entitlement')
assert.equal(st.getSave().ledger,0)

// Even concurrent requests with arbitrary client sums use the server's fixed amount.
const replies = await Promise.all(Array.from({length:8},()=>request('fixture-two')))
assert.equal(replies.filter(r=>r.row.fresh).length,1)
assert.equal(grants.find(r=>r.privy_user_id==='fixture-two')?.amount,1000)
bind('one',false)
await tick()
assert.equal(st.getSave().ledger,975)
assert.equal(credit(),undefined,'returning to an existing save is not a new grant')
console.log('PASS: starter grant, retries, reload, spend, ownership, legacy alias, offline and both receipt timings')
process.exit(0)
