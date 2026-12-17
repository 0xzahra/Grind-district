import { getSave, isAccountBound, slotKey, subscribe } from './state.ts'
import { NOTE_CAP, NOTE_TITLE_LIMIT, NOTE_DETAIL_LIMIT, NOTE_SKILL_LIMIT, noteSelection, readCvNotes, reviewNote, writeCvNote, type PrivateCvNote, type NoteResult } from './privateCvNoteData.ts'
import { roleSkills, type RoleSkill } from './privateRoleFacts.ts'
import './privateCvNotes.css'

const CHANGE = 'gd:private-cv-notes'
const SUFFIX = '.privateCvNotes.v1'
const noteNames = new Map<RoleSkill,string>(roleSkills.map(s=>[s.id,s.name]))
type Scope = { owner:ReturnType<typeof getSave>; guest:boolean; slot:string; key:string }
type Panel = { scope:Scope; current:()=>boolean }
const panels = new WeakMap<HTMLElement,Panel>()
const el = <K extends keyof HTMLElementTagNameMap>(tag:K, text='', cls='') => {
  const n=document.createElement(tag)
  if (text) n.textContent=text
  if (cls) n.className=cls
  if (n instanceof HTMLButtonElement) n.type='button'
  return n
}
const currentScope = ():Scope|null => {
  try {
    const guest=!localStorage.getItem('gd.privy.userId'), owner=getSave()
    if (guest ? !localStorage.getItem('gd.guestId') || owner.signedUp || owner.username : !isAccountBound()) return null
    const slot=slotKey()
    return {owner,guest,slot,key:slot+SUFFIX}
  } catch { return null }
}
const isCurrent = (scope:Scope) => {
  const now=currentScope()
  return !!now && now.owner===scope.owner && now.slot===scope.slot
}
const read = (scope:Scope) => {
  try { return isCurrent(scope) ? readCvNotes(localStorage,scope.key) : null } catch { return null }
}
const save = (scope:Scope, original:PrivateCvNote|undefined, next:PrivateCvNote|undefined):NoteResult => {
  try { return isCurrent(scope) ? writeCvNote(localStorage,scope.key,original,next) : 'stale' } catch { return 'unavailable' }
}
const statusMessage = (state:NoteResult) => ({
  ok:'Saved on this device.',
  limit:'There are already six notes. Remove one before adding another.',
  unavailable:'This browser couldn’t save the note. Check that local storage is available.',
  stale:'The note or player changed. Close this window and open the note again.',
  invalid:'Review the title and note before saving.',
}[state])
const protect = (node:HTMLElement) => {
  node.classList.add('ph-no-capture')
  node.setAttribute('data-ph-no-capture','')
  node.setAttribute('data-clarity-mask','true')
  node.setAttribute('data-private','')
}
const key = (name:string, action:()=>void, cls='') => {
  const node=el('button',name,cls); node.onclick=action; return node
}
const noteControls = 'gd-private-cv-notes'
const livePanels = () => Array.from(document.querySelectorAll<HTMLElement>('.'+noteControls))

export function mountPrivateCvNotes(host:HTMLElement, {current=()=>true}: {current?:()=>boolean} = {}) {
  const scope=currentScope()
  host.classList.add(noteControls)
  protect(host)
  host.lang='en'
  host.dir='auto'
  host.setAttribute('role','region')
  host.setAttribute('aria-label','My private CV notes')
  if (scope) panels.set(host,{scope,current})
  paint(host)
}

