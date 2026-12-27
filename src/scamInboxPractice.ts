import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import { currentRecapPlayer } from './state.ts'
import { scoreCardPanel } from './scoreCard.ts'
import './scoreCard.css'

type Choice = [label: string, feedback: string, safe: boolean]
const cases: { title: string; context: string; choices: Choice[] }[] = [
  { title: 'A familiar name', context: 'A friend you’ve worked with before invites you to watch their livestream. It sounds like them, but they sent the invite through a channel you don’t normally use. How do you check?',
    choices: [
      ['Watch through the invite', 'A familiar name doesn’t prove who controls the account. Verify the invitation before opening it.', false],
      ['Call my friend on the number I already have', 'Your friend confirms they didn’t send it. Checking through a separate channel gave you an answer the original chat couldn’t.', true],
      ['Ask “Is this really you?” in the same chat', 'The answer still comes from the same account. Try a number or channel you already trust.', false],
    ] },
  { title: 'The promoter', context: 'A promoter offers to market your new AI agent. Their portfolio looks good, but they want the whole fee before they agree to a timeline or say what they’ll deliver.',
    choices: [
      ['Pay the full amount now', 'A portfolio alone doesn’t show who did the work or what they owe you. No money moved in this practice case.', false],
      ['Assume any deposit proves it’s a scam', 'A deposit isn’t proof either way. What matters is who you’re paying, what they owe you, and how you can resolve a dispute.', false],
      ['Verify past clients and get the work in writing first', 'Agree on deliverables and deadlines. If you proceed, use staged payments or an established escrow service. Walk away if they refuse to agree on the work.', true],
    ] },
  { title: 'The old approval', context: 'A year ago you approved a token allowance for an app. You disconnected it months ago. Your wallet is about to receive a payment, and the allowance is still active.',
    choices: [
      ['Disconnect again and receive the payment', 'Disconnected. The simulated allowance still says Active. A session and a spending permission aren’t the same thing.', false],
      ['Wait for a new approval prompt', 'An existing allowance can let the approved spender move that token within its limit without asking you again.', false],
      ['Verify the old allowance and revoke it before funding', 'Simulated allowance: removed. Verify the network, token and spender in a trusted wallet or approvals tool. Revoking stops future use of that allowance; it doesn’t reverse previous transfers.', true],
    ] },
]
const dayKey = (date = new Date()) => [date.getFullYear(), date.getMonth()+1, date.getDate()].map(n => String(n).padStart(2,'0')).join('-')
const followup = (today: string, started: string) => started !== '' && started < today
type Progress = { next: number; started: string }
export function scamInboxState() {
  const owner = currentRecapPlayer()
  const key = owner ? 'gd.scam-inbox.v1.' + owner : ''
  const read = (): Progress => {
    try {
      const p = key && currentRecapPlayer() === owner ? JSON.parse(localStorage.getItem(key) || 'null') : null
      if (p && Number.isInteger(p.next) && p.next >= 0 && p.next <= cases.length && typeof p.started === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.started)) return p
    } catch { /* practice remains available */ }
    return { next: 0, started: '' }
  }
  return { read, write(p: Progress) {
    try {
      if (!key || currentRecapPlayer() !== owner) return false
      localStorage.setItem(key, JSON.stringify(p))
      return true
    } catch { return false }
  } }
}
export function scamInboxReady() {
  const p = scamInboxState().read()
  return p.next > 0 && p.next < cases.length && followup(dayKey(),p.started)
}
// First-try record for the shareable score card: one entry per case, true when the very first pick was the safe one.
// Kept apart from the progress record so existing saved progress keeps loading unchanged.
function scamInboxScore() {
  const owner = currentRecapPlayer()
  const key = owner ? 'gd.scam-inbox.score.v1.' + owner : ''
  const memory: (boolean | null)[] = cases.map(() => null)
  const read = (): (boolean | null)[] => {
    if (!key) return memory.slice()
    try {
      const v = currentRecapPlayer() === owner ? JSON.parse(localStorage.getItem(key) || 'null') : null
      if (Array.isArray(v) && v.length === cases.length && v.every(x => x === true || x === false || x === null)) return v as (boolean | null)[]
    } catch { /* score card falls back to cases closed */ }
    return cases.map(() => null)
  }
  return {
    read,
    recordFirst(i: number, safe: boolean) {
      const v = read()
      if (v[i] !== null) return
      v[i] = safe
      memory[i] = safe
      try { if (key && currentRecapPlayer() === owner) localStorage.setItem(key, JSON.stringify(v)) } catch { /* practice remains available */ }
    },
  }
}
export function mountScamInbox(root: HTMLElement) {
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
    const n = document.createElement(tag)
    n.textContent = text
    if (cls) n.className = cls
    return n
  }
  const store = scamInboxState()
  beginStandalonePractice('scamInbox')
  const score = scamInboxScore()
  let progress = store.read(), saved = true
  const badge = el('small', 'FICTIONAL CASE FILES', 'gd-pg-lead')
  const view = el('section', '', 'gd-pg-scam')
  root.append(badge, view)
  function draw() {
    const focus = el('h3')
    focus.tabIndex = -1
    view.replaceChildren(focus)
    if (progress.next === cases.length) {
      focus.textContent = 'Inbox cleared'
      view.append(el('p', 'You verified a familiar contact, set terms before paying, and checked an old allowance. Revisit any case for practice.'))
      const row = el('div','','gd-pg-actions')
      cases.forEach((item, i) => {
        const button = el('button',item.title,'gd-pg-action'); button.type = 'button'
        button.onclick = () => renderCase(i,true)
        row.append(button)
      })
      view.append(row)
      const first = score.read()
      const tracked = first.every(x => x !== null)
      view.append(scoreCardPanel({
        challenge: 'Scam Inbox',
        cleared: cases.length,
        total: cases.length,
        firstTry: tracked ? first.filter(Boolean).length : null,
        complete: true,
      }))
      return
    }
    if (progress.next === 1 && saved && !followup(dayKey(),progress.started)) {
      focus.textContent = 'One case closed. Two still open.'
      view.append(el('p','Two new cases unlock tomorrow (your next local calendar day). Your progress is saved on this device. You can replay the first case now without changing progress, or practise other labs while you wait.'))
      const button = el('button','Revisit the livestream case','gd-pg-action')
      button.type = 'button'; button.onclick = () => renderCase(0,true); view.append(button)
      return
    }
    renderCase(progress.next)
  }
  function renderCase(i: number, review = false) {
    const item = cases[i]!
    const title = el('h3', item.title)
    title.tabIndex = -1
    const result = el('div','','gd-pg-result')
    result.setAttribute('role','status')
    const row = el('div','','gd-pg-actions')
    const label = el('p',review ? 'Review · no progress changes' : 'Case '+(i+1)+' of '+cases.length,'gd-pg-lead')
    const next = el('button',review?'Back to cases':i === 0 ? 'Close this case' : i === 1 ? 'Open the next case' : 'Finish the case file','gd-pg-action gd-pg-primary')
    next.type = 'button'; next.hidden = !review
    next.onclick = () => {
      if (!review) {
        progress = { next: i+1, started: i === 0 ? dayKey() : progress.started }
        saved = store.write(progress)
        if (progress.next === cases.length) { finishStandalonePractice('scamInbox'); window.dispatchEvent(new CustomEvent('gd:recap-practice',{detail:'scams'})) }
      }
      draw()
      view.querySelector('h3')?.focus({preventScroll:true})
    }
    for (const [name, feedback, safe] of item.choices) {
      const button = el('button',name,'gd-pg-action')
      button.type = 'button'
      button.onclick = () => {
        result.textContent = feedback
        if (!review) score.recordFirst(i, safe)
        if (safe && !review) {
          row.querySelectorAll('button').forEach(b => b.disabled = true)
          next.hidden = false
          next.focus({preventScroll:true})
        }
      }
      row.append(button)
    }
    view.replaceChildren(label,title,el('p',item.context),row,result,next)
    if (review) title.focus({preventScroll:true})
  }
  draw()
}
