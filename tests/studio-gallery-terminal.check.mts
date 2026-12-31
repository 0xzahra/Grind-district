import assert from 'node:assert/strict'
import * as THREE from 'three'
import { galleryTerminalCopy,paintGalleryTerminal,addGalleryTerminal } from '../src/studioGalleryTerminal.ts'
const lines:string[]=[]
const g={fillRect(){},beginPath(){},arc(){},fill(){},fillText(s:string){lines.push(s)}} as unknown as CanvasRenderingContext2D
for(const kind of ['chains','memes'] as const) {
 lines.length=0
 paintGalleryTerminal(g,kind)
 const c=galleryTerminalCopy(kind)
 assert.ok(lines.includes(c.title))
 for(const name of c.entries)assert.ok(lines.includes(name))
 assert.ok(lines.includes(c.action))
 assert.ok(!lines.some(s=>/buy|payment|price/i.test(s)))
}
const original=globalThis.document
Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({width:0,height:0,getContext:()=>g})}})
const room=new THREE.Group(),unit=addGalleryTerminal(room,'chains')
assert.equal(unit.parent,room)
assert.ok(unit.position.x>.5&&unit.position.x<1.5)
assert.equal(unit.position.y,1.05)
assert.ok(unit.children.length===3 && unit.children[2]!.children.length===3)
Object.defineProperty(globalThis,'document',{configurable:true,value:original})
console.log('Studio gallery monitor: both catalog labels and counter mounting passed')
