import assert from 'node:assert/strict'
import { planScheduledEvent, EventEligibilityError } from './scheduled-event.ts'
import { EVENT_WEEK, schedule } from '../../src/events.ts'
const H=3_600_000
for(let day=1;day<=7;day++) {
 const midnight=Date.UTC(2027,0,day)
 for(const e of EVENT_WEEK[new Date(midnight).getUTCDay()]!) {
  const id='2027-01-'+String(day).padStart(2,'0')+'-'+e.kind
  const start=midnight+e.hour*H-H
  const a=planScheduledEvent('did:privy:player1',id,start)
  assert.equal(a.amountCents,e.xp*100);assert.equal(a.reputation,e.rep)
  assert.equal(a.startsAt,start)
  assert.equal(planScheduledEvent('did:privy:player1',id,start-2*H).proofId,a.proofId)
  assert.equal(planScheduledEvent('did:privy:player1',id,start+H).proofId,a.proofId)
  assert.notEqual(planScheduledEvent('did:privy:player2',id,start).proofId,a.proofId)
  for(const t of [start-2*H-1,start+H+1])
   assert.throws(()=>planScheduledEvent('did:privy:player1',id,t),(e:unknown)=>e instanceof EventEligibilityError&&e.code==='event_closed')
 }
}
for(const id of ['2027-02-30-AMA','2027-01-01-unknown','2027-13-01-AMA','2027-01-01-Panel','../2027-01-01-AMA'])
 assert.throws(()=>planScheduledEvent('player',id,Date.UTC(2027,0,1)))
assert.throws(()=>planScheduledEvent('', '2027-01-01-AMA',0))
assert.throws(()=>planScheduledEvent('player','2027-01-01-AMA',NaN))
// Existing shared catalogue remains usable by the client; its local-time view is not authority.
assert.ok(schedule(new Date(2027,0,1,12),5).length>0)
console.log('Scheduled event verifier: seven days, boundaries, identity isolation, invalid dates passed')
