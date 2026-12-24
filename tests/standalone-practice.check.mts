import assert from 'node:assert/strict'
import { createStandaloneTracker, standalonePracticeProps, summarizeStandalonePractice, type StandalonePracticeRow } from '../src/standalonePracticeModel.ts'
import { publicEventProps } from '../api/_stats.ts'
const events:Array<{name:string;props:Record<string,unknown>}> = []
const t=createStandaloneTracker((name,props)=>events.push({name,props}))
assert.equal(t.complete('chart'),false)
assert.equal(t.start('not-a-lab'),false)
assert.equal(t.start('chart'),true);assert.equal(t.start('chart'),false)
assert.equal(t.complete('chart'),true);assert.equal(t.complete('chart'),false)
assert.equal(t.start('agents'),true);assert.equal(t.complete('agents'),true)
assert.deepEqual(events[0],{name:'practice_start',props:{lab:'chart',course:'spot'}})
assert.equal(events.length,4)
assert.deepEqual(publicEventProps('practice_complete',{lab:'chart',course:'malicious',email:'private@example.com',wallet:'secret',answer:'private'}),{lab:'chart',course:'spot'})
assert.deepEqual(publicEventProps('practice_start',{lab:'unknown',course:'spot'}),{})
assert.deepEqual(publicEventProps('practice_start',{course:'risk',email:'secret'}),{course:'risk'})
assert.equal(standalonePracticeProps('__proto__'),null)
const row=(name:string,anon_id:string,lab:string,second:number):StandalonePracticeRow=>({name,anon_id,session_id:'session',props:standalonePracticeProps(lab)!,created_at:new Date(Date.UTC(2026,11,24,10,0,second)).toISOString()})
const step=(anon_id:string,s:string,second:number):StandalonePracticeRow=>({name:'step',anon_id,session_id:'session',props:{step:s},created_at:new Date(Date.UTC(2026,11,24,10,0,second)).toISOString()})
const x=summarizeStandalonePractice([row('practice_start','a','chart',2),row('practice_start','a','chart',3),row('practice_complete','a','chart',4),row('practice_complete','a','chart',5),row('practice_complete','b','agents',1),row('practice_start','b','agents',6),row('practice_start','c','wallets',2),row('practice_complete','c','wallets',3)],[step('a','lesson_complete',1),step('a','cv_seen',7),step('c','lesson_complete',4),step('c','cv_seen',1)])
assert.equal(x.started,3);assert.equal(x.completed,2);assert.equal(x.lessonBeforePractice,1);assert.equal(x.cvAfterPractice,1);assert.equal(x.byLab.find(r=>r.lab==='agents')?.completed,0)
assert.equal(summarizeStandalonePractice([],[]).trackedSince,null)
assert(!JSON.stringify(x).includes('private@example.com'))
console.log('PASS standalone practice: start before complete, session dedup, anonymous counts, strict payload and ordered journey')

import {notificationTarget} from '../src/notificationTarget.ts'
const origin='https://www.grinddistrict.app/'
assert.equal(notificationTarget('/?alert=balance',origin),'balance')
assert.equal(notificationTarget('/?alert=party',origin),'invite:phone')
assert.equal(notificationTarget('/?dm=sample_player',origin),'dm:sample_player')
assert.equal(notificationTarget('https://outside.example/?alert=balance',origin),null)
assert.equal(notificationTarget('/?alert=reload',origin),null)
assert.equal(notificationTarget('/api/profile?alert=balance',origin),null)
console.log('PASS phone notification routing: balance, party, DM, same-origin and allowlist')
