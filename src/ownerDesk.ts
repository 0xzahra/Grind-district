// The Owner's Desk: an investing tutor that thinks about a business the way Warren Buffett explained it in his
// public letters to Berkshire Hathaway shareholders and his Owner's Manual. It is not Buffett, never speaks as him,
// and never says what to buy: each idea names its source and year, in our own words.
// Eight questions, one at a time (circle of competence, the business, the moat, the numbers, management, price,
// what can go wrong, temperament); the player answers each, with notes kept on this device; then a summary: what we
// know, what we don't, a plain verdict ("worth studying", "wait for a better price" or "too hard") and the next
// question to answer. With the private AI switched on (api/_nearAI.ts, lens "owner"), free questions too.
import { askZahraOn } from './askZahra.ts'

type Pick = 0 | 1 | 2
type Step = { title: string; ask: string; teach: string[]; picks: [string, string, string]; next: string }

const STEPS: Step[] = [
  {
    title: 'Circle of competence', ask: 'Could you explain how this business will look in ten years?',
    teach: ['You do not need to understand every company, only the ones inside your own circle, and you need to know where its edge is. The 1996 letter makes this point: the size of the circle matters less than knowing its edges.',
      'A farmer who knows wheat does not have to understand shipping. If this one is outside your circle, the honest answer is "too hard", and that is a good answer.'],
    picks: ['Yes, I understand it', 'Partly', 'No, it is too hard'], next: 'What will this business sell, and to whom, in ten years?',
  },
  {
    title: 'The business', ask: 'How does it make money, who pays, and why do they keep paying?',
    teach: ['Think of a toll bridge: people pay every time they cross because there is no other bridge nearby. Find the toll in this business.',
      'Write it in one sentence a 14-year-old would follow. If you cannot, you do not understand it yet.'],
    picks: ['Clear to me', 'Somewhat', 'Not clear'], next: 'Who pays this company, and what would make them stop?',
  },
  {
    title: 'The moat', ask: 'What stops a well-funded rival from taking the profits?',
    teach: ['A good business is a castle; its moat keeps rivals out. The 2007 letter says a truly great business needs a lasting moat that protects high returns on capital.',
      'Moats come from a loved brand, the lowest cost, high costs to switch away, a network that grows more useful with every user, or a licence few can get. Ask whether the moat is getting wider or narrower.'],
    picks: ['Wide, and widening', 'Some moat', 'None, or shrinking'], next: 'What exactly is the moat, and is it widening or narrowing?',
  },
  {
    title: 'The numbers that matter', ask: 'Does it earn good returns on its capital without heavy debt, and turn profit into real cash?',
    teach: ['Look for a high return on capital without borrowing a lot to get it, margins that stay steady through good and bad years, and free cash flow that shows up as cash, not just as "profit".',
      'Also ask how much new capital it needs to grow. A business that grows without swallowing cash is worth far more. The numbers are in the annual report (the 10-K in the US): the cash flow statement first.'],
    picks: ['Strong', 'Mixed, or I am not sure', 'Weak'], next: 'What were its free cash flow and debt over the last five years? (annual report, cash flow statement)',
  },
  {
    title: 'Management', ask: 'Are the managers honest, candid about mistakes and sensible with money?',
    teach: ['The Owner\'s Manual describes shareholders as partners, and managers who should treat them that way. Read what managers say about their own mistakes: candour is a good sign; blaming everything else is not.',
      'Watch what they do with spare cash. The 2011 letter says buying back shares makes sense only when the price is clearly below a careful estimate of value. Empire building with shareholders\' money is a warning.'],
    picks: ['I trust them', 'Unsure', 'I have concerns'], next: 'What mistakes have the managers admitted, and what did they do with spare cash?',
  },
  {
    title: 'Price', ask: 'What is the business worth, as a range, compared with today\'s price?',
    teach: ['Value comes from the cash a business will produce in the future, not from the share price. Estimate a range, and be honest about how wide it is.',
      'Then demand a margin of safety: buy only well below your estimate, so you can be wrong and still be fine (Benjamin Graham\'s idea in The Intelligent Investor). And meet Mr. Market, the moody partner from the 1987 letter, who offers you a new price every day: you can take his offer or ignore it.'],
    picks: ['Well below my value range', 'About fair', 'Above my value range'], next: 'What is your value range, and what cash flows did you assume to get it?',
  },
  {
    title: 'What can go wrong', ask: 'What could cause a permanent loss, not just a temporary drop?',
    teach: ['Check for heavy debt, complex derivatives (the 2002 letter warned they can hide large risks), one customer who could leave, technology that could make the product useless, and any hint of dishonest accounting.',
      'A price drop you can wait out is not the same as a permanent loss. Ask which kind each risk is.'],
    picks: ['Few serious risks', 'Some risks', 'Serious risks'], next: 'Which single risk could cause a permanent loss, and how likely is it?',
  },
  {
    title: 'Temperament', ask: 'Would you be calm owning it if the market closed for five years?',
    teach: ['Owning a business is not trading a ticker. You should be happy to hold it without a price quote for years. In baseball you must swing at three strikes, but in investing nobody forces a swing: you can wait for a fat pitch.',
      'Decide now what would make you sell: the moat shrinking, managers you stop trusting, or a price far above value. A falling price alone is not a reason.'],
    picks: ['Comfortable', 'Not sure', 'I would be nervous'], next: 'What, exactly, would make you sell?',
  },
]

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const KEY = 'gd.ownerDesk'
type Saved = { subject: string; picks: Array<Pick | null>; notes: string[] }
const load = (): Saved => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null; if (v && Array.isArray(v.picks) && Array.isArray(v.notes)) return { subject: String(v.subject ?? '').slice(0, 80), picks: STEPS.map((_, i) => (v.picks[i] === 0 || v.picks[i] === 1 || v.picks[i] === 2 ? v.picks[i] : null)), notes: STEPS.map((_, i) => String(v.notes[i] ?? '').slice(0, 600)) } } catch { /* fresh */ }
  return { subject: '', picks: STEPS.map(() => null), notes: STEPS.map(() => '') }
}
const keep = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode */ } }

