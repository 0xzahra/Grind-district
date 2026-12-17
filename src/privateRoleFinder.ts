import type { SkillId } from './logic.ts'
import { getSave } from './state.ts'
import { noteSelection } from './privateCvNoteData.ts'
import { detectRoleSkills, EXCERPT_LIMIT, maskCvContacts, readPlainCv, roleSkills, suggestRoleRoutes, type RoleSkill, type SuggestedRole } from './privateRoleFacts.ts'
import './privateRoleFinder.css'

type Route = { name:string; what:string; lesson?:SkillId; lessonLabel?:string }
type Options = { describe:(id:SuggestedRole)=>Route|undefined; start:(lesson:SkillId)=>void; opener?:HTMLElement }

const el = <K extends keyof HTMLElementTagNameMap>(tag:K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (cls) node.className = cls
  if (node instanceof HTMLButtonElement) node.type = 'button'
  return node
}

/** Private scratch space: no fetch, service worker message, tracker, saved state or CV export. */
export function openPrivateRoleFinder(options:Options): void {
  if (document.querySelector('dialog.gd-role-finder[open]')) return
  const opener = options.opener ?? document.activeElement
  const owner = getSave()
  const dlg = el('dialog','','gd-role-finder ph-no-capture')
  dlg.lang = 'en'
  dlg.dir = 'ltr'
  dlg.setAttribute('aria-label','Private role finder')
  dlg.setAttribute('data-ph-no-capture','')
  dlg.setAttribute('data-clarity-mask','true')
  for (const event of ['keydown','keypress','keyup','input','change','paste','beforeinput']) {
    dlg.addEventListener(event,e => e.stopPropagation())
  }
  const head = el('div','','rf-head')
  const title = el('div')
  title.append(el('small','Builders Hub · Device only'),el('strong','Private role finder'))
  const close = el('button','Close','rf-quiet')
  close.onclick = () => dlg.close()
  head.append(title,close)
  const body = el('div','','rf-body')
  const footer = el('p','The excerpt and suggestions aren’t saved or uploaded. Only a separate note you approve stays on this device.','rf-foot')
  dlg.append(head,body,footer)
  let detected = new Map<RoleSkill,string>()
  const checked = new Set<RoleSkill>()
  let revision = 0
  let reading: AbortController | undefined
  const stopReading = () => { reading?.abort(); reading = undefined }
  let fields: { excerpt:HTMLTextAreaElement; file:HTMLInputElement } | undefined
  let lesson: SkillId | undefined
  let stopDraftWatch = () => {}
  const clearPreview = () => {
    stopDraftWatch();stopDraftWatch=()=>{}
    ++revision
    stopReading()
    if (fields) {
      fields.excerpt.value = ''
      fields.file.value = ''
      fields = undefined
    }
  }
  const dispose = () => {
    clearPreview()
    detected.clear()
    checked.clear()
  }
  const gone = () => { dispose(); if (dlg.open) dlg.close() }
  dlg.onclose = () => {
    window.removeEventListener('pagehide',gone)
    dispose()
    dlg.remove()
    if (lesson) options.start(lesson)
    else if (opener instanceof HTMLElement && opener.isConnected) opener.focus({preventScroll:true})
  }
  function begin(step:string, title:string, detail:string) {
    const h = el('h2',title)
    h.tabIndex = -1
    body.replaceChildren(el('small',step,'rf-step'),h,el('p',detail,'rf-detail'))
    body.scrollTop = 0
    if (dlg.open) h.focus({preventScroll:true})
    return h
  }
  async function draftNote(button:HTMLButtonElement, prepare:()=>{skills?:RoleSkill[];draft?:string}|undefined) {
    if (button.hasAttribute('aria-busy') || getSave()!==owner) return
    // Capture only the chosen note fields at the click, before a browser
    // moves focus away from the user's textarea selection.
    const input=prepare(), turn=revision
    if (!input) return
    button.setAttribute('aria-busy','true')
    try {
      const { openPrivateCvNoteEditor } = await import('./privateCvNotes.ts')
      if (!dlg.open || !button.isConnected || getSave()!==owner || revision!==turn) return
      if (!openPrivateCvNoteEditor({...input,opener:button})) {
        footer.textContent='The note editor couldn’t open for this player. You can reopen it in your in-game CV.'
      }
    } catch {
      if (dlg.open) footer.textContent='Couldn’t open the note editor. Try again.'
    } finally { button.removeAttribute('aria-busy') }
  }
  function preview() {
    clearPreview()
    begin('1 / 3 · Preview','Start with skills, not a full CV','Paste a few lines about your work, or open a text-based PDF (up to 5 MB and 12 pages) or a UTF-8 .txt excerpt. The file stays on this device.')
    const field = el('textarea')
    const label = el('label','Editable excerpt')
    field.id = 'rf-private-excerpt'
    label.htmlFor = field.id
    field.maxLength = EXCERPT_LIMIT
    field.rows = 5
    field.spellcheck = false
    field.autocomplete = 'off'
    field.autocapitalize = 'off'
    field.setAttribute('autocorrect','off')
    field.setAttribute('data-private','')
    field.placeholder = 'Example: Wrote guides, moderated a community and taught workshops.'
    field.setAttribute('aria-describedby','rf-private-review')
    const file = el('input')
    file.type = 'file'
    file.accept = '.txt,.pdf,text/plain,application/pdf'
    file.hidden = true
    fields = {excerpt:field,file}
    const status = el('p','','rf-status')
    status.setAttribute('role','status')
    const tools = el('div','','rf-row')
    const load = el('button','Open PDF or .txt','rf-quiet')
    load.onclick = () => file.click()
    const mask = el('button','Mask common contacts','rf-quiet')
    const review = el('label','','rf-check')
    const reviewed = el('input')
    reviewed.type = 'checkbox'
    reviewed.autocomplete = 'off'
    review.append(reviewed,el('span','I’ve reviewed this excerpt and removed private details.'))
    const hint = el('p','Remove names, addresses, dates of birth, IDs and anything personal. The mask can miss details; read the preview yourself.','rf-hint')
    hint.id = 'rf-private-review'
    const action = el('button','Find skill words','rf-primary')
    const manual = el('button','Skip text and choose skills','rf-quiet rf-skip')
    function sync() {
      const has = !!field.value.trim()
      mask.disabled = reviewed.disabled = !has
      action.disabled = !!reading || !has || !reviewed.checked
    }
    field.oninput = () => {
      ++revision
      stopReading()
      reviewed.checked = false
      status.textContent = ''
      sync()
    }
    reviewed.onchange = sync
    file.onchange = async () => {
      const chosen = file.files?.[0]
      file.value = ''
      if (!chosen) return
      stopReading()
      const seq = ++revision, active = new AbortController()
      reading = active
      reviewed.checked = false
      status.textContent = 'Reading this file on your device…'
      sync()
      try {
        const result = /\.pdf$/i.test(chosen.name)
          ? await (await import('./privateRolePdf.ts')).readPdfCv(chosen, active.signal)
          : { text:await readPlainCv(chosen), limited:false }
        if (!dlg.open || revision !== seq) return
        field.value = result.text
        reviewed.checked = false
        status.textContent = result.limited ? 'Showing the first 8,000 characters. Edit and review this excerpt before continuing.' : 'Text is ready to review. No file was uploaded.'
      } catch (err) {
        if (dlg.open && revision === seq) status.textContent = err instanceof Error ? err.message : 'Could not read this file. Paste a few skill lines instead.'
      } finally {
        if (reading === active) { reading = undefined; sync() }
      }
    }
    mask.onclick = () => {
      ++revision
      stopReading()
      const before = field.value
      field.value = maskCvContacts(before)
      reviewed.checked = false
      status.textContent = before === field.value ? 'No common contact patterns found. Check for other details yourself.' : 'Common contact patterns masked. Check for anything else before continuing.'
      sync()
    }
    action.onclick = () => {
      if (reading || !reviewed.checked || !field.value.trim()) return
      checked.clear()
      detected = detectRoleSkills(field.value)
      clearPreview()
      skills()
    }
    manual.onclick = () => { clearPreview(); detected.clear(); checked.clear(); skills() }
    tools.append(load,mask)
    body.append(manual,label,field,tools,file,status,hint,review,action)
    const picked = () => !action.disabled && reviewed.checked
      ? noteSelection(field.value.slice(field.selectionStart,field.selectionEnd)) : ''
    const draftKey = el('button','Draft a note from selected text','rf-quiet')
    const syncDraft = () => { draftKey.disabled = !picked() }
    draftKey.onclick = () => { void draftNote(draftKey,()=>{ const draft=picked(); return draft ? {draft} : undefined }) }
    draftKey.setAttribute('aria-haspopup','dialog')
    const draftHint = el('p','To start a private CV note, select one short line from the reviewed excerpt. Leave out contact details.','rf-hint')
    draftHint.id='rf-note-selection'
    draftKey.setAttribute('aria-describedby',draftHint.id)
    // The field selection can change through drag handles, keyboard or paste.
    for (const event of ['select','keyup','pointerup','input']) field.addEventListener(event,syncDraft)
    reviewed.addEventListener('change',syncDraft)
    // Programmatic file/mask edits clear the review. The click gate above
    // also rechecks the cursor range after the lazy chunk has loaded.
    const observer=new MutationObserver(syncDraft)
    observer.observe(action,{attributes:true,attributeFilter:['disabled']})
    stopDraftWatch=()=>observer.disconnect()
    body.append(draftKey,draftHint)
    sync();syncDraft()
  }
  function skills() {
    begin('2 / 3 · Confirm skills','Choose what you actually do','Suggestions use simple English skill words only. A phrase can be missed or read out of context, so nothing is checked for you. Add or remove any skill yourself.')
    const list = el('fieldset','','rf-skills')
    list.append(el('legend','Your skills'))
    const extras = el('details','','rf-extras')
    const extraList = el('fieldset','','rf-skills')
    extraList.append(el('legend','More skills'))
    extras.append(el('summary','Browse the other skills'),extraList)
    const names = [...roleSkills].sort((a,b) => Number(detected.has(b.id))-Number(detected.has(a.id)))
    const action = el('button','Explore learning routes','rf-primary')
    for (const skill of names) {
      const row = el('label','','rf-check rf-skill')
      const input = el('input')
      input.type = 'checkbox'
      input.checked = checked.has(skill.id)
      input.autocomplete = 'off'
      input.onchange = () => {
        if (input.checked) checked.add(skill.id)
        else checked.delete(skill.id)
        action.disabled = !checked.size
      }
      const copy = el('span',skill.name)
      const phrase = detected.get(skill.id)
      if (phrase) copy.append(el('small','Suggested word: “'+phrase+'”'))
      row.append(input,copy)
      if (detected.size && !phrase && !input.checked) extraList.append(row)
      else list.append(row)
    }
    action.disabled = !checked.size
    action.onclick = () => { if (checked.size) routes() }
    const back = el('button','Start over and clear','rf-quiet')
    back.onclick = () => { dispose(); preview() }
    body.append(list)
    if (extraList.childElementCount > 1) body.append(extras)
    body.append(action,back)
  }
  function routes() {
    begin('3 / 3 · Choose a route','Try a route, not a job label','These are learning ideas ordered by overlap with the skills you checked. They are self-described, not verified credentials or a hiring decision.')
    const result = el('div','','rf-results')
    for (const route of suggestRoleRoutes(checked)) {
      const info = options.describe(route.id)
      if (!info) continue
      const card = el('article')
      card.append(el('h3',info.name),el('p',info.what),el('p','You checked: '+route.matches.map(id => roleSkills.find(skill=>skill.id===id)!.name).join(' · '),'rf-overlap'))
      if (info.lesson) {
        const practice = el('button',info.lessonLabel ? 'Try: '+info.lessonLabel : 'Try the first lesson','rf-quiet')
        practice.onclick = () => { lesson = info.lesson; dlg.close() }
        card.append(practice)
      }
      result.append(card)
    }
    const edit = el('button','Edit my skills','rf-primary')
    edit.onclick = skills
    const note = el('button','Draft a private CV note','rf-quiet')
    note.setAttribute('aria-haspopup','dialog')
    note.onclick = () => { void draftNote(note,()=>({skills:[...checked]})) }
    body.append(result,edit,note)
  }
  preview()
  document.body.append(dlg)
  dlg.showModal()
  body.querySelector('h2')?.focus({preventScroll:true})
  window.addEventListener('pagehide',gone)
}
