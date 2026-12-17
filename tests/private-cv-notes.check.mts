import assert from 'node:assert/strict'
import { NOTE_CAP, noteSelection, readCvNotes, reviewNote, writeCvNote, type PrivateCvNote } from '../src/privateCvNoteData.ts'

const body=new Map<string,string>()
const storage={
  getItem:(k:string)=>body.get(k)??null,
  setItem:(k:string,v:string)=>{body.set(k,v)},
  removeItem:(k:string)=>{body.delete(k)},
}
const id=(i:number)=>'fcae176a-734b-41b5-b0c6-'+i.toString(16).padStart(12,'0')
const make=(i:number):PrivateCvNote=>({id:id(i),title:'Stage '+i,detail:'Taught a few workshops.',skills:['teach']})
const a='player-a.privateCvNotes.v1', b='player-b.privateCvNotes.v1'
assert.equal(noteSelection(' Reviewed selected line. '),'Reviewed selected line.')
for (const bad of ['a\nb','https://trusted.example/path','ada@example.invalid','0x'+'a'.repeat(40),'+234 800 000 0000','SEED PHRASE: invented','a'.repeat(221)]) assert.equal(noteSelection(bad),'')
assert.ok(reviewNote({title:'Project',detail:'',skills:[]}).error)
assert.equal(reviewNote({title:'· Kano  workshop ',detail:'  Ḅeginner lesson ',skills:['teach','teach']}).note?.title,'· Kano workshop')
assert.equal(readCvNotes(storage,a)?.length,0)
assert.equal(writeCvNote(storage,a,undefined,make(0)),'ok')
assert.equal(readCvNotes(storage,b)?.length,0)
assert.equal(writeCvNote(storage,b,make(0),undefined),'stale')
assert.equal(writeCvNote(storage,a,make(0),{...make(0),title:'Updated'}),'ok')
assert.equal(writeCvNote(storage,a,make(0),{...make(0),title:'Outdated'}),'stale')
assert.equal(writeCvNote(storage,a,make(0),undefined),'stale')
assert.equal(readCvNotes(storage,a)?.[0].title,'Updated')
for(let n=1;n<NOTE_CAP;n++) assert.equal(writeCvNote(storage,a,undefined,make(n)),'ok')
assert.equal(writeCvNote(storage,a,undefined,make(NOTE_CAP)),'limit')
assert.equal(writeCvNote(storage,b,undefined,{...make(2),detail:'other@example.invalid'}),'invalid')
assert.equal(writeCvNote(storage,b,undefined,make(9)),'ok')
assert.equal(writeCvNote(storage,b,make(9),undefined),'ok')
assert.ok(!body.has(b))
assert.equal(readCvNotes(storage,a)?.length,NOTE_CAP)
storage.setItem('invalid','{"exfil":"PRIVATE"}')
assert.equal(readCvNotes(storage,'invalid'),null)
assert.equal(writeCvNote(storage,'invalid',undefined,make(2)),'unavailable')
assert.equal(storage.getItem('invalid'),'{"exfil":"PRIVATE"}')
const blocked={getItem:()=>null,setItem:()=>{throw new Error('no storage')},removeItem:()=>{throw new Error('no storage')}}
assert.equal(writeCvNote(blocked,b,undefined,make(9)),'unavailable')
console.log('PASS approved note normalization, safe snippet only, distinct player keys, stale saves/deletes, six-note cap, storage failure and actual erase')
