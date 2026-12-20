// Lessons leaderboard (Campus and Players). Data comes from the server (api/profile op=lb): every signed-in player's
// saved lessons together with the exams graded on the server (shown with a tick). Only in-game display names are
// shown. Last week's top 3 claim in-game cash with the Claim key; the server pays each prize once (op=lb-claim).
import { creditBoardReward, getSave, heldNearProof, isAccountBound, slotKey } from './state.ts'
import { renderGuestBoard } from './guestLeaderboard.ts'

// The local slot is a display guard, not authorization. The member endpoints
// still verify the server-side identity and calculate the caller's own prize.
function memberSlot() {
  try { return isAccountBound() ? slotKey() : null } catch { return null }
}
function refreshBoards() {
  for (const root of document.querySelectorAll('.lx.lb')) root.dispatchEvent(new Event('reload-board'))
}
window.addEventListener('gd-auth-changed', refreshBoards)
window.addEventListener('storage', e => {
  if (!e.key || e.key === 'gd.privy.userId' || e.key === 'gd.privy.username') refreshBoards()
})
const money = (n: number): string => `$${Math.round(n).toLocaleString('en-US')}`

type Entry = { rank: number; name: string; user?: string; passed: number; verified?: number; streak?: number; me?: boolean }
type Win = { rank: number; name: string; user?: string; gained: number; streak?: number; me?: boolean }
type Board = {
  total: number; players?: number; weekStart: number; weekEnd: number; rewards: number[]; firstPayout: number
  finished: Entry[]; climbing: Entry[]; me: { rank: number; passed: number; finished: boolean } | null
  weekMe?: { rank: number; gained: number } | null
  week: Win[]; lastWeek: Win[]; reward: { rank: number; amount: number; fresh: boolean; period: string } | null
  claim?: { rank: number; amount: number; period: string; claimed: boolean } | null
}

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n
}
const MEDAL = ['🥇', '🥈', '🥉']
/** Players show by @username on the board (the owner's call: a username is unique, a display name is not). */
const tag = (e: { name: string; user?: string }) => (e.user ? `@${e.user}` : e.name)
/** "4 days 6 h" until the week's race closes. */
const left = (end: number) => {
  const ms = Math.max(0, end - Date.now()), d = Math.floor(ms / 86400000), hrs = Math.floor((ms % 86400000) / 3600000), m = Math.floor((ms % 3600000) / 60000)
  return d ? `${d} day${d === 1 ? '' : 's'} ${hrs} h` : hrs ? `${hrs} h ${m} min` : `${m} min`
}
const day = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Lagos' })

async function call(op: 'lb' | 'lb-claim', owner: string): Promise<Response | 'signin'> {
  if (!owner || memberSlot() !== owner) return 'signin'
  const { accessToken } = await import('./login.ts')
  const t = await accessToken()
  const near = heldNearProof()
  if ((!t && !near) || memberSlot() !== owner) return 'signin'
  return fetch(`/api/profile?op=${op}`, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(16_000),
    headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) },
    body: JSON.stringify(t ? {} : { near }),
  })
}

async function fetchBoard(owner: string): Promise<Board | 'signin' | 'error'> {
  try {
    const r = await call('lb', owner)
    if (r === 'signin' || r.status === 401 || r.status === 404) return 'signin'
    if (!r.ok) return 'error'
    return await r.json() as Board
  } catch { return 'error' }
}

