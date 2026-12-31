import assert from 'node:assert/strict'
import {installResaleShelf,hasResaleShelf,resaleShelfView,removeResaleShelf,type ResaleShelf} from '../../src/resaleShelf.ts'
const mod=process.env.LINKEDOM_MODULE;if(!mod)throw Error('LINKEDOM_MODULE required')
const {parseHTML}=await import(mod)
const {document}=parseHTML('<html><body></body></html>')
Object.assign(globalThis,{document})
let sold=0,reopened=0
const first:ResaleShelf={quotes:()=>[{id:'receipt',sku:'makeup:kit',credit:500}],label:s=>s,refresh:async()=>{},sell:async id=>{assert.equal(id,'receipt');sold++}}
const second:ResaleShelf={...first}
assert.equal(hasResaleShelf(),false)
installResaleShelf(first)
const root=resaleShelfView(()=>reopened++)
const click=(text:string)=>{
 const b=[...root.querySelectorAll('button')].find(x=>x.textContent===text);assert(b);b.onclick?.()
}
assert.match(root.textContent??'',/\$5.00/)
click('Review sale');assert.equal(sold,0)
click('Cancel');assert.equal(sold,0)
click('Review sale');click('Confirm sale')
await Promise.resolve();await Promise.resolve()
assert.equal(sold,1);assert.equal(reopened,1)
installResaleShelf(second);removeResaleShelf(first);assert.equal(hasResaleShelf(),true)
removeResaleShelf(second);assert.equal(hasResaleShelf(),false)
console.log('PASS resale quote display, explicit confirmation, cancellation and binding cleanup')
