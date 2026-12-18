import assert from 'node:assert/strict'
import { legacyNotesKey, mergePublicReleaseNotes, privateNotesKey, publicNotesKey, readNotificationShelf,
  visibleNotificationNotes, writeNotificationShelf } from '../src/notificationShelf.ts'

const data=new Map<string,string>()
const store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)}}
const published=[{id:'u1218-good',title:'A public update',body:'Public contents',go:'tool:chart-lab'}]
const note=(id:string,title:string,body:string,read=false)=>({id,title,body,at:100,read})
const genuine={...note('old','A public update','Public contents',true),go:'https://example.invalid/'}
const dm=note('old-private','Message from @private','Private preview')
const spoof={...note('spoof','A public update','Another private preview'),release:'u1218-good'}
writeNotificationShelf(store,legacyNotesKey,[dm,spoof,genuine])
const original=data.get(legacyNotesKey)
assert.deepEqual(visibleNotificationNotes(store,null),[])
const publicNotes=mergePublicReleaseNotes([],readNotificationShelf(store,legacyNotesKey),published)
assert.deepEqual(publicNotes,[{...genuine,go:'tool:chart-lab',release:'u1218-good'}])
writeNotificationShelf(store,publicNotesKey,publicNotes)
const guest='gd.save.v1.guest-fictional-guest'
const userA='gd.save.v1.privy-fictional-account-A'
const userB='gd.save.v1.privy-fictional-account-B'
const guestNote=note('guest','Guest activity','Only for the guest')
const aNote=note('a','Message from @player-A','Only for account A')
const bNote=note('b','Message from @player-B','Only for account B')
writeNotificationShelf(store,privateNotesKey(guest),[guestNote])
writeNotificationShelf(store,privateNotesKey(userA),[aNote])
writeNotificationShelf(store,privateNotesKey(userB),[bNote])
const visible=(owner:string|null)=>visibleNotificationNotes(store,owner).map(n=>n.id).sort()
assert.deepEqual(visible(userA),['a','old'])
assert.deepEqual(visible(userB),['b','old'])
assert.deepEqual(visible(null),['old']) // mismatched, stale or pending login
assert.deepEqual(visible(guest),['guest','old'])
assert.deepEqual(visible(userA),['a','old'])
assert.equal(data.get(legacyNotesKey),original)
assert.equal(mergePublicReleaseNotes(publicNotes,readNotificationShelf(store,legacyNotesKey),published).length,1)
console.log('PASS notification scopes: trusted public only, untouched legacy DM/handles, isolated guest and signed-in slots, fail closed while unbound')
