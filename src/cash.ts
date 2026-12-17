// Send, request and receive IN-GAME cash between players (never on-chain). The server (api/_cash.ts and the
// cash_* tables) checks every move; the save keeps its own cash number as before (save format unchanged).
// Sync: transfers the server settled but this save has not applied yet come back as "pending"; each is applied
// once (ids remembered beside the save in localStorage), then the save's cash is reported back.
import { getSave, earnCash, applyCashDebit } from './state.ts'
import { transferQuote } from './economy.ts'

export type CashItem = { id: number; dir: 'in' | 'out'; other: string; amount: number; fee: number; net: number; note: string | null; at?: string }
export type CashRequest = { id: number; dir: 'asked' | 'asked-you'; other: string; amount: number; note: string | null; status: string; at: string }
export type CashState = { me: string; balance: number; pending: CashItem[]; history: CashItem[]; requests: CashRequest[] }
type Out<T> = { ok: boolean; data: T & { error?: string } }

const usd = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const money = usd
export const signedIn = (): boolean => { try { return !!localStorage.getItem('gd.privy.username') && (localStorage.getItem('gd.privy.userId') ?? '').startsWith('did:privy:') } catch { return false } }
export const myName = (): string => { try { return localStorage.getItem('gd.privy.username') ?? '' } catch { return '' } }
const appliedKey = () => { try { return `gd.cash.applied.v1:${localStorage.getItem('gd.privy.userId') ?? ''}` } catch { return 'gd.cash.applied.v1' } }
const applied = (): number[] => { try { const v = JSON.parse(localStorage.getItem(appliedKey()) ?? '[]'); return Array.isArray(v) ? v.filter((n) => Number.isInteger(n)) : [] } catch { return [] } }
const remember = (ids: number[]) => { try { localStorage.setItem(appliedKey(), JSON.stringify([...new Set([...applied(), ...ids])].slice(-500))) } catch { /* private mode */ } }

async function call<T>(op: string, body: Record<string, unknown>): Promise<Out<T>> {
  try {
    const token = await import('./login.ts').then((m) => m.accessToken()).catch(() => null)
    if (!token) return { ok: false, data: { error: 'Sign in to send and receive cash' } as T & { error?: string } }
    const r = await fetch(`/api/wallet?op=${op}`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body) })
    const data = (await r.json().catch(() => ({ error: 'Something went wrong' }))) as T & { error?: string }
    return { ok: r.ok, data }
  } catch { return { ok: false, data: { error: 'You look offline. Nothing was moved.' } as T & { error?: string } } }
}

/** Apply settled transfers to the save, once each. Returns how many were new. */
function applyPending(items: CashItem[]): number {
  const done = new Set(applied())
  const fresh: number[] = []
  for (const t of items ?? []) {
    if (done.has(t.id)) { fresh.push(t.id); continue }
    if (t.dir === 'in') earnCash(t.net, `Received from @${t.other}`, `${usd(t.amount)} sent, ${usd(t.fee)} city fee.${t.note ? ` "${t.note}"` : ''}`)
    else applyCashDebit(t.amount, `Sent to @${t.other}`, `They got ${usd(t.net)}, ${usd(t.fee)} city fee.${t.note ? ` "${t.note}"` : ''}`)
    fresh.push(t.id)
  }
  remember(fresh)
  return fresh.length
}
const body = () => ({ cash: getSave().ledger, applied: applied() })

