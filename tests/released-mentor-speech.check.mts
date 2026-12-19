import assert from 'node:assert/strict'

const stored = new Map([['gd.lang', 'ha'], ['gd.music', 'off']])
Object.defineProperty(globalThis, 'localStorage', {configurable:true,value:{
  getItem: (key:string)=>stored.get(key)??null,
  setItem: (key:string,value:string)=>stored.set(key,value),
}})
const scope=new EventTarget()
const documentMock=Object.assign(new EventTarget(),{hidden:false,querySelector:()=>null})
Object.assign(globalThis,{window:scope,document:documentMock,matchMedia:()=>({matches:false})})
const speakEvents=new EventTarget()
let voices=[{lang:'ha-NG',name:'Local Hausa',localService:true},{lang:'en-GB',name:'Remote English',localService:false}]
type Spoken={text:string; voice?:{lang:string;name:string};lang?:string;onend?:()=>void}
class Utterance {text:string;constructor(text:string){this.text=text}}
let heard:Spoken|undefined
Object.assign(globalThis,{SpeechSynthesisUtterance:Utterance,speechSynthesis:Object.assign(speakEvents,{
  getVoices:()=>voices,speak:(u:Spoken)=>{heard=u},cancel:()=>{},
})})
const {t,isEnglish}=await import('../src/i18n.ts')
const {speak,voiceFor,voiceForLesson,stopSpeaking}=await import('../src/speech.ts')
assert.equal(isEnglish(),false)
const authored='Learn digital skills in a 3D city.'
const ha=t(authored)
assert.notEqual(ha,authored)
speak(ha)
assert.equal(heard?.text,ha)
assert.equal(heard?.voice?.lang,'ha-NG','the existing Hausa speaker still uses the installed matching voice')
stopSpeaking()
voices=voices.slice(1)
speakEvents.dispatchEvent(new Event('voiceschanged'))
speak(ha)
assert.equal(heard?.text,authored,'the existing legacy path still falls back to the English source')
assert.equal(heard?.voice?.lang,'en-GB')
assert.equal(voiceFor(ha),'device','existing city and Playground callers retain their established fallback')
assert.equal(voiceForLesson(ha,{localLang:'ha-NG'}),'none','only an explicit quiz request enforces local-only voice')
stopSpeaking()
console.log('PASS legacy Hausa voice and English fallback, with opt-in local-only quiz routing')
