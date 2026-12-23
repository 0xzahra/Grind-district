// The existing Campus pass, Scam Inbox case and private portfolio are the
// three pieces of one mission. No new rank, money, certificate or unlock.
import { currentRecapPlayer, getSave, slotKey } from './state.ts'
import { scamInboxState } from './scamInboxPractice.ts'
import { mentorIcon } from './mentorAppearance.ts'
import { savePracticeEvidence, readPracticeEvidence, downloadPracticeEvidence } from './portfolioEvidence.ts'
import { nextMission } from './worlds.ts'
import { lang } from './i18n.ts'
import './firstCityCase.css'

import { firstCaseStage } from './firstCityCaseModel.ts'
const EVIDENCE_ID = 'first-city-case-v1'

export function firstCityCaseCard(openCase: () => Promise<unknown>, continueLesson: (id: NonNullable<ReturnType<typeof nextMission>>) => void): HTMLElement {
  const root = document.createElement('section')
  root.className = 'first-city-case'
  root.setAttribute('aria-label', 'Your first city case')
  const owner = currentRecapPlayer(), slot = slotKey(), save = getSave()
  const key = slot + '.firstCityCaseDismissed'
  const own = () => owner !== null && currentRecapPlayer() === owner && slotKey() === slot && getSave() === save
  const dismissed = () => { try { return localStorage.getItem(key) === '1' } catch { return false } }
  let closed = false
  const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
    const n = document.createElement(tag); n.textContent = text; n.className = cls; return n
  }
  const button = (label: string, run: () => void, cls = '') => {
    const b = node('button', label, cls); b.type = 'button'; b.onclick = run; return b
  }
  const draw = (error = '') => {
    root.replaceChildren()
    const stage = own() && lang().startsWith('en-') ? firstCaseStage(!!save.skills.internet?.passed, scamInboxState().read().next, closed || dismissed(), readPracticeEvidence(slot).some(r=>r.id===EVIDENCE_ID)) : null
    root.hidden = stage === null
    if (!stage) return
    const header = node('div', '', 'fcc-header')
    const portrait = node('img'); portrait.src = mentorIcon; portrait.alt = ''; portrait.width = 44; portrait.height = 44
    const label = node('div'); label.append(node('small','FIRST DAY · CITY CASE 01'),node('strong','Zahra Mentor'))
    header.append(portrait,label)
    const progress = node('ol','','fcc-stages')
    progress.setAttribute('aria-label','Mission steps')
    for (const [index,title] of ['Learn','Investigate','Explain'].entries()) {
      const step = node('li',title,index === 0 || index === 1 && stage==='debrief' ? 'done' : '')
      if (index === (stage==='briefing'?1:2)) step.setAttribute('aria-current','step')
      progress.append(step)
    }
    root.append(header,node('h3','A familiar name'),progress)
    const next = () => {
      if (!own()) return
      const id = nextMission()
      if (id) continueLesson(id)
      else root.hidden = true
    }
    const finish = () => {
      if (!own()) return
      closed = true
      try { localStorage.setItem(key,'1') } catch { /* not persisted */ }
      root.hidden = true
    }
    if (stage === 'briefing') {
      root.append(node('p','You’ve passed your first Internet lesson. Now a builder receives a livestream invitation from a familiar contact. Can you work out who really sent it?'),
        node('p','Use the existing Scam Inbox. The story is fictional; no real messages, money or wallet permissions are involved.','fcc-caption'))
      const go = button('Investigate in Scam Inbox',()=>{
        if (!own()) return
        go.disabled = true
        void openCase().then(()=>{if(root.isConnected)draw()}).catch(()=>{if(root.isConnected)draw('Scam Inbox could not open. Try again.')})
      },'fcc-primary')
      root.append(go,button('Not now',()=>{closed=true;root.hidden=true},'fcc-secondary'))
    } else {
      root.append(node('p','Case closed. You checked the invitation through an independent channel instead of trusting the account. That is how a community moderator protects people without jumping to conclusions.'),
        node('p','Your first work sample: explain what you would tell the builder and why. Save it only if you want to.','fcc-caption'))
      const work=node('textarea'); work.rows=3; work.maxLength=600; work.placeholder='I would advise the builder to…'; work.setAttribute('aria-label','Your independent verification advice')
      const status=node('p','','fcc-status');status.setAttribute('role','status')
      root.append(work,button('Save private practice sample',()=>{
        if(!own()) return
        if(work.value.trim().length<30){status.textContent='Write at least 30 characters of your own reasoning.';return}
        const ok=savePracticeEvidence(slot,{id:EVIDENCE_ID,title:'Community safety · A familiar name',at:new Date().toISOString(),rubric:'Scam Inbox first case closed; written advice is self-authored and ungraded.',work:work.value.trim(),source:'local-practice-v1'})
        if(!ok){status.textContent='Could not save on this device. You can still continue.';return}
        const title=node('h3','Your first city case is complete');title.tabIndex=-1
        root.replaceChildren(header,title,node('p','Your work is saved in your private practice portfolio on this device, not your public CV. It is not a certificate.'),button('Continue learning',next,'fcc-primary'),button('Download my practice sample',()=>{if(own())downloadPracticeEvidence(readPracticeEvidence(slot).filter(r=>r.id===EVIDENCE_ID))},'fcc-secondary'))
        title.focus({preventScroll:true});root.scrollIntoView({block:'nearest'})
      },'fcc-primary'),status,
      button('Continue without saving',()=>{finish();next()},'fcc-secondary'),
      node('p','No private names, addresses or secrets. This is not an independently verified credential.','fcc-caption'))
    }
    if(error) { const status=node('p',error,'fcc-status');status.setAttribute('role','status');root.append(status) }
  }
  draw()
  return root
}
