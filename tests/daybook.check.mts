import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {makeDaybook, daybookDate, privateDaybookSections} from '../src/daybookModel.ts'
import {makeDaybookPdf} from '../src/daybookPdf.ts'
import {SKILL_META, type Activity} from '../src/logic.ts'

const today='2026-12-18', yday='2026-12-17', ts=new Date(today+'T12:00:00').getTime()
const activity=(day:string,kind:Activity['kind'],label:string):Activity=>({id:'private-id-359',at:new Date(day+'T01:00:00').getTime(),kind,label,detail:'Secret person $987.65 walletaddress'})
const recaps=[
  {day:today,ms:184000,lessons:['internet' as const],counts:{lesson:1,nfts:5,purchase:2,interaction:11,metAgent:13}},
  {day:yday,ms:244000,lessons:['spot' as const],counts:{lesson:1,defi:7}},
]
const [current,previous]=makeDaybook(recaps,[
  activity(today,'skill','Passed '+SKILL_META.internet.title),
  activity(today,'trade','Bought $222 of something sensitive'),
  activity(today,'money','Bought $1234 from John Doe'),
  activity(today,'social','Sent message to John Doe'),
  activity(yday,'gig','Secret employer paid $987.65'),
  activity('2026-12-19','trade','Future only'),
],ts)
assert.equal(current?.day,today)
assert.equal(previous?.day,yday)
assert.equal(current?.lessonCount,1,'do not incidentally double-count a lesson')
assert.deepEqual(current?.practice,[{label:'NFTs',count:5},{label:'Trade and DeFi',count:1}])
assert.equal(current?.purchases,2,'overlapping data sources are not added together')
assert.equal(previous?.work,1)
assert.equal(daybookDate('2026-02-30'),null)
assert.equal(makeDaybook([],[],ts)[0]?.activeMs,null)
assert.deepEqual(privateDaybookSections(makeDaybook([],[],ts)[0]!),[])
const pdf=makeDaybookPdf(current!)
assert.equal(Buffer.from(pdf).toString('ascii').slice(0,8),'%PDF-1.4')
const long=makeDaybookPdf({...current!,lessons:Object.values(SKILL_META).map(x=>x.title)})
assert.match(Buffer.from(long).toString('ascii'),/\/Count [2-9]/)
const pdftext=(file:Uint8Array)=>
  spawnSync('pdftotext',['-','-'],{input:Buffer.from(file),encoding:'utf8'})
const result=pdftext(pdf)
if(!result.error) {
  assert.equal(result.status,0,result.stderr)
  assert.match(result.stdout,/18 December 2026/)
  assert.match(result.stdout,/PRIVATE DIARY/)
  assert.doesNotMatch(result.stdout,/DAYBOOK/i)
  assert.doesNotMatch(result.stdout,/17 December|987\.65|1234|John Doe|walletaddress|private-id|purchase|interaction/i)
  assert.match(pdftext(makeDaybookPdf(current!,true)).stdout,/13 agent interactions/)
  assert.match(pdftext(long).stdout,/continued/i)
  assert.match(pdftext(long).stdout,new RegExp(Object.values(SKILL_META).at(-1)!.title.replace(/[.*+?^()${}|[\]\\]/g,'\\$&'),'i'))
}
console.log('PASS Daybook model, one-day privacy, PDF structure and multi-page text')
