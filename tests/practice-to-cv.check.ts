// Local only: node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/practice-to-cv.check.ts
// Use the actual game state, quiz, practice, public CV and certificate handler.
// Only the DOM, network, identity provider and database are replaced. No hosted
// accounts, stored answers, mints or real rewards.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { randomBytes } from 'node:crypto'
import { practical, validPractice, type Attempt } from '../api/_practice.ts'
import { courseById } from '../src/courses.ts'

const data = new Map<string,string>()
const g = globalThis as any
g.localStorage = {
  getItem: (k:string) => data.get(k) ?? null,
  setItem: (k:string, v:string) => data.set(k, String(v)),
  removeItem: (k:string) => data.delete(k),
  get length() { return data.size },
  key: (n:number) => [...data.keys()][n] ?? null,
}
g.window = globalThis
g.addEventListener = () => {}
g.document = { addEventListener() {}, hidden:false }
g.fetch = async () => ({ ok:false, status:503, json:async () => ({}) })
Object.assign(process.env, {
  SUPABASE_URL:'https://local.invalid', SUPABASE_SERVICE_ROLE_KEY:'fixture',
  PRIVY_APP_ID:'fixture', PRIVY_APP_SECRET:'fixture', CERT_EXAM_KEY:randomBytes(32).toString('hex'),
})

