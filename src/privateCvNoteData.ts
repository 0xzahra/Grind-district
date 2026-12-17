import { maskCvContacts, roleSkills, type RoleSkill } from './privateRoleFacts.ts'

export type NoteInput = { title:string; detail:string; skills:readonly RoleSkill[] }
export type PrivateCvNote = { id:string; title:string; detail:string; skills:RoleSkill[] }
export const NOTE_CAP = 6
export const NOTE_TITLE_LIMIT = 64
export const NOTE_DETAIL_LIMIT = 220
export const NOTE_SKILL_LIMIT = 5

const validSkills = new Set<string>(roleSkills.map(x => x.id))
const idPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
const secretLike = /(?:\b0x[0-9a-f]{40,}\b|-----BEGIN [^-]+-----|\b(?:seed phrase|private key)\s*:)/i
// Input is intentionally short and single-line. Contact masking here is only
// a local lint; never save the original, a redaction map, or the source file.
const clean = (s:string) => s.normalize('NFC').trim().replace(/\s+/gu,' ')
const disallowed = (s:string) => maskCvContacts(s) !== s || secretLike.test(s)
  || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\r\n\u2028\u2029]/u.test(s)
export const noteSelection = (selected:string) => {
  const s = selected.trim()
  return s.length>0 && s.length<=NOTE_DETAIL_LIMIT && !disallowed(s) ? clean(s) : ''
}

export function reviewNote(input:NoteInput): { note:Omit<PrivateCvNote,'id'>; error?:never }|{ error:string; note?:never } {
  const title=clean(input.title), detail=clean(input.detail)
  const skills=[...new Set(input.skills)].filter(x=>validSkills.has(x))
  if (!title || title.length>NOTE_TITLE_LIMIT) return { error:'Add a title of up to 64 characters.' }
  if (detail.length>NOTE_DETAIL_LIMIT || disallowed(input.title.trim()) || disallowed(input.detail.trim())) {
    return { error:'Use one short line without contact details, links or secrets.' }
  }
  if (skills.length>NOTE_SKILL_LIMIT) return { error:'Choose up to five skills for this note.' }
  if (!detail && !skills.length) return { error:'Add one line about your experience or choose a skill.' }
  return { note:{title,detail,skills} }
}

type Store = Pick<Storage,'getItem'|'setItem'|'removeItem'>
export function readCvNotes(storage:Store, key:string): PrivateCvNote[] | null {
  try {
    const raw=storage.getItem(key)
    if (raw === null) return []
    if (raw.length>NOTE_CAP*1600) return null
    const data:unknown=JSON.parse(raw)
    if (!Array.isArray(data) || data.length>NOTE_CAP) return null
    const seen=new Set<string>()
    const notes:PrivateCvNote[]=[]
    for (const item of data) {
      if (!item || typeof item.id!=='string' || !idPattern.test(item.id) || seen.has(item.id)
        || typeof item.title!=='string' || typeof item.detail!=='string' || !Array.isArray(item.skills)) return null
      const checked=reviewNote({title:item.title,detail:item.detail,skills:item.skills})
      if (!checked.note) return null
      seen.add(item.id)
      notes.push({id:item.id,...checked.note})
    }
    return notes
  } catch { return null }
}

export type NoteResult = 'ok'|'limit'|'unavailable'|'stale'|'invalid'
export function writeCvNote(storage:Store,key:string,original:PrivateCvNote|undefined,next:PrivateCvNote|undefined):NoteResult {
  const list=readCvNotes(storage,key)
  if (!list) return 'unavailable'
  const originalAt=original ? list.findIndex(x=>x.id===original.id) : -1
  if (original && (originalAt<0 || JSON.stringify(list[originalAt])!==JSON.stringify(original))) return 'stale'
  if (next) {
    const checked=reviewNote(next)
    if (!idPattern.test(next.id) || !checked.note || (original && original.id!==next.id)) return 'invalid'
    const safe={id:next.id,...checked.note}
    if (originalAt>=0) list.splice(originalAt,1,safe)
    else {
      if (list.length>=NOTE_CAP) return 'limit'
      if (list.some(row=>row.id===next.id)) return 'stale'
      list.unshift(safe)
    }
  } else if (originalAt>=0) list.splice(originalAt,1)
  else return 'invalid'
  try {
    if (!list.length) storage.removeItem(key)
    else storage.setItem(key, JSON.stringify(list))
    return 'ok'
  } catch { return 'unavailable' }
}
