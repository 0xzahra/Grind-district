import assert from 'node:assert/strict'
import {cardRows} from '../src/dayCardSummary.ts'
import {SKILL_META,type Activity} from '../src/logic.ts'
const now = new Date(2026,11,19,12).getTime()
const activity=(kind:Activity['kind'],label:string,delta=-1):Activity=>({kind,label,at:now+delta,detail:'private names and amounts never appear in image',id:'private-id'})
const data={today:120000,week:0,all:0,lessons:['internet' as const],counts:{lesson:1,risk:2,purchase:3,interaction:4}}
const activityLog=[
  activity('social','Visited a private destination'),
  activity('skill','Joined workshop: private name'),
  activity('gig','Completed a private job'),
  activity('trade','Practice trade'),
  activity('money','Bought tokens for $250.00'),
  activity('social','Contacted a private account'),
  activity('social','Visited last night',-86400000),
  activity('social','Visited in the future',1),
  activity('skill','Passed '+SKILL_META.internet.title),
]
assert.deepEqual(cardRows(data,activityLog,false,now),['1 lesson completed','✓ '+SKILL_META.internet.title,'1 city visit','1 workshop joined','1 work activity','Trading practice ×2'])
assert.deepEqual(cardRows(data,activityLog,true,now).slice(-2),['3 in-game purchases','4 player interactions'])
const earlier={...data,counts:{},lessons:[]}
assert.deepEqual(cardRows(earlier,activityLog,false,now),['1 lesson completed','✓ '+SKILL_META.internet.title,'Trading practice ×1','1 city visit','1 workshop joined','1 work activity'])
assert(!/private|250|last night|future/.test(cardRows(data,activityLog,true,now).join(' ')))
console.log('PASS merged card visits/workshops/work, legacy lesson fallback, safe same-day activity and opted-in counts')
