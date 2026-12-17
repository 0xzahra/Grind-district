// node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/city-speech.check.mjs
// Deterministic player events: failed MP3 -> device voice -> guide dismissal.
import assert from 'node:assert/strict'
import { isSpeaking, speak, speakGuide, speechBusy, stopSpeaking, voiceFor } from '../src/speech.ts'
import { musicDucked } from '../src/music.ts'
import { coachCues } from '../src/coachCues.ts'

const line = coachCues.campus
assert.equal(voiceFor(line, {voice:'zahra'}), 'clip')
const events = []
globalThis.window = new EventTarget()
window.addEventListener('gd:voice', e => events.push([e.detail.who, e.detail.on]))
let player, device
globalThis.Audio = class {
  constructor() { player = this }
  paused = true
  networkState = 2
  NETWORK_LOADING = 2
  getAttribute() { return this.src }
  removeAttribute() { this.src = null }
  load() {}
  play() { return Promise.resolve() }
}
globalThis.SpeechSynthesisUtterance = class {}
globalThis.speechSynthesis = {
  getVoices: () => [{lang:'en-GB',name:'Libby'}],
  speak: u => { device = u; u.onstart() },
  cancel: () => { device = undefined },
}

const stop = speakGuide(line)
assert.equal(speechBusy(),true)
assert.equal(isSpeaking(),false)
assert.deepEqual(events,[])
player.onerror()
assert.ok(device)
assert.equal(musicDucked(),true)
stop()
assert.equal(device,undefined)
assert.equal(speechBusy(),false)
assert.equal(musicDucked(),false)
assert.deepEqual(events,[['zahra',true],['zahra',false]])

const dismiss = speakGuide(line)
player.onerror()
const old = device
speak('New lesson narration', {gender:'f',voice:'zahra'})
const lesson = device
assert.notEqual(lesson,old)
dismiss()
old.onend()
assert.equal(device,lesson)
assert.equal(isSpeaking(),true)
stopSpeaking()
assert.equal(speechBusy(),false)

const cancel = speakGuide(line)
const stale = player.onplaying
cancel()
assert.equal(player.src,null)
stale()
assert.equal(isSpeaking(),false)
assert.equal(speechBusy(),false)
console.log('Guide loading, device fallback, dismissal, music and lesson ownership passed')