/** Bring the save and the server in step. Safe to call any time; guests get null. */
export async function syncCash(): Promise<Out<CashState> | null> {
  if (!signedIn()) return null
  let r = await call<CashState>('cash-sync', body())
  if (r.ok && r.data.pending?.length) { applyPending(r.data.pending); r = await call<CashState>('cash-sync', body()) }
  return r
}
export async function sendCash(to: string, amount: number, note = '', expectedBps?: number): Promise<Out<CashState & { transfer: { amount: number; fee: number; net: number }; to: string }>> {
  await syncCash()
  const r = await call<CashState & { transfer: { amount: number; fee: number; net: number }; to: string }>('cash-send', { to, amount, note, expectedBps, ...body() })
  if (r.ok && r.data.pending?.length) { applyPending(r.data.pending); void call('cash-sync', body()) }
  return r
}
export async function requestCash(to: string, amount: number, note = '', expectedBps?: number): Promise<Out<{ request: { id: number; amount: number }; to: string }>> {
  return call('cash-request', { to, amount, note, expectedBps })
}
export async function answerRequest(id: number, accept: boolean, expectedBps?: number): Promise<Out<CashState & { answer: { status: string } }>> {
  if (accept) await syncCash()
  const r = await call<CashState & { answer: { status: string } }>('cash-answer', { id, accept, expectedBps, ...body() })
  if (r.ok && r.data.pending?.length) { applyPending(r.data.pending); void call('cash-sync', body()) }
  return r
}

// ---- UI ------------------------------------------------------------------------------------------------------
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const cleanTo = (v: string) => v.trim().replace(/^@+/, '').toLowerCase()

type Rate = { bps: number; legacy: boolean }

// A quote is read-only. Share only simultaneous lookups, never a cached rate across visits.
let reading: Promise<Rate | null> | undefined
function readRate(): Promise<Rate | null> {
  if (!reading) {
    let timer: ReturnType<typeof setTimeout>
    const deadline = new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), 8000) })
    const lookup = call<Rate>('cash-fee', {}).then(({ ok, data }) => {
      if (!ok || (data?.bps !== 0 && data?.bps !== 200) || typeof data.legacy !== 'boolean') return null
      if (data.legacy && data.bps !== 200) return null
      return data
    })
    reading = Promise.race([lookup, deadline]).finally(() => { clearTimeout(timer); reading = undefined })
  }
  return reading
}

function rateControl(button: HTMLButtonElement, quote: HTMLElement, describe: (rate: Rate) => void) {
  const retry = el('button', 'Retry fee check', 'cx-ghost')
  retry.type = 'button'
  retry.hidden = true
  let current: Rate | null = null
  const refresh = async () => {
    retry.hidden = true
    button.disabled = true
    current = null
    quote.textContent = 'Checking the transfer fee…'
    current = await readRate()
    if (!current) {
      quote.textContent = 'Fee unavailable. No transfer made.'
      retry.hidden = false
      return
    }
    describe(current)
    button.disabled = false
  }
  retry.onclick = () => void refresh()
  void refresh()
  return { retry, refresh, get: () => current }
}

function quoteText(rate: Rate, amount: number, mode: 'send' | 'request' | 'accept') {
  const label = rate.legacy ? 'Estimate: ' : ''
  if (!Number.isFinite(amount) || amount <= 0) return mode === 'request' ? 'Nothing moves until they tap Accept.' : label + 'City fee: ' + (rate.bps / 100) + '%.'
  const q = transferQuote(amount, rate.bps)
  const who = mode === 'request' ? 'If they accept, you get ' : 'They get '
  return label + who + usd(q.net) + '. City fee: ' + usd(q.fee) + ' (' + (rate.bps / 100) + '%).'
}

/** The guest message: only verified, signed-in players can move cash. */
function guestNote(): HTMLElement {
  const d = el('div', '', 'cx-guest')
  d.append(el('b', 'Sign in to send and receive cash'), el('span', 'Guests cannot send or request money. Sign in with email, Google or X and claim a @username.'))
  return d
}