/** The verdict from the answers: too hard, wait for a better price, or worth studying. */
export function ownerVerdict(p: Array<Pick | null>): { verdict: 'too hard' | 'wait for a better price' | 'worth studying'; why: string } {
  if (p[0] === 2) return { verdict: 'too hard', why: 'It sits outside your circle of competence. Passing is a decision, not a failure.' }
  if (p[1] === 2) return { verdict: 'too hard', why: 'You cannot yet say how it makes money. That has to come first.' }
  if (p[2] === 2) return { verdict: 'too hard', why: 'Without a moat, rivals will compete the profits away.' }
  if (p[3] === 2) return { verdict: 'too hard', why: 'Weak returns or cash flow: the numbers do not support the story.' }
  if (p[4] === 2) return { verdict: 'too hard', why: 'You have concerns about the managers. With people you do not trust, no price is low enough.' }
  if (p[6] === 2) return { verdict: 'too hard', why: 'A serious risk of permanent loss outweighs the rest.' }
  if (p[5] === 1 || p[5] === 2) return { verdict: 'wait for a better price', why: 'A good business at a fair or high price leaves no margin of safety. Wait for Mr. Market to offer a better one.' }
  if (p[5] === null) return { verdict: 'worth studying', why: 'It passed the business questions; the price question is still open.' }
  return { verdict: 'worth studying', why: 'It passed each question so far, with a price below your value range. Now check every number yourself.' }
}

