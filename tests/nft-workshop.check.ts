// Run from project root: node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/nft-workshop.check.ts
import assert from 'node:assert/strict'
import { creatorReceipt, creatorSteps, mintCost } from '../src/nftWorkshopModel.ts'
import { filmFor, readingFor } from '../src/studio.ts'
import { COURSES } from '../src/courses.ts'
import { practical } from '../api/_practice.ts'

const film = filmFor('nfts')!
assert.equal(film.course, 'nfts')
assert.ok(practical('nfts'))
assert.deepEqual(film.checks, COURSES.find(c => c.id === 'nfts')!.questions)
assert.deepEqual(film.anchors, [2, 4, 6])
assert.ok(film.beats.some(beat => beat.ha && beat.yo))
const links = readingFor('nfts').map(([, url]) => url)
assert.ok(links.some(url => url.startsWith('https://0xzahra.medium.com/')))
assert.ok(links.includes('https://eips.ethereum.org/EIPS/eip-721'))
assert.ok(links.includes('https://docs.ipfs.tech/concepts/persistence/'))
assert.ok(links.includes('https://eips.ethereum.org/EIPS/eip-2981'))
assert.ok(readingFor('internet').every(([, url]) => !links.includes(url)))
assert.equal(creatorSteps.length, 4)
for (const step of creatorSteps) {
  assert.equal(step.options.filter(option => option.ready).length, 1)
  assert.ok(step.options.every(option => option.label && option.detail && option.note))
  assert.ok(step.more && step.technical)
}
const [rights, storage, mint, listing] = creatorSteps
assert.match(rights.options.find(o => o.ready)!.note, /does not get copyright/i)
assert.match(storage.options.find(o => o.ready)!.note, /Pinning/)
assert.match(storage.technical, /CID/)
assert.match(storage.technical, /tokenURI/)
assert.match(mint.options.find(o => o.ready)!.detail, /2 practice credits/)
assert.ok(!mint.options.find(o => o.label.includes('Approve all'))!.ready)
assert.ok(!mint.options.find(o => o.label.includes('· B ·'))!.ready)
assert.ok(!listing.options.find(o => o.label.includes('blue chip'))!.ready)
assert.equal(mintCost, 2)
for (let ask = 1; ask <= 40; ask++) {
  assert.deepEqual(creatorReceipt(ask, false), {received: 0, fee: 0, net: -2, owner: 'Artist'})
  assert.deepEqual(creatorReceipt(ask, true), {received: ask, fee: ask / 20, net: (95 * ask - 200) / 100, owner: 'Collector'})
}
for (const invalid of [-1, 0, 41, 1.5, NaN, Infinity]) assert.throws(() => creatorReceipt(invalid, true), RangeError)
console.log('PASS NFT workshop: 4 decisions, 80 possible outcomes, 6 invalid prices, references and unchanged practical assessment.')
