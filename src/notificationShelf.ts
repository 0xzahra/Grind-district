/** Local-only notifications. Old unsorted storage is never written or treated
 * as belonging to a player. Only exact known public announcement copy is imported. */
export type Note = { id: string; title: string; body: string; at: number; read: boolean; go?: string; release?: string }
export type ReleaseNote = { id: string; title: string; body?: string; go?: string; push?: boolean }
export const legacyNotesKey='gd.notes.v1'
export const publicNotesKey='gd.notes.public.v2'
export const privateNotesKey=(slot:string)=>slot+'.notifications.v2'
type StoragePort=Pick<Storage,'getItem'|'setItem'>
const MAX=50
export function readNotificationShelf(store:StoragePort,key:string):Note[] {
  try {
    const raw:unknown=JSON.parse(store.getItem(key)??'[]')
    if(Array.isArray(raw))return raw.filter((n):n is Note=>
      n&&typeof n.id==='string'&&typeof n.title==='string'&&typeof n.body==='string'&&
      typeof n.read==='boolean'&&Number.isFinite(n.at)).slice(0,MAX)
  }catch{/* Storage may be off. */}
  return []
}
export function writeNotificationShelf(store:StoragePort,key:string,notes:readonly Note[]) {
  try {store.setItem(key,JSON.stringify(notes.slice(0,MAX)))}catch{/* No persistence in private mode. */}
}
export function mergePublicReleaseNotes(saved: Note[], legacy: readonly Note[], releases: readonly ReleaseNote[]): Note[] {
  const map=new Map(releases.map(r=>[r.id,r]))
  const copy=new Map(releases.map(r=>[r.title+'\u0000'+(r.body??''),r]))
  const notes=new Map<string,Note>()
  for(const n of saved){
    const r=n.release&&map.get(n.release)
    if(r)notes.set(r.id,{...n,title:r.title,body:r.body??'',go:r.go})
  }
  for(const n of legacy){
    const r=copy.get(n.title+'\u0000'+n.body)
    if(!r||notes.has(r.id))continue
    // Never carry a destination or any unknown metadata out of the unscoped store.
    notes.set(r.id,{id:n.id,title:r.title,body:r.body??'',at:n.at,read:n.read,release:r.id,go:r.go})
  }
  return [...notes.values()].sort((a,b)=>b.at-a.at).slice(0,MAX)
}
export function visibleNotificationNotes(store:StoragePort,slot:string|null): Note[] {
  const publicNotes=readNotificationShelf(store,publicNotesKey).filter(n=>!!n.release)
  const personal=slot?readNotificationShelf(store,privateNotesKey(slot)):[]
  return [...publicNotes,...personal].sort((a,b)=>b.at-a.at).slice(0,MAX)
}