/** Open the Owner's Desk, optionally about a named business (a tokenized stock's company, for example). */
export function openOwnerDesk(subject = ''): void {
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', 'The Owner\'s Desk')
  const card = el('div', '', 'gm-card an-card od-card')
  const close = () => shade.remove()
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), words = el('div')
  words.append(el('p', 'The Owner\'s Desk', 'gm-kick'), el('h3', 'Think like a business owner', 'gm-title'))
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close
  head.append(words, x)
  const body = el('div', '', 'an-body')
  card.append(head, body); shade.append(card); document.body.append(shade)

  let s = load()
  if (subject && subject !== s.subject) s = { subject, picks: STEPS.map(() => null), notes: STEPS.map(() => '') }
  let at = s.picks.findIndex((v) => v === null); if (at < 0) at = STEPS.length
  if (!s.subject) at = -1

  const paint = () => {
    const out: HTMLElement[] = []
    if (at === -1) {
      out.push(el('p', 'An investing tutor that reasons the way Warren Buffett explained things in his public letters to Berkshire Hathaway shareholders. It is not him, it never says what to buy, and every idea names the letter it comes from.', 'an-says od-lead'))
      out.push(el('p', 'Which business do you want to think about, and what do you already know about it?', 'od-ask'))
      const inp = el('input', '', 'ac-input od-input'); inp.type = 'text'; inp.maxLength = 80; inp.placeholder = 'A company, e.g. a shop you use every day'; inp.value = s.subject
      const go = el('button', 'Start the eight questions ›', 'gm-key gm-go'); go.type = 'button'
      go.onclick = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return } s = { subject: v.slice(0, 80), picks: STEPS.map(() => null), notes: STEPS.map(() => '') }; keep(s); at = 0; paint() }
      out.push(inp, go)
      out.push(el('p', 'Not into studying businesses? For most people, the 2013 letter recommends a low-cost S&P 500 index fund, and the 2017 letter reported a ten-year bet in which an index fund beat a group of hedge funds: fees eat returns.', 'an-says'))
    } else if (at < STEPS.length) {
      const st = STEPS[at]!
      const bar = el('div', '', 'od-steps'); STEPS.forEach((_, i) => bar.append(el('i', '', i < at ? 'done' : i === at ? 'on' : '')))
      out.push(el('p', `${s.subject} · ${at + 1} of ${STEPS.length}`, 'gm-kick od-sub'), bar, el('h4', st.title, 'od-title'), el('p', st.ask, 'od-ask'))
      for (const t of st.teach) out.push(el('p', t, 'an-says od-teach'))
      const picks = el('div', '', 'od-picks')
      st.picks.forEach((label, k) => {
        const b = el('button', label, `od-pick${s.picks[at] === k ? ' on' : ''}`); b.type = 'button'
        b.onclick = () => { s.picks[at] = k as Pick; keep(s); at = at === 0 && k === 2 ? STEPS.length : at + 1; paint() }
        picks.append(b)
      })
      const notes = el('textarea', '', 'od-notes') as HTMLTextAreaElement; notes.rows = 2; notes.maxLength = 600; notes.placeholder = 'Your notes (kept on this phone)'; notes.value = s.notes[at] ?? ''
      notes.oninput = () => { s.notes[at] = notes.value; keep(s) }
      const nav = el('div', '', 'od-nav')
      const back = el('button', '‹ Back', 'gm-key gm-ghost'); back.type = 'button'; back.onclick = () => { at = Math.max(-1, at - 1); paint() }
      nav.append(back)
      out.push(picks, notes, nav)
    } else {
      const v = ownerVerdict(s.picks)
      const known = STEPS.filter((_, i) => s.picks[i] === 0).map((st) => st.title)
      const unknown = STEPS.filter((_, i) => s.picks[i] === 1 || s.picks[i] === null).map((st) => st.title)
      const firstOpen = STEPS.findIndex((_, i) => s.picks[i] === 1 || s.picks[i] === null)
      out.push(el('p', s.subject, 'gm-kick od-sub'), el('h4', 'The summary', 'od-title'))
      const g = el('div', '', 'an-grid od-sum')
      const box = (k: string, val: string) => { const c = el('div'); c.append(el('small', k), el('b', val)); g.append(c) }
      box('What we know', known.length ? known.join(' · ') : 'Not much yet')
      box('What we don\'t know', unknown.length ? unknown.join(' · ') : 'Nothing major left open')
      out.push(g)
      const vd = el('div', '', `od-verdict ${v.verdict === 'worth studying' ? 'up' : v.verdict === 'too hard' ? 'down' : 'warn'}`); vd.append(el('small', 'Verdict'), el('b', v.verdict[0]!.toUpperCase() + v.verdict.slice(1)), el('p', v.why))
      out.push(vd)
      out.push(el('p', `The one question to answer next: ${firstOpen >= 0 ? STEPS[firstOpen]!.next : STEPS[7]!.next}`, 'od-ask'))
      out.push(el('p', 'This lens is about owning a business for years. If you are trading for days or weeks, that is a different game, with different risks: the Full analysis on Trade and the lesson Bull or bear: risk and your head cover it.', 'an-says'))
      out.push(el('p', 'For most people who do not want to study businesses, the 2013 letter recommends a low-cost S&P 500 index fund. Costs matter: a 1% yearly fee takes about a quarter of what you would have after 30 years.', 'an-says'))
      const again = el('button', 'Think about another business', 'gm-key gm-ghost'); again.type = 'button'; again.onclick = () => { at = -1; paint() }
      const review = el('button', 'Review my answers', 'gm-key gm-ghost'); review.type = 'button'; review.onclick = () => { at = 0; paint() }
      out.push(review, again)
    }
    // Free questions, when the private AI is on.
    const ai = el('div', '', 'od-ai'); ai.hidden = true
    out.push(ai, el('p', 'Education, not investment advice: no price targets, no "buy now" or "sell now". The tutor is not Warren Buffett and Berkshire Hathaway endorses nothing here. Practice trades in this city use in-game cash only.', 'an-foot'))
    body.replaceChildren(...out)
    void askZahraOn().then((on) => { if (on && ai.isConnected) { ai.hidden = false; aiBox(ai, s) } })
  }
  paint()
}

