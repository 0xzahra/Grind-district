// Presentation fixtures only. No player account, API call, token or actual award.
import assert from 'node:assert/strict'
import { register } from 'node:module'
// Isolate the paper from unrelated live career UI and its calendar, audio and WebGL dependencies.
register('data:text/javascript,' + encodeURIComponent(
  "export async function load(u,c,n){return u.endsWith('/src/career.ts')?{format:'module',source:'export const getCareer=()=>({job:null}),jobLevel=()=>0',shortCircuit:true}:n(u,c)}"))
const store = new Map<string, string>()
class Node {
  dataset: Record<string,string> = {}
  textContent = ''
  children: Node[] = []
  append(...items: Node[]) { this.children.push(...items) }
  all(): Node[] { return [this, ...this.children.flatMap(child => child.all())] }
}
Object.assign(globalThis, {
  localStorage: {getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,String(v)),removeItem:(k:string)=>store.delete(k)},
  fetch: () => { throw new Error('CV paper must be available offline') },
})
const { getSave } = await import('../src/state.ts')
const { renderCvPaper } = await import('../src/cvPaper.ts')
Object.assign(globalThis, { document: { createElement: () => new Node() } })
const paper = () => (renderCvPaper() as unknown as Node).all()
const guest = getSave()
guest.username = 'guest'
const first = () => paper().filter(n=>n.dataset.course==='internet')
assert.equal(first().length,0)
guest.skills.internet = {passed:true,tries:1}
assert.equal(first().length,1)
assert.ok(first()[0]!.all().some(n=>n.textContent.includes('Guest completion')))
assert.ok(!paper().some(n=>n.textContent.includes('@guest')))
assert.ok(!paper().some(n=>n.textContent.includes('Verified')))
store.set('gd.privy.username','learner')
store.set('gd.privy.userId','fixture')
guest.username = 'learner'
assert.ok(paper().some(n=>n.textContent.includes('@learner')))
assert.ok(!paper().some(n=>n.textContent.includes('Guest completion')))
assert.equal(first().length,1)
console.log('Guest proof: first course once on paper; no phantom @guest handle, unearned verification or network.')