/** The Claim key for last week's top 3. The server records the prize once; only a fresh claim is added here. */
function claimKey(c: NonNullable<Board['claim']>, owner: string): HTMLElement {
  const box = h('div', `lb-prize${c.claimed ? '' : ' fresh'}`)
  const words = h('div', 'lb-prize-words')
  words.append(h('b', '', `${MEDAL[c.rank - 1]} You finished #${c.rank} last week`), h('span', '', c.claimed ? `${money(c.amount)} in-game cash claimed.` : `Your prize: ${money(c.amount)} in-game cash.`))
  box.append(words)
  if (c.claimed) return box
  const btn = h('button', 'lb-claim', `Claim ${money(c.amount)}`); btn.type = 'button'
  btn.onclick = async () => {
    btn.disabled = true; btn.textContent = 'Claiming…'
    try {
      const r = await call('lb-claim', owner)
      const j = r === 'signin' ? null : await r.json().catch(() => null) as { ok?: boolean; fresh?: boolean; amount?: number; rank?: number; period?: string; error?: string } | null
      if (memberSlot() !== owner) return
      if (r !== 'signin' && r.ok && j?.ok && j.amount === c.amount && j.rank === c.rank && j.period === c.period && typeof j.fresh === 'boolean') {
        if (j.fresh) creditBoardReward(c.amount, c.rank)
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

/** Open a player's profile (message them, see their CV, invite them home): main.ts listens for this. */
const openPlayer = (user?: string) => { if (user) window.dispatchEvent(new CustomEvent('gd:player-profile', { detail: user })) }
const tappable = (n: HTMLElement, user: string | undefined, name: string) => {
  if (!user) return
  n.classList.add('tap'); n.tabIndex = 0; n.setAttribute('role', 'button'); n.setAttribute('aria-label', `Open ${name}'s profile`)
  n.onclick = () => openPlayer(user)
  n.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openPlayer(user) } }
}

const streakText = (n: number) => h('small', 'lb-checkin', `${n}-day check-in streak`)

function row(e: Entry, total: number): HTMLElement {
  const li = h('li', `lb-row${e.me ? ' me' : ''}`)
  const bar = h('div', 'lx-bar'); const fill = h('i'); fill.style.width = `${Math.round((e.passed / total) * 100)}%`; bar.append(fill)
  const mid = h('div', 'lb-mid'); const nm = h('b', '', e.me ? `${tag(e)} (you)` : tag(e))
  if (e.verified) { const v = h('span', 'lb-ok', '✓'); v.title = `${e.verified} lesson${e.verified === 1 ? '' : 's'} checked by an exam graded on the server`; nm.append(' ', v) }
  mid.append(nm)
  if (e.streak) mid.append(streakText(e.streak))
  mid.append(bar)
  li.append(h('span', 'lb-pos', `#${e.rank}`), mid, h('span', 'lb-n', `${e.passed}/${total}`))
  if (e.user) li.append(h('span', 'lb-chev'))
  tappable(li, e.user, tag(e))
  return li
}

function podium(list: Win[], rewards: number[], empty: string): HTMLElement {
  const box = h('div', 'lb-podium')
  if (!list.length) { box.append(h('p', 'muted lb-empty', empty)); return box }
  // 2nd, 1st, 3rd: the winner stands tallest in the middle.
  for (const i of [1, 0, 2]) {
    const w = list[i]
    const step = h('div', `lb-step s${i + 1}${w ? '' : ' none'}${w?.me ? ' me' : ''}`)
    step.append(h('span', 'lb-medal', MEDAL[i]!), h('b', '', w ? tag(w) : '—'), h('small', '', w ? `${w.gained} lesson${w.gained === 1 ? '' : 's'} this week${w.me ? ' · you' : ''}` : 'open'), h('em', '', money(rewards[i]!)))
    if (w?.streak) step.insertBefore(streakText(w.streak), step.lastChild)
    if (w) tappable(step, w.user, tag(w))
    box.append(step)
  }
  return box
}

/** The leaderboard view. `back` is the Campus "back" key supplied by the caller. */
export function renderLeaderboard(back: HTMLElement): HTMLElement {
  const root = h('div', 'lx lb')
  root.append(back, h('p', 'lx-sub', 'Lessons leaderboard'))
  const body = h('div', 'lb-body'); root.append(body)
  let generation = 0
  const load = async () => {
    const request = ++generation
    const owner = memberSlot()
    if (!owner) return renderGuestBoard(body, 'guest', load)
    body.replaceChildren(h('p', 'muted', 'Loading the board…'))
    const b = await fetchBoard(owner)
    if (request !== generation || memberSlot() !== owner) return
    if (b === 'signin' || b === 'error') return renderGuestBoard(body, b === 'signin' ? 'expired' : 'offline', load)
    body.replaceChildren()
    const total = b.total
    if (b.claim) body.append(claimKey(b.claim, owner))
    const share = h('button', 'lb-share', 'Share the leaderboard'); share.type = 'button'; share.onclick = () => shareBoard(b)
    body.append(share)
    // Two different races, said plainly: this week's (lessons passed since Monday, for the prizes) and all time.
    body.append(h('p', 'lb-sub', `This week's race · ${day(b.weekStart)} to ${day(b.weekEnd - 1)} · lessons passed this week`))
    body.append(podium(b.week, b.rewards, 'No lessons passed yet this week. The first pass takes the top step.'))
    if (b.weekMe) body.append(h('p', 'lb-week-me', b.weekMe.gained ? `You this week: ${b.weekMe.gained} lesson${b.weekMe.gained === 1 ? '' : 's'} · #${b.weekMe.rank} in the race` : `You this week: no lessons yet. Lessons passed before Monday count on the all-time list below, not in this week's race. Pass one now to get on the podium.`))
    // The prizes, at a glance: three prize chips, the time left, and how to win in three short steps.
    const rules = h('div', 'lb-rules lb-rules2')
    const top = h('div', 'lb-r-top'); top.append(h('b', '', '🏆 Weekly prizes'), h('span', 'lb-r-left', `Ends in ${left(b.weekEnd)}`))
    const chips = h('div', 'lb-r-chips')
    ;['1st', '2nd', '3rd'].forEach((place, i) => { const c = h('div', `lb-r-chip c${i + 1}`); c.append(h('span', '', `${MEDAL[i]} ${place}`), h('b', '', money(b.rewards[i]!))); chips.append(c) })
    const how = h('ol', 'lb-r-how')
    for (const line of ['Pass lessons this week', 'The most passes wins', 'Claim it here next week']) how.append(h('li', '', line))
    rules.append(top, chips, how, h('small', '', `In-game cash only: no real money, no tokens. Each prize is claimed once.${b.firstPayout > Date.now() ? ` First payout ${day(b.firstPayout)}.` : ''}`))
    body.append(rules)
    if (b.lastWeek.length) { body.append(h('p', 'lb-sub', 'Last week’s winners')); body.append(podium(b.lastWeek, b.rewards, '')) }
    body.append(h('p', 'lb-sub lb-alltime', 'All time · every lesson you have ever passed'))
    if (b.me) body.append(h('p', 'lb-you', b.me.finished ? `You finished all ${total} lessons · #${b.me.rank} among graduates` : `You, all time: ${b.me.passed} of ${total} lessons · #${b.me.rank} on the way`))
    else body.append(h('p', 'lb-you', `You are not on the board yet. Pass a lesson at Campus to join (${total} lessons in all).`))
    body.append(h('p', 'lb-sub', `🎓 Graduates · passed all ${total} lessons · ${b.finished.length}`))
    const fin = h('ol', 'lb-list'); if (!b.finished.length) fin.append(h('li', 'muted lb-empty', 'Nobody has passed every lesson yet. The first graduate leads this list.')); for (const e of b.finished) fin.append(row(e, total)); body.append(fin)
    body.append(h('p', 'lb-sub', `On the way · ranked by lessons passed${b.players ? ` · ${b.players.toLocaleString('en-US')} learners` : ''}`))
    const way = h('ol', 'lb-list'); if (!b.climbing.length) way.append(h('li', 'muted lb-empty', 'No one yet.')); for (const e of b.climbing) way.append(row(e, total)); body.append(way)
    body.append(h('p', 'muted lb-fine', 'Tap a player to open their profile: message them, see their CV, or invite them home. A check-in streak counts consecutive daily check-ins, not total days played. Every signed-in player with a passed lesson is on the board, new players as soon as their progress saves. ✓ marks lessons also passed in the certificate exam, graded on the server.'))
  }
  root.addEventListener('reload-board', load)
  void load()
  return root
}

// ---- Share: a picture card of the board (this week's podium, last week's winners, your place) ----
const FONT = '"Inter Variable", Inter, system-ui, sans-serif'
const logo = new Image(); logo.decoding = 'async'; logo.src = '/brand/logo-new.webp'
const fit = (g: CanvasRenderingContext2D, t: string, max: number) => { let x = t; while (g.measureText(x).width > max && x.length > 3) x = `${x.slice(0, -2)}…`; return x }

function drawBoard(c: HTMLCanvasElement, b: Board): void {
  const W = 1080, H = 1350
  c.width = W; c.height = H
  const g = c.getContext('2d')!
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#120f08'); bg.addColorStop(1, '#2b2110')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  const glow = g.createRadialGradient(W / 2, 520, 40, W / 2, 520, 640); glow.addColorStop(0, 'rgba(242,201,110,0.28)'); glow.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = glow; g.fillRect(0, 0, W, H)
  if (logo.complete && logo.naturalWidth) { const w = 240, hh = w * logo.naturalHeight / logo.naturalWidth; g.drawImage(logo, 80, 70, w, hh) }
  else { g.fillStyle = '#17f790'; g.font = `900 52px ${FONT}`; g.fillText('GRIND DISTRICT', 80, 140) }
  const winners = b.lastWeek.length ? b.lastWeek : b.week
  const label = b.lastWeek.length ? 'Last week\u2019s winners' : 'This week\u2019s race'
  g.fillStyle = '#f2c96e'; g.font = `800 34px ${FONT}`; g.fillText('LESSONS LEADERBOARD', 82, 336)
  g.fillStyle = '#ffffff'; g.font = `900 76px ${FONT}`; g.fillText(label, 80, 420)
  // the podium: 2nd, 1st, 3rd
  const cols = [[1, 200, 300], [0, 540, 380], [2, 880, 250]] as const
  for (const [i, x, hgt] of cols) {
    const w = winners[i], top = 1010 - hgt
    const grad = g.createLinearGradient(0, top, 0, 1010); grad.addColorStop(0, i === 0 ? 'rgba(250,226,160,0.55)' : 'rgba(255,255,255,0.14)'); grad.addColorStop(1, 'rgba(255,255,255,0.03)')
    g.fillStyle = grad; g.beginPath(); g.roundRect(x - 140, top, 280, hgt, [22, 22, 0, 0]); g.fill()
    g.textAlign = 'center'
    g.font = `400 84px ${FONT}`; g.fillText(MEDAL[i]!, x, top - 40)
    g.fillStyle = '#ffffff'; g.font = `800 40px ${FONT}`; g.fillText(fit(g, w ? tag(w) : 'Open', 260), x, top + 70)
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.font = `600 30px ${FONT}`; g.fillText(w ? `${w.gained} lesson${w.gained === 1 ? '' : 's'}` : 'your spot?', x, top + 115)
    g.fillStyle = '#f2c96e'; g.font = `800 36px ${FONT}`; g.fillText(money(b.rewards[i]!), x, top + 170)
    g.textAlign = 'left'
  }
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(80, 1040, W - 160, 2)
  const s = getSave()
  const mine = b.me ? (b.me.finished ? `I passed all ${b.total} lessons · #${b.me.rank} graduate` : `Me: ${b.me.passed} of ${b.total} lessons · #${b.me.rank}`) : `${b.total} free lessons · weekly prizes`
  g.fillStyle = '#ffffff'; g.font = `800 44px ${FONT}`; g.fillText(fit(g, mine, W - 160), 82, 1120)
  g.fillStyle = 'rgba(255,255,255,0.65)'; g.font = `600 30px ${FONT}`; g.fillText(fit(g, `${s.username ? `@${s.username} · ` : ''}Learn Web3 free, win in-game prizes every week`, W - 160), 82, 1175)
  g.fillStyle = '#17f790'; g.font = `700 36px ${FONT}`; g.fillText('grinddistrict.app', 82, 1250)
}

function shareBoard(b: Board): void {
  const toast = (m: string) => window.dispatchEvent(new CustomEvent('gd:toast', { detail: m }))
  // The share window takes the modal's place on top; the Players window (if open) waits underneath and comes back.
  const under = document.getElementById('gd-modal')
  if (under) { under.id = 'gd-modal-under'; under.style.display = 'none' }
  const shade = h('div', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', 'Share the leaderboard')
  const card = h('div', 'gm-card pnl-share')
  const close = () => { shade.remove(); if (under?.isConnected) { under.id = 'gd-modal'; under.style.display = '' } }
  const head = h('div', 'gm-head'), t = h('div')
  t.append(h('p', 'gm-kick', 'Share'), h('h3', 'gm-title', b.lastWeek.length ? 'The winners' : 'The leaderboard'))
  const x = h('button', 'gm-key gm-ghost', 'Close'); x.type = 'button'; x.onclick = close
  head.append(t, x)
  const cv = h('canvas', 'pnl-canvas')
  const paint = () => drawBoard(cv, b)
  paint(); if (!logo.complete) logo.onload = paint
  const top = (b.lastWeek.length ? b.lastWeek : b.week)[0]
  const text = () => top ? `${tag(top)} ${b.lastWeek.length ? 'won' : 'leads'} the Grind District lessons leaderboard${b.me ? `; I'm on ${b.me.passed} of ${b.total} lessons` : ''}. Free Web3 lessons, weekly prizes:` : 'The Grind District lessons leaderboard is open: free Web3 lessons, weekly prizes. Take the top step:'
  const link = async () => { const { shareLink } = await import('./share.ts'); return shareLink('/', 'invite', getSave().username) }
  const file = () => new Promise<File | null>((ok) => cv.toBlob((bl) => ok(bl ? new File([bl], 'grind-district-leaderboard.png', { type: 'image/png' }) : null), 'image/png'))
  const keys = h('div', 'gm-keys')
  const key = (label: string, cls: string, run: () => void) => { const k = h('button', `gm-key ${cls}`, label); k.type = 'button'; k.onclick = run; keys.append(k) }
  key('Share', 'gm-go', () => void file().then(async (f) => {
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
    if (f && nav.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: `${text()} ${await link()}` }) } catch { /* cancelled */ } return }
    if (f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(a.href), 10000); toast('Leaderboard card saved to your downloads.') }
  }))
  key('Post on 𝕏', 'gm-ghost', () => void link().then((l) => { window.open(`https://x.com/intent/post?text=${encodeURIComponent(text())}&url=${encodeURIComponent(l)}`, '_blank', 'noopener') }))
  key('Save to My Gallery', 'gm-ghost', () => void file().then(async (f) => {
    if (!f) return
    const { saveMedia } = await import('./media.ts')
    toast((await saveMedia('screenshot', f, { title: 'Lessons leaderboard' })) ? 'Saved to My Gallery.' : 'Could not save here (storage full or a private window).')
  }))
  card.append(head, cv, keys, h('p', 'gm-sub', 'In-game prizes only. No real money, no tokens.'))
  shade.append(card)
  shade.onclick = (e) => { if (e.target === shade) close() }
  document.body.append(shade)
}
