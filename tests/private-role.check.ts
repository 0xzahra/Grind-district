import assert from 'node:assert/strict'
import { detectRoleSkills, maskCvContacts, readPlainCv, suggestRoleRoutes } from '../src/privateRoleFacts.ts'

const raw = 'I taught workshops and worked on SQL dashboards. Email analyst@sample.invalid; call +234 800 000 0001 or visit https://sample.invalid/research.'
const redacted = maskCvContacts(raw)
assert.match(redacted, /\[contact removed\].*\[number removed\].*\[link removed\]/)
assert.ok(!redacted.includes('sample.invalid') && !redacted.includes('+234'))
assert.deepEqual([...detectRoleSkills('I used SQL and did code review.').entries()], [['data','sql'],['test','code review']])
assert.equal(detectRoleSkills('A biography with no task words.').size,0)
assert.equal(detectRoleSkills('sqlserver is a single word').has('data'),false)
assert.equal(detectRoleSkills('Personal details only: street address, age, ethnicity, religion and health.').size,0)
assert.deepEqual(suggestRoleRoutes(new Set()),[])
assert.equal(suggestRoleRoutes(new Set(['data','research']))[0]?.id,'researcher')
assert.deepEqual(suggestRoleRoutes(new Set(['teach','support']))[0]?.matches,['teach','support'])
assert.equal(await readPlainCv(new File([redacted],'skills.txt',{type:'text/plain'})),redacted)
let read = false
await assert.rejects(readPlainCv({name:'resume.pdf',size:100,type:'application/pdf',arrayBuffer:async()=>{read=true;return new ArrayBuffer(0)}}),/PDF/)
await assert.rejects(readPlainCv({name:'skills.txt',size:20_000,type:'text/plain',arrayBuffer:async()=>{read=true;return new ArrayBuffer(0)}}),/16 KB/)
assert.equal(read,false,'reject unsupported or oversized files before opening content')
await assert.rejects(readPlainCv(new File(['%PDF-1.4'],'renamed.txt')),/not plain text/)
await assert.rejects(readPlainCv(new File(['\u0000binary'],'renamed.txt')),/not plain text/)
await assert.rejects(readPlainCv(new File([new Uint8Array([0xff,0xfe,0xd8])],'weird.txt')),/UTF-8/)
await assert.rejects(readPlainCv(new File(['x'.repeat(8001)],'long.txt')),/8,000/)
console.log('PASS contact masking, explicit skill words, overlap-only matches, plain UTF-8 limits and rejected document bytes')