type Row = Record<string,any>
const uid = 'fixture-id', name = 'learner'
const tables: Record<string, Row[]> = {
  players:[{ privy_user_id:uid, username:name }], cert_exam_papers:[], cert_passes:[], certificates:[],
  player_grants:[], player_progress:[], topups:[], near_topups:[], rail_topups:[],
}
g.practiceDb = { from(table:string) {
  const rows = tables[table]
  assert.ok(rows, 'Unexpected data access: ' + table)
  let matches = [...rows]
  return {
    select() { return this },
    eq(k:string,v:unknown) { matches = matches.filter(row => row[k] === v); return this },
    gte() { return {count:matches.length} },
    maybeSingle() { return {data:matches[0] ?? null} },
    get data() { return matches },
    insert(row:Row) {
      assert.equal(table,'cert_exam_papers')
      if (rows.some(r => r.paper_hash === row.paper_hash)) return {error:{code:'23505'}}
      rows.push(row)
      return {error:null}
    },
    upsert(row:Row, opts:{onConflict:string}) {
      assert.ok(['certificates','cert_passes'].includes(table))
      if (!rows.some(r => opts.onConflict.split(',').every(k => r[k] === row[k]))) rows.push(row)
      return {error:null}
    },
  }
} }
const mocks:Record<string,string> = {
  '@privy-io/server-auth': 'export class PrivyClient { async verifyAuthToken(t){ if (t !== "fixture") throw Error(); return { userId:"fixture-id" } } }',
  '@supabase/supabase-js': 'export function createClient(){ return globalThis.practiceDb }',
}
registerHooks({resolve(spec, context, next) {
  return Object.hasOwn(mocks,spec) ? {url:'data:text/javascript,' + encodeURIComponent(mocks[spec]!), shortCircuit:true} : next(spec,context)
}})
const { getSave, loadSave, submitCourse } = await import('../src/state.ts')
const { WORLD_ORDER } = await import('../src/worlds.ts')
const { heldTicket, verifyLesson } = await import('../src/certExam.ts')
const { checkTicket } = await import('../api/_certExam.ts')
const { default:handler } = await import('../api/profile.ts')
const { publicFields } = await import('../api/_publicFields.ts')
const { CERT_CV } = await import('../api/_certCourses.ts')
async function post(op:string, body:Row, authenticated=true) {
  let status = 0, j:Row = {}
  await handler({method:'POST', query:{op}, body, headers:{authorization:authenticated ? 'Bearer fixture' : ''}}, {
    setHeader() {},
    status(n:number) { status = n; return { json(value:unknown) { j = value as Row } } },
  })
  return { ok:status === 200, status, j }
}
const cv = async () => (await publicFields(g.practiceDb, uid, {skills:['unverified']}, null))?.skills
const progress = () => {
  const s = getSave()
  return [s.ledger, s.xp, s.reputation, Object.values(s.skills).filter(t => t?.passed).length]
}
assert.equal((await post('cert-exam',{course:'internet'},false)).status,401)
let practicalCount = 0, theoryCount = 0
for (const id of WORLD_ORDER) {
  data.clear()
  for (const table of ['cert_exam_papers','cert_passes','certificates','player_progress']) tables[table]!.length = 0
  loadSave('low')
  const lesson = courseById(id)!
  const picks = lesson.questions.map(q => q.answer) // synthetic quiz fixture, never printed
  assert.ok(picks.length > 0)
  const before = progress()
  let plan:Attempt | undefined
  if (practical(id)) {
    practicalCount++
    for (const invalid of [undefined,{pass:true},{units:1.5,control:true},{units:3,control:false}]) {
      assert.equal(submitCourse(id,picks,undefined,invalid as Attempt).ok,false)
      assert.deepEqual(progress(),before)
      assert.ok(!getSave().skills[id]?.passed)
    }
    plan = Array.from({length:10}, (_,i) => ({units:i+1,control:true})).find(a => validPractice(id,a))
    assert.ok(plan)
  } else theoryCount++
  assert.equal(submitCourse(id,[],undefined,plan).ok,false,'Incomplete quiz: ' + id)
  assert.deepEqual(progress(),before)
  assert.equal(submitCourse(id,picks,undefined,plan).ok,true,'First pass: ' + id)
  const earned = progress()
  assert.equal(earned[3],1)
  assert.ok(earned[2]! > before[2]!)
  assert.equal(loadSave('low').skills[id]?.passed,true,'Reload: ' + id)
  assert.deepEqual(submitCourse(id,picks,undefined,plan),{ok:false,already:true})
  assert.deepEqual(progress(),earned,'Duplicate reward: ' + id)

  // Model a synced guest save. This alone must not create public achievements.
  tables.player_progress!.push({privy_user_id:uid, save:structuredClone(getSave())})
  assert.equal((await post('cert-issue',{course:id})).status,403,'No graded result: ' + id)
  assert.deepEqual(await cv(),[])
  if (plan) {
    const denied = await verifyLesson(id,lesson.questions,picks,post)
    assert.equal(denied,false,'Practice missing: ' + id)
    assert.equal(tables.cert_passes!.length,0)
    assert.equal(tables.cert_exam_papers!.length,0,'Missing practice consumed a paper')
    assert.ok(!heldTicket(id))
  }
  let graded:Row | null = null
  const ok = await verifyLesson(id,lesson.questions,picks,async (op,body) => {
    if (op === 'cert-grade') graded = body
    return post(op,body)
  },plan)
  assert.equal(ok,true,'Shuffled grade: ' + id)
  assert.ok(graded)
  assert.equal(checkTicket(name,id,heldTicket(id)).ok,true)
  assert.equal(checkTicket('other',id,heldTicket(id)).ok,false)
  assert.equal((await post('cert-grade',graded)).status,409,'No replay: ' + id)
  assert.equal(tables.cert_passes!.length,1)
  assert.ok(CERT_CV[id])
  assert.deepEqual(await cv(),[CERT_CV[id]])
  const once = await post('cert-issue',{course:id})
  const twice = await post('cert-issue',{course:id})
  assert.equal(once.status,200,'Issue: ' + id)
  assert.ok(once.j.certId && once.j.serial)
  assert.equal(once.j.certId,twice.j.certId)
  assert.equal(tables.certificates!.length,1)
  data.set('gd.privy.userId','other-fixture')
  assert.ok(!heldTicket(id),'Pass leaked across users')
}
assert.equal(practicalCount,9)
assert.equal(theoryCount,40)
console.log('PASS 9 practical + 40 theory: local quiz, practice requirement, persistence, one-time reward, shuffled grade, public skill, certificate issuance and duplicate rejection. Identity and DB simulated; no mint.')
process.exit(0)
