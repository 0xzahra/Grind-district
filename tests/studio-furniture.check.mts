import assert from 'node:assert/strict'
import { studioBench, studioPlanter } from '../src/studioFurniture.ts'
for (const [len, depth, top] of [[1.35, .48, .51], [1.6, .42, .49]]) {
  const { timber, frame } = studioBench(len!, depth!, top!)
  const t = timber.boundingBox!, f = frame.boundingBox!
  assert.ok(Math.abs(t.max.x - len! / 2) < 1e-5, 'same width as the original bench')
  assert.ok(t.min.y > top! - .056 && t.min.y < top! - .054, 'same seat height')
  assert.ok(t.max.z <= depth! / 2 && t.min.z >= -depth! / 2, 'slats stay inside the bench footprint')
  assert.ok(f.min.y >= -1e-5 && f.max.y < 1, 'solid feet and low arm rests')
  assert.ok(frame.index!.count < 700 && timber.index!.count < 400, 'one static batched geometry for each material')
}
const planter = studioPlanter()
assert.ok(Math.abs(planter.boundingBox!.max.x - .45) < 1e-5)
assert.ok(Math.abs(planter.boundingBox!.max.y - .545) < 1e-5)
assert.ok(planter.index!.count < 800)
console.log('Studio furniture: unchanged bench footprints and seat heights; low-complexity reusable meshes.')
