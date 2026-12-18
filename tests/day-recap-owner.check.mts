// Main-route scope, reload and activity integration. In-memory fixtures only, no network.
import assert from 'node:assert/strict'
import { createSave, SAVE_KEY } from '../src/logic.ts'
import { courseById } from '../src/courses.ts'
import { beginRecap, snapshot, recapScope, recapStamp, recapRows, noteRecap, readScreenTime, localDayKey } from '../src/dayRecap.ts'
import { adoptAccount, buyWant, currentRecapPlayer, getSave, loadSave, readRobot, resetProgress, saveNow, setBody, setName, signUp, submitCourse, trade } from '../src/state.ts'
import { track } from '../src/track.ts'

// Keep the scope integration fixture deterministic: a real player may accrue new milliseconds immediately
// after reset; elapsed-time arithmetic is tested separately with a deliberately stepped clock.
const fixtureTime = Date.now()
Date.now = () => fixtureTime
const memory = new Map<string,string>()
const events = new EventTarget()
const intervalCallbacks: Array<()=>void> = []
const browser = Object.assign(events, {setInterval:(fn:()=>void)=>intervalCallbacks.push(fn), setTimeout:()=>0})
const location = { pathname:'/', search:'', hostname:'localhost', href:'http://localhost/' }
let requested = 0
Object.assign(globalThis, {
  window: browser,
  document: {hasFocus:()=>true,visibilityState:'visible',addEventListener:()=>undefined},
  location,
  localStorage: {
    get length(){ return memory.size },
    key:(i:number)=>[...memory.keys()][i]??null,
    setItem:(k:string,v:string)=>{memory.set(k,String(v))},
    getItem:(k:string)=>memory.get(k)??null,
    removeItem:(k:string)=>memory.delete(k),
  },
  fetch: async()=>{requested++;throw Error('network unavailable in recap check')},
})
const guest='gd.save.v1.guest-screen-one', other='gd.save.v1.guest-screen-two', account='gd.save.v1.privy-recap-owner'
localStorage.setItem('gd.guestId','screen-one')
const game = {...createSave(new Date(),{graphics:'low'}), ledger:190, body:'zuri' as const}
game.activities.push({id:'before-recap',at:Date.now(),kind:'money',label:'Bought private legacy item',detail:'Internal amount 76543'})
localStorage.setItem(guest,JSON.stringify(game))
assert.equal(loadSave('low').body, game.body)
const autosave = intervalCallbacks[0]!
assert.equal(typeof autosave,'function')
beginRecap(currentRecapPlayer)
assert.equal(currentRecapPlayer(),guest)
assert.deepEqual(recapRows(snapshot(),true),[],'no old activity, label, or amount is imported')
const currentDay = localDayKey(fixtureTime)
const previousWeek = new Date(fixtureTime)
previousWeek.setDate(previousWeek.getDate() - ((previousWeek.getDay() + 6) % 7) - 1)
const previousDay = localDayKey(previousWeek.getTime())
const clockBook = (minutes: number, old: number) => JSON.stringify({
  all: (minutes + old)*60_000,
  through: fixtureTime,
  days: {
    [currentDay]: { ms:minutes*60_000, counts:{}, legacyText:'private canary' },
    [previousDay]: { ms:old*60_000, counts:{} },
  },
})
localStorage.setItem('gd.day.v1',clockBook(3000,200))
localStorage.setItem('gd.day.v1.'+other,clockBook(999,321))
localStorage.setItem('gd.day.v1.'+guest,clockBook(7,3))
const beforeScreenRead = [...memory]
assert.deepEqual(readScreenTime(),{today:420000,week:420000,all:600000},'today and Monday week exclude last week, all time includes it')
assert.deepEqual([...memory],beforeScreenRead,'opening Screen time must not persist or flush anything')

const internet=courseById('internet')!
assert(internet)
assert(submitCourse('internet',internet.questions.map(q=>q.answer)).ok)
assert.equal(submitCourse('internet',internet.questions.map(q=>q.answer)).ok,false)
assert(buyWant('Synthetic private item and amount',5).ok)
assert(trade('unit','buy',.25,false).ok)
assert.equal(readRobot().already,false);assert.equal(readRobot().already,true)
track('practice_complete',{course:'wallet',private:'DO NOT RECORD'})
track('practice_start',{course:'contracts'})
assert.deepEqual(recapRows(snapshot()),['1 lesson completed','✓ What the internet is','Trading practice ×1','Wallets practice ×1'])
assert.deepEqual(recapRows(snapshot(),true),['1 lesson completed','✓ What the internet is','Trading practice ×1','Wallets practice ×1','1 in-game purchase','1 agent interaction'])
assert.doesNotMatch(JSON.stringify(snapshot()),/legacy item|76543|DO NOT RECORD|private item/)
setBody('zuri')
const ledger = getSave().ledger + 7
getSave().ledger = ledger
autosave()
assert.equal(loadSave('low').body,'zuri')
assert.equal(getSave().ledger,ledger,'scheduled guest autosave preserves current-owner changes')
assert.equal(recapRows(snapshot(),true).length,6,'normal guest reload preserves its own recap')
const oldGuestRecap=recapScope()

