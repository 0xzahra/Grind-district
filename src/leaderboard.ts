// Lessons leaderboard (Campus and Players). Data comes from the server (api/profile op=lb): every signed-in player's
// saved lessons together with the exams graded on the server (shown with a tick). Only in-game display names are
// shown. Last week's top 3 claim in-game cash with the Claim key; the server pays each prize once (op=lb-claim).
import { creditBoardReward, heldNearProof } from './state.ts'
const money = (n: number): string => `$${Math.round(n).toLocaleString('en-US')}`

type Entry = { rank: number; name: string; passed: number; verified?: number; me?: boolean }
type Win = { rank: number; name: string; gained: number; me?: boolean }
type Board = {
  total: number; players?: number; weekStart: number; weekEnd: number; rewards: number[]; firstPayout: number
  finished: Entry[]; climbing: Entry[]; me: { rank: number; passed: number; finished: boolean } | null
  week: Win[]; lastWeek: Win[]; reward: { rank: number; amount: number; fresh: boolean; period: string } | null
  claim?: { rank: number; amount: number; period: string; claimed: boolean } | null
}

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n
}
const MEDAL = ['🥇', '🥈', '🥉']
const day = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Lagos' })

async function call(op: 'lb' | 'lb-claim'): Promise<Response | 'signin'> {
  const { accessToken } = await import('./login.ts')
  const t = await accessToken()
  const near = heldNearProof()
  if (!t && !near) return 'signin'
  return fetch(`/api/profile?op=${op}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) },
    body: JSON.stringify(t ? {} : { near }),
  })
}

async function fetchBoard(): Promise<Board | 'signin' | 'error'> {
  try {
    const r = await call('lb')
    if (r === 'signin' || r.status === 401 || r.status === 404) return 'signin'
    if (!r.ok) return 'error'
    return await r.json() as Board
  } catch { return 'error' }
}

/** The Claim key for last week's top 3. The server records the prize once; only a fresh claim is added here. */
function claimKey(c: NonNullable<Board['claim']>): HTMLElement {
  const box = h('div', `lb-prize${c.claimed ? '' : ' fresh'}`)
  const words = h('div', 'lb-prize-words')
  words.append(h('b', '', `${MEDAL[c.rank - 1]} You finished #${c.rank} last week`), h('span', '', c.claimed ? `${money(c.amount)} in-game cash claimed.` : `Your prize: ${money(c.amount)} in-game cash.`))
  box.append(words)
  if (c.claimed) return box
  const btn = h('button', 'lb-claim', `Claim ${money(c.amount)}`); btn.type = 'button'
  btn.onclick = async () => {
    btn.disabled = true; btn.textContent = 'Claiming…'
    try {
      const r = await call('lb-claim')
      const j = r === 'signin' ? null : await r.json().catch(() => null) as { ok?: boolean; fresh?: boolean; amount?: number; rank?: number; error?: string } | null
      if (j?.ok) {
        if (j.fresh) creditBoardReward(Number(j.amount) || c.amount, Number(j.rank) || c.rank)
        box.classList.remove('fresh'); btn.remove()
        words.lastElementChild!.textContent = j.fresh ? `${money(c.amount)} in-game cash added to your balance.` : `${money(c.amount)} was already claimed.`
        return
      }
      btn.disabled = false; btn.textContent = `Claim ${money(c.amount)}`
      words.lastElementChild!.textContent = j?.error ?? (r === 'signin' ? 'Sign in again to claim.' : 'The claim did not go through. Try again.')
    } catch { btn.disabled = false; btn.textContent = `Claim ${money(c.amount)}` }
  }
  box.append(btn)
  return box
}

function row(e: Entry, total: number): HTMLElement {
  const li = h('li', `lb-row${e.me ? ' me' : ''}`)
  const bar = h('div', 'lx-bar'); const fill = h('i'); fill.style.width = `${Math.round((e.passed / total) * 100)}%`; bar.append(fill)
  const mid = h('div', 'lb-mid'); const nm = h('b', '', e.me ? `${e.name} (you)` : e.name)
  if (e.verified) { const v = h('span', 'lb-ok', '✓'); v.title = `${e.verified} lesson${e.verified === 1 ? '' : 's'} checked by an exam graded on the server`; nm.append(' ', v) }
  mid.append(nm, bar)
  li.append(h('span', 'lb-pos', `#${e.rank}`), mid, h('span', 'lb-n', `${e.passed}/${total}`))
  return li
}

function podium(list: Win[], rewards: number[], empty: string): HTMLElement {
  const box = h('div', 'lb-podium')
  if (!list.length) { box.append(h('p', 'muted lb-empty', empty)); return box }
  // 2nd, 1st, 3rd: the winner stands tallest in the middle.
  for (const i of [1, 0, 2]) {
    const w = list[i]
    const step = h('div', `lb-step s${i + 1}${w ? '' : ' none'}${w?.me ? ' me' : ''}`)
    step.append(h('span', 'lb-medal', MEDAL[i]!), h('b', '', w ? w.name : '—'), h('small', '', w ? `${w.gained} lesson${w.gained === 1 ? '' : 's'}${w.me ? ' · you' : ''}` : 'open'), h('em', '', money(rewards[i]!)))
    box.append(step)
  }
  return box
}

/** The leaderboard view. `back` is the Campus "back" key supplied by the caller. */
export function renderLeaderboard(back: HTMLElement): HTMLElement {
  const root = h('div', 'lx lb')
  root.append(back, h('p', 'lx-sub', 'Lessons leaderboard'))
  const body = h('div', 'lb-body'); root.append(body)
  body.append(h('p', 'muted', 'Loading the board…'))
  void fetchBoard().then((b) => {
    body.replaceChildren()
    if (b === 'signin') { body.append(h('p', 'lb-note', 'Sign in to see the leaderboard and play for the weekly prizes.')); return }
    if (b === 'error') { body.append(h('p', 'lb-note', 'The board could not load right now. Try again in a moment.')); return }
    const total = b.total
    if (b.claim) body.append(claimKey(b.claim))
    body.append(h('p', 'lb-sub', `This week · ${day(b.weekStart)} to ${day(b.weekEnd - 1)}`))
    body.append(podium(b.week, b.rewards, 'No lessons passed yet this week. The first pass takes the top step.'))
    const rules = h('div', 'lb-rules')
    rules.append(
      h('b', '', 'Weekly prizes (in-game cash only)'),
      h('span', '', `${MEDAL[0]} ${money(b.rewards[0]!)}   ${MEDAL[1]} ${money(b.rewards[1]!)}   ${MEDAL[2]} ${money(b.rewards[2]!)}`),
      h('small', '', `The most lessons passed in the week wins. Weeks run Monday to Sunday (Nigeria time). The top 3 claim their prize here the following week, once each. First payout: ${day(b.firstPayout)}. No real money, no tokens.`),
    )
    body.append(rules)
    if (b.lastWeek.length) { body.append(h('p', 'lb-sub', 'Last week’s winners')); body.append(podium(b.lastWeek, b.rewards, '')) }
    if (b.me) body.append(h('p', 'lb-you', b.me.finished ? `You finished all ${total} lessons · #${b.me.rank} among finishers` : `You: ${b.me.passed} of ${total} lessons · #${b.me.rank} on the way`))
    else body.append(h('p', 'lb-you', `You are not on the board yet. Pass a lesson at Campus to join (${total} lessons in all).`))
    body.append(h('p', 'lb-sub', `🎓 Graduates · passed all ${total} lessons · ${b.finished.length}`))
    const fin = h('ol', 'lb-list'); if (!b.finished.length) fin.append(h('li', 'muted lb-empty', 'Nobody has passed every lesson yet. The first graduate leads this list.')); for (const e of b.finished) fin.append(row(e, total)); body.append(fin)
    body.append(h('p', 'lb-sub', `On the way · ranked by lessons passed${b.players ? ` · ${b.players.toLocaleString('en-US')} learners` : ''}`))
    const way = h('ol', 'lb-list'); if (!b.climbing.length) way.append(h('li', 'muted lb-empty', 'No one yet.')); for (const e of b.climbing) way.append(row(e, total)); body.append(way)
    body.append(h('p', 'muted lb-fine', 'Every signed-in player with a passed lesson is on the board, new players as soon as their progress saves. ✓ marks lessons also passed in the certificate exam, graded on the server. Only in-game display names appear.'))
  })
  return root
}