/** Send or request form. onDone gets a one-line summary (used by chat to post a card). */
export function cashForm(mode: 'send' | 'request', o: { to?: string; lockTo?: boolean; onDone?: (summary: string, kind: 'send' | 'request') => void } = {}): HTMLElement {
  const box = el('div', '', `cx-form cx-${mode}`)
  if (!signedIn()) { box.append(guestNote()); return box }
  const toIn = el('input', '', 'cx-in'); toIn.placeholder = '@username'; toIn.autocomplete = 'off'; toIn.setAttribute('aria-label', 'Player @username'); toIn.value = o.to ? `@${o.to}` : ''
  if (o.lockTo) toIn.readOnly = true
  const amt = el('input', '', 'cx-in'); amt.placeholder = 'Amount in $'; amt.inputMode = 'decimal'; amt.setAttribute('aria-label', 'Amount')
  const noteIn = el('input', '', 'cx-in'); noteIn.placeholder = 'Note (optional)'; noteIn.maxLength = 80; noteIn.setAttribute('aria-label', 'Note')
  for (const i of [toIn, amt, noteIn]) i.onkeydown = (e) => e.stopPropagation()
  const quote = el('p', '', 'cx-quote')
  const go = el('button', mode === 'send' ? 'Review' : 'Send request', 'cx-go'); go.type = 'button'
  const msg = el('p', '', 'cx-msg'); msg.setAttribute('role', 'status')
  let armed = ''
  const describe = (r: Rate) => { quote.textContent = quoteText(r, Number(amt.value), mode) }
  const rate = rateControl(go, quote, describe)
  const paint = () => {
    armed = ''; if (mode === 'send') go.textContent = 'Review'
    const r = rate.get()
    if (r) describe(r)
  }
  amt.oninput = paint; toIn.oninput = paint; paint()
  go.onclick = async () => {
    const fee = rate.get()
    if (!fee || go.disabled) return
    const to = cleanTo(toIn.value), n = Math.round(Number(amt.value) * 100) / 100
    if (!/^[a-z0-9_]{3,16}$/.test(to)) { msg.textContent = 'Enter their @username.'; return }
    if (to === myName().toLowerCase()) { msg.textContent = 'Pick another player.'; return }
    if (!(n >= 1 && n <= 1_000_000)) { msg.textContent = 'Amount must be between $1 and $1,000,000.'; return }
    if (mode === 'send' && n > getSave().ledger) { msg.textContent = `You have ${usd(getSave().ledger)} in cash.`; return }
    const key = `${to}|${n}`
    if (mode === 'send' && armed !== key) { armed = key; go.textContent = `Confirm: send ${usd(n)} to @${to}`; msg.textContent = 'Check the @username. Sent cash cannot be taken back.'; return }
    go.disabled = true; msg.textContent = mode === 'send' ? 'Sending…' : 'Sending request…'
    const r = mode === 'send' ? await sendCash(to, n, noteIn.value, fee.bps) : await requestCash(to, n, noteIn.value, fee.bps)
    go.disabled = false; armed = ''
    if (!r.ok) { msg.textContent = r.data.error ?? 'Could not do that. Nothing was moved.'; paint(); void rate.refresh(); return }
    if (mode === 'send') {
      const t = (r.data as { transfer: { amount: number; net: number } }).transfer
      msg.textContent = `Sent ${usd(t.amount)} to @${to}. They got ${usd(t.net)}.`
      o.onDone?.(`💸 Sent you ${usd(t.amount)} in-game cash (you get ${usd(t.net)})${noteIn.value.trim() ? `: ${noteIn.value.trim()}` : ''}`, 'send')
    } else {
      msg.textContent = `Request for ${usd(n)} sent to @${to}. Nothing moves until they accept.`
      o.onDone?.(`🧾 Requested ${usd(n)} in-game cash${noteIn.value.trim() ? `: ${noteIn.value.trim()}` : ''}. Tap Accept or Decline above, or open Wallet.`, 'request')
    }
    amt.value = ''; noteIn.value = ''; paint()
    window.dispatchEvent(new CustomEvent('gd-cash'))
  }
  box.append(toIn, amt, noteIn, quote, rate.retry, go, msg)
  return box
}

