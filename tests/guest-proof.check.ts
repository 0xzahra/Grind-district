// Presentation fixtures only. No player account, API call, token or actual award.
import assert from 'node:assert/strict'
import { register } from 'node:module'
register('data:text/javascript,' + encodeURIComponent(
  "export async function load(u,c,n){return u.endsWith('/src/career.ts')?{format:'module',source:'export const getCareer=()=>({job:null}),jobLevel=()=>0',shortCircuit:true}:u.endsWith('/src/cvProof.css')?{format:'module',source:'',shortCircuit:true}:n(u,c)}"))
const store = new Map<string, string>()
class Node {
  dataset: Record<string,string> = {}
  className = ''
  textContent = ''
  children: Node[] = []
  append(...items: Node[]) { this.children.push(...items) }
  all(): Node[] { return [this, ...this.children.flatMap(child => child.all())] }
  text() { return this.all().map((n) => n.textContent).join(' ') }
}
Object.assign(globalThis, {
  localStorage: {getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,String(v)),removeItem:(k:string)=>store.delete(k)},
  window: { setInterval: () => 0, addEventListener: () => {} },
  fetch: () => { throw new Error('CV paper must be available offline') },
})
const { getSave, accountSlot, loadSave } = await import('../src/state.ts')
const { renderCvPaper } = await import('../src/cvPaper.ts')
const { SKILL_ORDER } = await import('../src/logic.ts')
const { WORLDS } = await import('../src/worlds.ts')
Object.assign(globalThis, { document: { createElement: () => new Node() } })
const root = () => renderCvPaper() as unknown as Node
const paper = () => root().all()
const guest = getSave()
guest.username = 'guest'
const evidence = () => paper().filter(n=>n.dataset.course).map(n=>n.dataset.course)
const group = (status: string) => paper().find(n=>n.dataset.cvTopics===status)
const status = () => paper().find(n=>n.dataset.cvProgramme)?.dataset.cvProgramme
const chips = () => paper().filter(n=>n.className === 'cv-chip').map(n=>n.textContent)
const noUnrelatedSkills = () => assert.ok(!paper().some(n=>/wallet security|online safety/i.test(n.textContent)))
assert.equal(status(),'not-started')
assert.deepEqual(evidence(),[])
assert.deepEqual(chips(),[])
assert.equal(group('completed'),undefined)
assert.equal(group('in-progress'),undefined)
noUnrelatedSkills()
guest.skills.internet = {passed:true,tries:1}
assert.equal(status(),'in-progress')
assert.deepEqual(evidence(),['internet'])
assert.ok(paper().some(n=>n.textContent==='Lesson passed: What the internet is'))
assert.ok(paper().some(n=>n.textContent.includes('saved on this device')))
assert.ok(!paper().some(n=>n.textContent.includes('@guest')))
assert.ok(!paper().some(n=>n.textContent.includes('Verified')))
assert.deepEqual(chips(),['Internet basics'])
assert.match(group('in-progress')!.text(),/The Internet 1\/3 required passed/)
noUnrelatedSkills()
guest.skills.money = {passed:true,tries:1}
assert.deepEqual(evidence(),['internet','money'])
assert.equal(group('completed'),undefined)
assert.deepEqual(chips(),['Internet basics','Money basics'])
assert.match(group('in-progress')!.text(),/2\/3 required passed/)
noUnrelatedSkills()
guest.skills.webEras = {passed:true,tries:1}
assert.deepEqual(evidence(),['internet','money','webEras'])
assert.match(group('completed')!.text(),/The Internet/)
assert.equal(group('in-progress'),undefined)
assert.ok(chips().includes('Internet and Web3 fundamentals'))
noUnrelatedSkills()
// Solo elective is evidence but not required progress or a completed topic.
guest.skills.nfts = {passed:true,tries:1}
assert.match(group('in-progress')!.text(),/Layers and Uses 0\/4 required passed · 1 optional passed/)
assert.doesNotMatch(group('completed')!.text(),/Layers and Uses/)
assert.equal(evidence().filter(id=>id==='nfts').length,1)
// Required missions without the final check are not a completed topic.
for (const id of WORLDS[2]!.missions) guest.skills[id] = {passed:true,tries:1}
assert.match(group('in-progress')!.text(),/Blockchain Basics 4\/5 required passed/)
assert.doesNotMatch(group('completed')!.text(),/Blockchain Basics|Chain Builder/)
guest.skills.trilemma = {passed:true,tries:1}
assert.match(group('completed')!.text(),/Blockchain Basics Chain Builder badge/)
assert.doesNotMatch(group('in-progress')!.text(),/Blockchain Basics/)
assert.equal(status(),'in-progress')
// Keep historic Campus completion semantics when the saved final check is the only record.
guest.skills.w2Boss = {passed:true,tries:1}
assert.match(group('completed')!.text(),/The Scam That Taught Me Scam Shield badge/)
assert.ok(!evidence().includes('scams'))
for (const id of ['w4Boss','w5Boss'] as const) guest.skills[id] = {passed:true,tries:1}
assert.equal(status(),'completed')
assert.doesNotMatch(group('completed')!.text(),/Your Career/)
assert.equal(group('in-progress'),undefined)
// Full and legacy CV retains every actual pass exactly once in lesson evidence.
for (const id of SKILL_ORDER) guest.skills[id] = {passed:true,tries:1}
assert.equal(evidence().length,SKILL_ORDER.length)
assert.equal(new Set(evidence()).size,SKILL_ORDER.length)
assert.match(group('completed')!.text(),/Your Career/)
assert.ok(chips().length<=6)
assert.ok(paper().some(n=>n.textContent==='Other Campus learning'))
assert.ok(!paper().some(n=>/certificate/i.test(n.textContent)&&n.className==='cv-item'))
store.set('gd.privy.username','learner')
store.set('gd.privy.userId','fixture')
store.set(accountSlot('fixture'), JSON.stringify({ ...guest, name: 'Fixture Learner', username: 'learner', signedUp: true, startTier: 0 }))
const learner = loadSave('low')
assert.ok(paper().some(n=>n.textContent.includes('@learner')))
assert.ok(!paper().some(n=>n.textContent.includes('saved on this device')))
const before = JSON.stringify(learner)
const storage = [...store]
root()
assert.equal(JSON.stringify(learner),before)
assert.deepEqual([...store],storage)
console.log('CV grouping: only existing Campus completion criteria, optional/legacy details preserved, no false proof, offline and no save writes.')
