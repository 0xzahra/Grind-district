// In-game notifications only. Never sync private previews to the backend or
// assume which account owned old device-wide records.
import { notificationsOn } from './agent.ts'
import { currentRecapPlayer, isAccountBound, subscribe } from './state.ts'
import { notificationAction, type NotificationAction } from './notificationActions.ts'
import { legacyNotesKey,mergePublicReleaseNotes,privateNotesKey,publicNotesKey,readNotificationShelf,
  visibleNotificationNotes,writeNotificationShelf,type Note,type ReleaseNote } from './notificationShelf.ts'

export type { Note, ReleaseNote } from './notificationShelf.ts'
let render: () => void = () => {}
let followHook: (action: NotificationAction) => boolean = () => false
const changeListeners = new Set<() => void>()
const changed=()=>{render();for(const fn of changeListeners)fn()}
export function setNoteFollow(fn: (action: NotificationAction) => boolean): void { followHook = fn }

export function currentNotificationOwner(): string | null {
  try {
    const slot=currentRecapPlayer()
    // In another tab the identifying markers can change before the save binds.
    if(!slot || (localStorage.getItem('gd.privy.userId')&&!isAccountBound()))return null
    return slot
  }catch{return null}
}
export function authenticatedNotificationOwner():string|null {
  try {return isAccountBound()?currentNotificationOwner():null}catch{return null}
}
export const getNotes=():readonly Note[]=>{
  try {return visibleNotificationNotes(localStorage,currentNotificationOwner())}catch{return []}
}
export const unreadCount=():number=>{
  try {return notificationsOn()?getNotes().filter(x=>!x.read).length:0}catch{return 0}
}
export const isCurrentNotification=(note:Note)=>getNotes().some(n=>n.id===note.id&&n.title===note.title&&n.body===note.body)
export function markRead(id?: string): void {
  const owner=currentNotificationOwner()
  for(const key of [publicNotesKey,...(owner?[privateNotesKey(owner)]:[])]){
    const ns=readNotificationShelf(localStorage,key)
    let changed=false
    for(const n of ns) if((!id||n.id===id)&&!n.read){n.read=true;changed=true}
    if(changed)writeNotificationShelf(localStorage,key,ns)
  }
  changed()
}

const makeId=()=>crypto.randomUUID?.()??Math.random().toString(36).slice(2)
const recent=new Map<string,number>()
export function notify(title:string,body='',onceKey?:string,go?:string,owner=currentNotificationOwner()):void {
  if(!owner||owner!==currentNotificationOwner())return
  try {if(!notificationsOn())return}catch{return}
  const now=Date.now(), sig=owner+'|'+title+'|'+body
  if(now-(recent.get(sig)??0)<60_000)return
  recent.set(sig,now)
  if(recent.size>200)recent.delete(recent.keys().next().value!)
  if(onceKey) {
    const slotKey=owner+'.note.once.'+onceKey
    try {if(localStorage.getItem(slotKey))return;localStorage.setItem(slotKey,'1')}catch{/* optional */}
  }
  const key=privateNotesKey(owner)
  const notes=readNotificationShelf(localStorage,key)
  writeNotificationShelf(localStorage,key,[{id:makeId(),title,body,at:now,read:false,go},...notes])
  changed()
}

/** Load the game's public release file first so safe old cards keep their read
 * status. Do not publish new announcements until normal first-lesson gating. */
export function prepareReleaseNotes(releases:readonly ReleaseNote[]){
  const existing=readNotificationShelf(localStorage,publicNotesKey)
  const kept=mergePublicReleaseNotes(existing,readNotificationShelf(localStorage,legacyNotesKey),releases)
  if(JSON.stringify(existing)!==JSON.stringify(kept)){
    writeNotificationShelf(localStorage,publicNotesKey,kept);changed()
  }
}
export function publishReleaseNotes(releases:readonly ReleaseNote[]){
  try {if(!notificationsOn())return}catch{return}
  let current=readNotificationShelf(localStorage,publicNotesKey)
  for(const r of releases){
    const once='gd.note.once.'+r.id
    try {
      if(localStorage.getItem(once)||current.some(n=>n.release===r.id))continue
      localStorage.setItem(once,'1')
    }catch{/* This browser can't store dedup. */}
    current=[{id:makeId(),title:r.title,body:r.body??'',at:Date.now(),read:false,go:r.go,release:r.id},...current]
  }
  writeNotificationShelf(localStorage,publicNotesKey,current)
  changed()
}

export function mountNotifications(): void {
  // The game uses the Control Centre bell; keep the fallback badge/keyboard
  // path subject to the exact same local scope and action rules.
  const bell = document.createElement('button')
  bell.id='bell'; bell.type='button'; bell.setAttribute('aria-label','Notifications')
  bell.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Zm4 4h4"/></svg><span class="badge" hidden></span>'
  const panel=document.createElement('section')
  panel.id='inbox';panel.hidden=true;panel.setAttribute('aria-label','Notifications')
  document.body.append(bell,panel)
  const badge=bell.querySelector<HTMLElement>('.badge')!
  render=()=>{
    const unread=unreadCount()
    badge.hidden=unread===0;badge.textContent=unread>9?'9+':String(unread)
    if(panel.hidden)return
    const head=document.createElement('header')
    const title=document.createElement('h2');title.textContent='Notifications'
    const all=document.createElement('button');all.type='button';all.textContent='Mark all read';all.onclick=()=>markRead()
    head.append(title,all)
    const list=document.createElement('ol')
    for(const n of getNotes()){
      const row=document.createElement('li');row.className=n.read?'read':'unread'
      const key=document.createElement('button');key.type='button'
      const label=document.createElement('strong');label.textContent=n.title
      const body=document.createElement('span');body.textContent=n.body
      const action=notificationAction(n)
      key.append(label,body)
      if(action){const go=document.createElement('span');go.textContent=action.label;key.append(go)}
      key.onclick=()=>{
        if(!isCurrentNotification(n)){render();return}
        markRead(n.id)
        if(action&&followHook(action))panel.hidden=true
      }
      row.append(key);list.append(row)
    }
    if(!list.childElementCount){const e=document.createElement('li');e.textContent='Nothing yet.';list.append(e)}
    panel.replaceChildren(head,list)
  }
  let visibleOwner=currentNotificationOwner()
  const updateOwner=()=>{
    const next=currentNotificationOwner()
    if(next===visibleOwner)return
    visibleOwner=next;changed()
  }
  subscribe(updateOwner)
  window.addEventListener('storage',e=>{
    if(e.key===null||['gd.privy.userId','gd.privy.username','gd.guestId'].includes(e.key))updateOwner()
  })
  window.addEventListener('gd:account-appearance',updateOwner)
  window.addEventListener('gd-auth-changed',updateOwner)
  bell.onclick=()=>{panel.hidden=!panel.hidden;render()}
  render()
}

export function onNotesChange(fn:()=>void):void{changeListeners.add(fn)}
