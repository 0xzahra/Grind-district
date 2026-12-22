import { filmFor } from '../src/studio.ts'
import { LIFE } from '../src/lifeLessons.ts'
import { WORLD_ORDER } from '../src/worlds.ts'
import { film as marketing } from '../src/marketing/course.ts'
import { questionLine,quizPrompt } from '../src/mentorLines.ts'
import { clipKey } from '../src/speech.ts'
import { ZAHRA_CLIPS } from '../src/zahraVoice.ts'
import fs from 'node:fs'
const ids=[...new Set([...WORLD_ORDER,...LIFE.map(x=>x.id),'challenge','marketing'])]
const rows=ids.flatMap(id=>{const f=id==='marketing'?marketing:filmFor(id);if(!f)return [];return f.beats.map((b,i)=>{const key=clipKey(b.text);return {id,title:f.title,clip:i+1,key,text:b.text,kind:'watch',listed:ZAHRA_CLIPS.has(key),file:fs.existsSync(`public/assets/voice/zahra/${key}.mp3`)}})})
const quiz=ids.flatMap(id=>{const f=id==='marketing'?marketing:filmFor(id);if(!f)return [];return f.checks.map((q,i)=>{const text=questionLine({prompt:quizPrompt(q.prompt),choices:q.choices}),key=clipKey(text);return {id,clip:i+1,kind:'quiz',key,text,listed:ZAHRA_CLIPS.has(key),file:fs.existsSync(`public/assets/voice/zahra/${key}.mp3`)}})})
const priority=(id:string)=>id==='tradeFoundations'?0:id.startsWith('trade')?1:id==='spotTrading'?2:id==='walletBasics'?3:id==='marketing'?4:5
const queue=[...rows,...quiz].filter(x=>!x.listed||!x.file).sort((a,b)=>priority(a.id)-priority(b.id)||Number(a.kind==='quiz')-Number(b.kind==='quiz'))
const unique=[...new Map(queue.map(x=>[x.key,x])).values()]
console.log(JSON.stringify({rows,quiz,queue:unique}))