function paint(host:HTMLElement, focus?:string) {
  const panel=panels.get(host)
  if (panel && (!panel.current() || !isCurrent(panel.scope))) {
    host.replaceChildren()
    return
  }
  const notes=panel && read(panel.scope)
  const heading=el('h3','My private CV notes','cn-title')
  heading.tabIndex=-1
  const explain=el('p','Add experience from outside Grind District. These self-reported notes stay in this CV view on this device. They are not verified, synced or included in a public CV, certificate or PDF.','cn-explain')
  host.replaceChildren(heading,explain)
  if (!notes || !panel) {
    host.append(el('p','Private notes aren’t available while the player or browser storage is unavailable.','cn-message'))
    return
  }
  if (panel.scope.guest) host.append(el('p','Guest notes stay with this guest on this browser when you sign into an account.','cn-explain'))
  const add=key('Add a private note',()=>{ openPrivateCvNoteEditor({opener:add}) },'cn-primary')
  add.dataset.noteKey='add'
  add.setAttribute('aria-haspopup','dialog')
  if (notes.length<NOTE_CAP) host.append(add)
  else host.append(el('p','Six notes saved. Edit or remove one to make room.','cn-message'))
  if (!notes.length) { if (focus) add.focus({preventScroll:true});return }
  const list=el('ul','','cn-list')
  for (const note of notes) {
    const item=el('li')
    const name=el('strong',note.title)
    name.dir='auto'
    item.append(el('small','Self-reported'),name)
    if (note.detail) {
      const body=el('p',note.detail)
      body.dir='auto'; item.append(body)
    }
    if (note.skills.length) {
      const skills=el('ul','','cn-tags')
      skills.setAttribute('aria-label','Self-reported skills')
      for (const skill of note.skills) skills.append(el('li',noteNames.get(skill)))
      item.append(skills)
    }
    const edit=key('Edit',()=> { if (isCurrent(panel.scope)) editNote({scope:panel.scope,opener:edit,original:note}) })
    edit.dataset.noteKey=note.id
    edit.setAttribute('aria-haspopup','dialog')
    edit.setAttribute('aria-label','Edit note: '+note.title)
    item.append(edit)
    list.append(item)
  }
  host.append(list)
  if (focus) (host.querySelector<HTMLElement>('[data-note-key="'+focus+'"]') ?? add ?? heading).focus({preventScroll:true})
}

type EditorInput = { opener?:HTMLElement; skills?:readonly RoleSkill[]; draft?:string }
export function openPrivateCvNoteEditor(input:EditorInput={}) {
  const scope=currentScope()
  if (!scope) return false
  return editNote({...input,scope})
}

