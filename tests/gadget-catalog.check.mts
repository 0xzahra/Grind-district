import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdir,readFile } from 'node:fs/promises'
import sharp from 'sharp'
import { GADGET_CATALOG } from '../src/gadgetCatalogIds.ts'
import { DRONES, VEHICLES } from '../src/logic.ts'

const directory = 'public/assets/gadget-catalog/v1'
const gadgets=[...DRONES,...VEHICLES.filter(x=>['phone','laptop','accessory'].includes(x.kind))]
assert.deepEqual(GADGET_CATALOG, gadgets.map(x=>x.id))
assert.deepEqual((await readdir(directory)).sort(),gadgets.map(x=>x.id+'.webp').sort())
const hashes = new Set<string>()
let bytes=0
for (const {id} of gadgets) {
  const file=await readFile(directory+'/'+id+'.webp')
  const meta=await sharp(file).metadata()
  assert.equal(meta.format,'webp')
  assert.equal(meta.width,640)
  assert.equal(meta.height,320)
  assert.ok(file.length < 24_000,id)
  hashes.add(createHash('sha256').update(file).digest('hex'))
  bytes+=file.length
}
assert.equal(hashes.size,gadgets.length)
assert.ok(bytes<200_000)
console.log('PASS distinct, bounded 640×320 catalog for all Gadget IDs:', gadgets.length, 'images,',bytes,'bytes')
