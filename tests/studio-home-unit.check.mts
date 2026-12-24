import assert from 'node:assert/strict'
import {homeUnit} from '../src/houses.ts'
assert.equal(homeUnit('guest'),null)
assert.equal(homeUnit(''),null)
assert.equal(homeUnit('bad/handle'),null)
const a=homeUnit('sample_owner')!,b=homeUnit('other_owner')!
assert.match(a.number,/^[1-9][0-9]{0,2}$/)
assert.ok(Number(a.number)>=1 && Number(a.number)<=999)
assert.equal(a.key,'house:sample_owner')
assert.equal(a.label,'Unit '+a.number+' · @sample_owner')
assert.deepEqual(homeUnit('Sample_Owner'),a)
assert.notEqual(a.key,b.key)
assert.notEqual(homeUnit('sample_owner','duplex')!.key,a.key)
console.log('PASS home unit references are stable, account/room-kind scoped, guest-safe and use public handle only')