function editNote({scope,original,opener,skills=[],draft=''}:EditorInput&{scope:Scope;original?:PrivateCvNote}):boolean {
  if (!isCurrent(scope) || document.querySelector('dialog.gd-cv-note[open]')) return false
  const panel=opener?.closest<HTMLElement>('.'+noteControls)
  const dlg=el('dialog','','gd-cv-note')
  const titleEl=el('h2',original?'Edit private CV note':'Draft a private CV note')
  const heading=el('div','','cn-head')
  titleEl.id='cn-dialog-title'
  dlg.setAttribute('aria-labelledby',titleEl.id)
  dlg.lang='en'
  dlg.dir='ltr'
  protect(dlg)
  dlg.addEventListener('cancel',event=>{event.preventDefault();close()})
  for (const event of ['input','beforeinput','change','paste','keydown','keyup','keypress']) dlg.addEventListener(event,e=>e.stopPropagation())
  const exit=key('Close',()=>close())
  heading.append(titleEl,exit)
  const body=el('div','','cn-body')
  const intro=el('p','Write a short experience note or select skills you already use. Only what you approve here is saved on this device. No public or verified record changes.','cn-explain')
  const newTitle=el('input')
  newTitle.id='cn-note-title'; newTitle.type='text';newTitle.maxLength=NOTE_TITLE_LIMIT
  newTitle.value=original?.title??''
  newTitle.placeholder='Example: Community workshops'
  const detail=el('textarea')
  detail.id='cn-note-detail'; detail.rows=3;detail.maxLength=NOTE_DETAIL_LIMIT
  detail.value=original?.detail??noteSelection(draft)
  detail.placeholder='Example: Organised three beginner workshops.'
  for (const field of [newTitle,detail]) {
    field.autocomplete='off';field.spellcheck=false;field.autocapitalize='off';field.dir='auto'
    field.setAttribute('autocorrect','off');protect(field)
  }
  const label = (text:string,field:HTMLInputElement|HTMLTextAreaElement) => {
    const wrapper=el('div','','cn-field')
    const tag=el('label',text);tag.htmlFor=field.id;wrapper.append(tag,field)
    return wrapper
  }
  const skillFold=el('details','','cn-skills')
  const options=el('fieldset')
  const originalOrSelected=original?.skills??skills
  const picks=new Set(originalOrSelected)
  const checkboxes:HTMLInputElement[]=[]
  options.append(el('legend','Choose up to five skills'))
  skillFold.open=!!picks.size
  skillFold.append(el('summary',picks.size?'Review selected skills':'Add self-reported skills (optional)'),options)
  const skillOrder=[...roleSkills].sort((a,b)=>Number(picks.has(b.id))-Number(picks.has(a.id)))
  for (const skill of skillOrder) {
    const label=el('label','','cn-check')
    const input=el('input');input.type='checkbox';input.value=skill.id;input.checked=picks.has(skill.id);input.autocomplete='off'
    input.onchange=()=>{
      if (input.checked) picks.add(skill.id)
      else picks.delete(skill.id)
      sync(true)
    }
    checkboxes.push(input);label.append(input,el('span',skill.name));options.append(label)
  }
  const consent=el('label','','cn-check cn-consent')
  const review=el('input');review.type='checkbox';review.autocomplete='off'
  consent.append(review,el('span','I reviewed this note. It contains no personal contacts or secrets. Save it as self-reported.'))
  const live=el('p','','cn-message');live.setAttribute('role','status')
  const actions=el('div','','cn-actions')
  const submit=key('Save on this device',commit,'cn-primary')
  let closed=false, lastFocus:string|undefined, stop=()=>{}
  review.onchange=()=>sync()
  newTitle.oninput=detail.oninput=()=>sync(true)
  const notice=el('p','Keep one short line. Leave out contact details, IDs and private links.','cn-hint')
  notice.id='cn-note-hint'
  detail.setAttribute('aria-describedby',notice.id)
  body.append(intro,label('Note title',newTitle),label('Experience in your own words',detail),notice,skillFold,consent,live)
  actions.append(submit)
  if (original) actions.append(key('Remove note',confirmRemoval))
  dlg.append(heading,body,actions)
  document.body.append(dlg)
  window.addEventListener('pagehide',close)
  window.addEventListener('storage',checkScope)
  stop=subscribe(checkScope)
  dlg.onclose=()=>close()
  dlg.showModal()
  sync()
  titleEl.tabIndex=-1
  titleEl.focus({preventScroll:true})
  return true

  function checkScope() { if (!isCurrent(scope)) close() }
  function draftNote() { return reviewNote({title:newTitle.value,detail:detail.value,skills:[...picks]}) }
  function sync(edited=false) {
    if (edited) review.checked=false
    const candidate=draftNote()
    checkboxes.forEach(x=>{ x.disabled=!x.checked && picks.size>=NOTE_SKILL_LIMIT })
    submit.disabled=!candidate.note || !review.checked
    live.textContent=(picks.size>NOTE_SKILL_LIMIT || review.checked || (edited && !!newTitle.value && !!detail.value)) ? (candidate.error??'') : ''
  }
  function commit() {
    if (closed || !review.checked || !isCurrent(scope)) return
    const candidate=draftNote()
    if (!candidate.note) { live.textContent=candidate.error;return }
    const id=original?.id??crypto.randomUUID()
    const result=save(scope,original,{id,...candidate.note})
    if (result!=='ok') { live.textContent=statusMessage(result);return }
    lastFocus=id
    close()
    window.dispatchEvent(new Event(CHANGE))
    if (panel?.isConnected) paint(panel,id)
  }
  function confirmRemoval() {
    if (!original || !isCurrent(scope) || dlg.querySelector('.cn-remove-confirm')) return
    const prompt=el('div','','cn-remove-confirm')
    const cancel=key('Keep note',()=>{ prompt.remove(); actions.querySelectorAll('button')[1]?.focus() })
    const yes=key('Remove from this device',()=>{
      if (closed || !isCurrent(scope)) return
      const result=save(scope,original,undefined)
      if (result!=='ok') {live.textContent=statusMessage(result);return}
      lastFocus='add'
      close()
      window.dispatchEvent(new Event(CHANGE))
      if (panel?.isConnected) {
        paint(panel)
        panel.querySelector<HTMLElement>('[data-note-key="add"]')?.focus({preventScroll:true})
      }
    },'cn-danger')
    prompt.append(el('p','Remove this private note from this device? Your earned record is unchanged.'),cancel,yes)
    body.append(prompt)
    cancel.focus()
  }
  function close() {
    if (closed) return
    closed=true
    newTitle.value=detail.value=draft=''
    picks.clear()
    window.removeEventListener('pagehide',close)
    window.removeEventListener('storage',checkScope)
    stop()
    if (dlg.open) dlg.close()
    dlg.remove()
    if ((!lastFocus || !panel) && opener?.isConnected && isCurrent(scope)) opener.focus({preventScroll:true})
  }
}

window.addEventListener(CHANGE,()=>livePanels().forEach(x=>paint(x)))
window.addEventListener('storage',event=>{
  if (!event.key || /^gd\.(guestId|privy\.userId|privy\.username)$/.test(event.key) || event.key.endsWith(SUFFIX)) livePanels().forEach(x=>paint(x))
})
// In-tab account changes bypass the browser's storage events. Hide the old
// player's notes if the profile is still mounted during a sign-in transition.
subscribe(()=>livePanels().forEach(host=>{
  const p=panels.get(host)
  if (p && (!p.current() || !isCurrent(p.scope))) host.replaceChildren()
}))