/** Free questions to the tutor through the private AI (multi-turn, the last few messages kept on this screen). */
function aiBox(box: HTMLElement, s: Saved): void {
  const log = el('div', '', 'az-log od-log')
  const form = el('form', '', 'az-form')
  const input = el('input', '', 'az-input') as HTMLInputElement; input.type = 'text'; input.maxLength = 400; input.placeholder = 'Ask the tutor about this business…'
  const go = el('button', 'Ask', 'gm-key gm-go az-go'); go.type = 'submit'
  form.append(input, go)
  box.append(el('p', 'Ask the tutor · private AI', 'gm-kick'), log, form)
  const history: Array<{ role: 'user' | 'assistant'; content: string }> = []
  form.onsubmit = async (e) => {
    e.preventDefault()
    const q = input.value.trim(); if (!q) return
    input.value = ''; go.disabled = true
    log.append(el('p', q, 'az-msg me'))
    const wait = el('p', 'Thinking…', 'az-msg her'); log.append(wait)
    const { accessToken } = await import('./login.ts')
    const t = await accessToken()
    let answer = 'Sign in to ask the tutor your own questions.'
    if (t) {
      try {
        const r = await fetch('/api/profile?op=ask-zahra', { method: 'POST', signal: AbortSignal.timeout(30000), headers: { 'content-type': 'application/json', authorization: `Bearer ${t}` }, body: JSON.stringify({ lens: 'owner', lesson: '', q: `${s.subject ? `(Business: ${s.subject}) ` : ''}${q}`, history: history.slice(-6) }) })
        const j = await r.json().catch(() => ({})) as { answer?: string; error?: string }
        answer = j.answer ?? j.error ?? 'The tutor is busy. Try again in a moment.'
      } catch { answer = 'The tutor took too long. Try again.' }
    }
    wait.textContent = answer
    history.push({ role: 'user', content: q }, { role: 'assistant', content: answer.slice(0, 800) })
    go.disabled = false
  }
}