/** A request card with Accept and Decline (for requests sent to you) or its status. */
export function requestCard(r: CashRequest, after?: () => void): HTMLElement {
  const c = el('div', '', `cx-card cx-req ${r.status}`)
  const top = el('div', '', 'cx-card-top')
  top.append(el('b', r.dir === 'asked-you' ? `@${r.other} asks for ${usd(r.amount)}` : `You asked @${r.other} for ${usd(r.amount)}`), el('span', r.status === 'pending' ? 'Waiting' : r.status[0]!.toUpperCase() + r.status.slice(1), 'cx-pill'))
  c.append(top)
  if (r.note) c.append(el('small', `"${r.note}"`, 'cx-note'))
  if (r.dir === 'asked-you' && r.status === 'pending') {
    const row = el('div', '', 'cx-acts'), msg = el('small', '', 'cx-msg')
    let pending = false
    const act = (label: string, accept: boolean, cls: string) => {
      const b = el('button', label, cls); b.type = 'button'
      b.onclick = async () => {
        const fee = rate.get()
        if (pending || (accept && !fee)) return
        if (accept && r.amount > getSave().ledger) { msg.textContent = `You have ${usd(getSave().ledger)} in cash.`; return }
        pending = true
        for (const x of row.querySelectorAll('button')) (x as HTMLButtonElement).disabled = true
        msg.textContent = accept ? 'Paying…' : 'Declining…'
        const a = await answerRequest(r.id, accept, accept ? fee?.bps : undefined)
        if (!a.ok) { pending = false; msg.textContent = a.data.error ?? 'Could not do that'; for (const x of row.querySelectorAll('button')) (x as HTMLButtonElement).disabled = false; void rate.refresh(); return }
        msg.textContent = accept ? `Paid ${usd(r.amount)} to @${r.other}.` : 'Declined. Nothing moved.'
        row.remove(); quote.remove(); rate.retry.remove(); window.dispatchEvent(new CustomEvent('gd-cash')); after?.()
      }
      return b
    }
    const pay = act(`Accept and pay ${usd(r.amount)}`, true, 'cx-go')
    const quote = el('small', '', 'cx-quote')
    const rate = rateControl(pay, quote, (s) => { quote.textContent = quoteText(s, r.amount, 'accept') })
    row.append(act('Decline', false, 'cx-ghost'), pay)
    c.append(quote, rate.retry, row, msg)
  }
  return c
}

/** History rows: sent and received, newest first. */
export function historyList(items: CashItem[]): HTMLElement {
  const box = el('div', '', 'cx-hist')
  if (!items.length) { box.append(el('p', 'No player transfers yet.', 'cx-empty')); return box }
  for (const t of items) {
    const r = el('div', '', `cx-row ${t.dir}`)
    const mid = el('div'); mid.append(el('b', t.dir === 'in' ? `From @${t.other}` : `To @${t.other}`), el('small', `${t.at ? new Date(t.at).toLocaleDateString() : ''}${t.note ? ` · ${t.note}` : ''}`))
    r.append(mid, el('b', t.dir === 'in' ? `+${usd(t.net)}` : `-${usd(t.amount)}`, 'cx-amt'))
    box.append(r)
  }
  return box
}

/** Requests and history under the Send tab. Loads from the server (and syncs the save first). */
export function cashActivity(): HTMLElement {
  const box = el('div', '', 'cx-activity')
  if (!signedIn()) return box
  const load = async () => {
    box.replaceChildren(el('p', 'Loading transfers…', 'cx-empty'))
    const s = await syncCash()
    if (!s || !s.ok) { box.replaceChildren(el('p', s?.data.error ?? 'Transfers are not available right now.', 'cx-empty')); return }
    const open = s.data.requests.filter((r) => r.status === 'pending')
    box.replaceChildren()
    if (open.length) { box.append(el('h4', 'Requests', 'cx-h')); for (const r of open) box.append(requestCard(r, () => void load())) }
    box.append(el('h4', 'History', 'cx-h'), historyList(s.data.history))
  }
  void load()
  return box
}

