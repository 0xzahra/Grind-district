import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {notificationAction} from '../src/notificationActions.ts'

assert.deepEqual(notificationAction({title:'A clearer Chart Lab'}),{go:'tool:chart-lab',label:'Open Chart Lab'})
assert.deepEqual(notificationAction({title:'Find your pictures in My cards'}),{go:'profile:cards',label:'Open My cards'})
assert.deepEqual(notificationAction({title:'Later copy',release:'u1218-chart-lab-reading'}),{go:'tool:chart-lab',label:'Open Chart Lab'})
assert.equal(notificationAction({title:'My private history',go:'profile:daybook'})?.label,'Open Daybook')
assert.equal(notificationAction({title:'A tidier city stats card'}),null)
assert.equal(notificationAction({title:'Go straight to the harbour'})?.go,'panel:cruise')
assert.equal(notificationAction({title:'Streak',go:'streak'})?.go,'note:streak')
assert.equal(notificationAction({title:'Chat',go:'dm:some.player_1'})?.go,'dm:some.player_1')
for(const go of ['http://example.invalid','/another-page','/api/messages','reload','profile:other','tool:other','place:Unknown','panel:anything','invite:other','dm:more/segments','panel:toString']){
  assert.equal(notificationAction({title:'A regular notice',go}),null,go)
}
const updates=JSON.parse(readFileSync(new URL('../public/updates.json',import.meta.url),'utf8')).updates
assert.equal(new Set(updates.map((u:{id:string})=>u.id)).size,updates.length)
for(const u of updates.filter((u:{go?:string})=>u.go)) assert.ok(notificationAction(u),u.id+' unexpected action '+u.go)
for(const id of ['u1218-chart-lab-reading','u1218-profile-my-cards']) {
  assert.equal(updates.find((u:{id:string})=>u.id===id)?.push,false)
}
console.log('PASS notification destinations, pre-existing notes, private thread and invalid metadata')
