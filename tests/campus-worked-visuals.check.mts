import assert from 'node:assert/strict'
import { createCanvas } from '@napi-rs/canvas'
import { drawWorkedCutaway, cutawayDescription, describeCutaway } from '../src/campusWorkedVisuals.ts'
import { filmFor } from '../src/studio.ts'
const sample = [
 ['tradeFoundations','book'],['tradeLabRisk','size'],['tradeLabRisk','expectancy'],
 ['tradeLabRisk','drawdown'],['tradeAdvancedPatterns','diamond'],['tradeSmcStructure','sweep'],
 ['tradeSmcZones','gap'],['wallets','ledger'],['wallets','custody'],['wallets','storage'],['airdrops','approval'],
 ['agents','agentLoop'],['building','previewFlow'],['aiEvidence','evidence'],['aiReview','reviewRubric'],['aiReview','rankExample'],['aiAgentReview','agentAudit'],['ethics','sponsor'],['temperament','energy'],
] as const
for (const [lesson, visual] of sample) {
 const f=filmFor(lesson)!
 assert.ok(f.beats.some(b=>b.cutaway===visual),lesson+': '+visual)
 assert.ok(cutawayDescription[visual].length>50)
 const ctx=createCanvas(720,540).getContext('2d')
 drawWorkedCutaway(ctx as unknown as CanvasRenderingContext2D,visual,2.3)
 assert.equal(ctx.getImageData(10,10,1,1).data[3],255)
}
const diamond=filmFor('tradeAdvancedPatterns')!.beats.filter(x=>x.cutaway==='diamond')
assert.deepEqual(diamond.map(x=>x.cutawayStage),[1,undefined], 'show the first wick before later bars')
assert.ok(!describeCutaway('diamond',1).includes('99'), 'do not reveal later bars to screen readers')
assert.ok(filmFor('tradeCandles')!.beats.some(b=>b.campusChart==='replay'))
assert.ok(filmFor('scams')!.beats.every(b=>!b.cutaway))
console.log('PASS authored Trading, Wallet and Airdrop cutaways, draw paths and no earlier quiz changes.')