/** Receive: your @username and a Copy button. */
export function receiveBox(): HTMLElement {
  const box = el('div', '', 'cx-receive')
  if (!signedIn()) { box.append(guestNote()); return box }
  const name = myName()
  box.append(el('small', 'Players send cash to your @username', 'cx-kick'), el('b', `@${name}`, 'cx-handle'))
  const copy = el('button', 'Copy username', 'cx-go'); copy.type = 'button'
  copy.onclick = () => { void navigator.clipboard?.writeText(`@${name}`).then(() => { copy.textContent = 'Copied ✓' }).catch(() => { copy.textContent = `@${name}` }) }
  box.append(copy, el('p', `Senders see the transfer fee before confirming. In-game cash only, never crypto.`, 'cx-empty'))
  return box
}

/** A small sheet with Send and Request for one player (used from a chat conversation). */
export function openCashSheet(to: string, onDone: (summary: string, kind: 'send' | 'request') => void): void {
  document.getElementById('cx-sheet')?.remove()
  const shade = el('div', '', 'cx-shade'); shade.id = 'cx-sheet'; shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-label', `Send or request cash with @${to}`)
  const card = el('div', '', 'cx-sheet-card')
  const close = () => shade.remove()
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'cx-sheet-head'); const x = el('button', '×', 'cx-x'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close
  head.append(el('b', `Cash with @${to}`), x)
  const bal = el('p', `Your cash: ${usd(getSave().ledger)}`, 'cx-bal')
  const tabs = el('div', '', 'cx-tabs'), pane = el('div', '', 'cx-pane')
  const show = (m: 'send' | 'request') => { for (const b of tabs.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.m === m)); pane.replaceChildren(cashForm(m, { to, lockTo: true, onDone: (s, k) => { onDone(s, k); window.setTimeout(close, 1200) } })) }
  for (const m of ['send', 'request'] as const) { const b = el('button', m === 'send' ? 'Send' : 'Request', 'cx-tab'); b.type = 'button'; b.dataset.m = m; b.onclick = () => show(m); tabs.append(b) }
  card.append(head, bal, tabs, pane); shade.append(card); document.body.append(shade)
  show('send')
}

/** The Players cash hub from the Balance sheet: Send, Request and Receive, with requests and history. */
export function openCashHub(start: 'send' | 'request' | 'receive' = 'send'): void {
  document.getElementById('cx-sheet')?.remove()
  const shade = el('div', '', 'cx-shade'); shade.id = 'cx-sheet'; shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-label', 'Send and receive cash')
  const card = el('div', '', 'cx-sheet-card cx-hub')
  const close = () => shade.remove()
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'cx-sheet-head'); const x = el('button', '×', 'cx-x'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close
  head.append(el('b', 'Send and receive cash'), x)
  const bal = el('p', `Your cash: ${usd(getSave().ledger)}`, 'cx-bal')
  const repaint = () => { bal.textContent = `Your cash: ${usd(getSave().ledger)}` }
  window.addEventListener('gd-cash', repaint)
  const tabs = el('div', '', 'cx-tabs'), pane = el('div', '', 'cx-pane')
  const show = (m: 'send' | 'request' | 'receive') => {
    for (const b of tabs.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.m === m))
    if (m === 'receive') pane.replaceChildren(receiveBox(), cashActivity())
    else pane.replaceChildren(cashForm(m, { onDone: () => window.setTimeout(repaint, 300) }), cashActivity())
  }
  for (const m of ['send', 'request', 'receive'] as const) { const b = el('button', m[0]!.toUpperCase() + m.slice(1), 'cx-tab'); b.type = 'button'; b.dataset.m = m; b.onclick = () => show(m); tabs.append(b) }
  card.append(head, bal, tabs, pane); shade.append(card); document.body.append(shade)
  show(start)
}