// A cross-tab switch invalidates reads immediately and cannot copy the old avatar through autosave.
localStorage.setItem('gd.guestId','screen-two')
assert.equal(currentRecapPlayer(),null)
assert.equal(readScreenTime(),null,'do not show totals from a detached guest/account marker')
autosave()
assert.equal(localStorage.getItem(other),null,'do not write guest one into guest two')
assert.deepEqual(snapshot().counts,{})
assert.notEqual(loadSave('low').body,'zuri','do not copy another scoped guest through the legacy slot')
assert(signUp('Locally named guest','','player').ok)
assert.equal(currentRecapPlayer(),other,'a verified local named avatar is still a guest')
noteRecap('wallet')
autosave()
assert.equal(loadSave('low').username,'guest')
assert.equal(getSave().name,'Locally named guest')
assert.equal(currentRecapPlayer(),other)
assert.deepEqual(snapshot().counts,{wallet:1},'same named guest retains only their own recap')

// Normal guest-to-signed-in flow: auth markers first, then adopt the verified account save.
localStorage.setItem('gd.guestId','screen-one')
assert.equal(loadSave('low').body,'zuri')
const previousGuestClock = localStorage.getItem('gd.day.v1.'+guest)
localStorage.setItem('gd.privy.userId','recap-owner')
localStorage.setItem('gd.privy.username','sample_owner')
assert.equal(currentRecapPlayer(),null)
assert.equal(readScreenTime(),null,'do not show totals from a detached guest/account marker')
autosave()
saveNow()
assert.equal(localStorage.getItem(account),null,'do not autosave a guest into the signed-in slot')
const signed = {...createSave(new Date(),{graphics:'low'}),username:'sample_owner',signedUp:true,name:'Synthetic Account',ledger:320}
assert.equal(adoptAccount('recap-owner','sample_owner',signed),'server')
assert.equal(currentRecapPlayer(),account)
assert.deepEqual(readScreenTime(),{today:0,week:0,all:0},'the authenticated owner cannot see the earlier guest time')
localStorage.setItem('gd.day.v1.'+account,clockBook(12,60))
assert.deepEqual(readScreenTime(),{today:720000,week:720000,all:4320000},'verified account reads only its existing local totals')
noteRecap('interaction',oldGuestRecap)
assert.deepEqual(snapshot().counts,{},'never carry the guest recap into a verified signed-in account')
assert(setName('Account save continuity').ok)
noteRecap('wallet')
getSave().name='Account autosave name'
autosave()
assert.equal(loadSave('low').name,'Account autosave name')
assert.equal(getSave().username,'sample_owner')
assert.deepEqual(readScreenTime(),{today:720000,week:720000,all:4320000},'ordinary same-account reload preserves recorded time')
assert.equal(currentRecapPlayer(),account)
assert.deepEqual(snapshot().counts,{wallet:1})
const scope = recapScope(), prior = recapStamp(scope)
resetProgress()
assert.equal(currentRecapPlayer(),account,'same owner remains active after reset')
assert.notEqual(recapStamp(scope),prior,'same owner reset invalidates stale preview actions')
assert.equal(snapshot().all,0)
assert.deepEqual(readScreenTime(),{today:0,week:0,all:0},'own reset clears the visible time without touching other slots')
assert.equal(localStorage.getItem('gd.day.v1.'+guest),previousGuestClock,'reset never overwrites another guest slot')
assert.deepEqual(snapshot().counts,{})
assert(JSON.parse(localStorage.getItem(guest)!).skills.internet.passed,'account reset cannot delete guest progress')
assert(localStorage.getItem(SAVE_KEY),'existing legacy mirror behavior stays intact for the active owner')
// Same account, newer reset from another tab. This tab must not export stale history or autosave over it.
getSave().name = 'Stale marker must not return'
const freshAccount = {...getSave(),name:'Externally reset account',activities:[]}
localStorage.setItem(account,JSON.stringify(freshAccount))
localStorage.setItem(scope+'.reset','another-tab-hydration-marker')
assert.equal(currentRecapPlayer(),null,'a fresh panel on a stale tab still fails closed')
assert.equal(readScreenTime(),null,'a remote same-slot reset hides stale screen time until reload')
autosave()
assert.equal(JSON.parse(localStorage.getItem(account)!).name,'Externally reset account')
assert.equal(loadSave('low').name,'Externally reset account')
assert.equal(currentRecapPlayer(),account,'reload hydrates and re-enables the correct owner')

// First sign-in on a stale guest tab may not migrate a pre-reset copy of somebody's history.
localStorage.removeItem('gd.privy.userId')
localStorage.removeItem('gd.privy.username')
localStorage.setItem('gd.guestId','stale-first-claim')
const staleGuestSlot='gd.save.v1.guest-stale-first-claim'
const staleGuest={...createSave(new Date(),{graphics:'low'}),ledger:80}
staleGuest.activities.push({id:'pre-reset-event',at:Date.now(),kind:'social',label:'Old visit before reset',detail:''})
localStorage.setItem(staleGuestSlot,JSON.stringify(staleGuest))
loadSave('low')
assert.equal(currentRecapPlayer(),staleGuestSlot)
localStorage.setItem('gd.day.v1.'+staleGuestSlot+'.reset','saved-by-other-tab')
localStorage.setItem(staleGuestSlot,JSON.stringify(createSave(new Date(),{graphics:'low'})))
localStorage.setItem('gd.privy.username','first_claim')
assert.equal(adoptAccount('new-first-claim','first_claim'),'fresh')
assert(!getSave().activities.some(a=>a.id==='pre-reset-event'),'stale pre-reset guest history cannot be transferred on first sign-in')
assert.equal(requested,0,'recap and all fixture activity stayed local')
console.log('PASS main recap scope: real completions and play-money events, no backfill, guest and account autosave/reload, guest sign-in isolation, same-owner reset')
