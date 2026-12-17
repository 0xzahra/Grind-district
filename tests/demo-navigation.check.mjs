import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { startCityTour } from '../src/cityTour.ts'

const demo = readFileSync('public/demo.html', 'utf8')
assert.match(demo, /href="\/\?src=demo&amp;tour=zahra"/)
assert.match(demo, /href="\/\?lesson=internet&amp;src=demo&amp;guided=1"/)
assert.doesNotMatch(demo, /board|Practice decision|current-practice\.mp4|<canvas/)
assert.match(demo, /WebGL 2/)
const replay = readFileSync('public/demo/city-tour.js', 'utf8')
const guide = readFileSync('public/how-it-works.html', 'utf8')
const boot = readFileSync('src/boot.ts', 'utf8')
assert.match(guide, /href="\/\?src=guide&amp;tour=zahra"/)
assert.match(guide, /href="\/\?lesson=internet&amp;src=guide&amp;guided=1"/)
assert.match(boot, /entrySource === 'demo' \|\| entrySource === 'guide'/)
assert.match(boot, /entryUrl.searchParams.get\('guided'\) === '1'/)
assert.match(demo, /data-replay/)
assert.match(demo, /id="spot"/)
assert.doesNotMatch(demo, /<form|<input|<iframe/)
assert.doesNotMatch(replay, /fetch\(|postMessage|setItem|<form/)
const shots = [...replay.matchAll(/^    \['([a-z]+)', (?:\[([0-9,]+)\]|null),/gm)]
const chapters = ['enter','path','walk','lesson','mentor','practice','creator','proof','cv']
assert.deepEqual(shots.map(m => m[1]), chapters)
for (const [, file, box] of shots) {
  const bytes = readFileSync('public/demo/replay-' + file + '.webp')
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  if (!box) continue
  const [x,y,w,h] = box.split(',').map(Number)
  assert.ok(x >= 0 && y >= 0 && x+w <= 390 && y+h <= 844 && w > 0 && h > 0, file)
}
for (const m of guide.matchAll(/href="\/demo#([a-z]+)"/g)) assert.ok(chapters.includes(m[1]),m[1])
assert.match(guide, /Web3 experience doesn’t decide how you practise/)
assert.match(guide, /Open private role finder/)
assert.match(guide, /doesn’t upload, save or share the excerpt/)
assert.match(guide, /Minting a non-transferable copy on Base is optional/)
const howTo = JSON.parse(guide.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])
assert.equal(howTo['@graph'][0].step.length,5)
assert.match(howTo['@graph'][0].step[3].text,/Chart Lab/)
console.log('Replay passed: all game captures, in-bounds highlights, no live inputs and guide links.')
const game = readFileSync('src/main.ts', 'utf8')
assert.match(game,/if \(guidedCity\) throw new Error\('WebGL 2/)
assert.match(game,/post\.render\(\)[\s\S]*onReveal\(\)[\s\S]*startCityTour\(\{/)
assert.match(game,/guide\.observe\(pos\.x, pos\.z, frame\.lookX, frame\.lookY/)
const elements = new Map()
const buttons = [{},{},{},{}]
const root = { dataset:{}, setAttribute(){}, querySelectorAll(){return buttons}, querySelector(key){
  if (!elements.has(key)) elements.set(key, {})
  return elements.get(key)
}, remove(){} }
let guiding = false
globalThis.document = {createElement:()=>root,body:{append(){}, classList:{add(){guiding=true},remove(){guiding=false}}}}
let map = 0, lesson = 0, exits = 0
const start = touch => startCityTour({touch,x:0,z:7,openMap(){map++},openLesson(){lesson++},finish(){exits++}})
const [close, back, first, next] = buttons
const t = start(true)
assert.ok(guiding)
assert.ok(back.disabled)
assert.match(elements.get('p').textContent,/stick/)
const step = n => assert.equal(root.dataset.step,String(n))
t.observe(0,7,80,0,false); step(1)
t.observe(0,6,0,0,false); step(2)
t.observe(0,5,8,0,false); step(2)
t.observe(0,5,12,0,false); step(3)
next.onclick(); assert.equal(map,1)
t.observe(0,5,0,0,false); step(3)
t.observe(0,-39,0,0,true); step(4)
back.onclick();step(3)
first.onclick()
assert.equal(lesson,1); assert.equal(exits,1); assert.ok(!guiding)
t.stop(); assert.equal(exits,1)
start(false)
assert.match(elements.get('p').textContent,/W A S D/)
next.onclick();step(2);next.onclick();step(3);close.onclick()
assert.equal(exits,2);assert.equal(lesson,1)
console.log('Tour passed: real city launch, no illustrated substitute, walking, turning, map, arrival, shortcut and exit.')
