// "Mint as NFT" for a certificate, on Base mainnet only. Lazy-loaded by the certificate dialog. A soulbound
// certificate goes to the player's game wallet (Privy) and the player pays the network fee. A certificate minted on
// NEAR earlier is shown read-only as legacy; nothing new is minted there. Hidden behind env: with no Base contract
// configured the panel is not shown.
import { encodeAbiParameters, encodeFunctionData, keccak256, decodeFunctionResult } from 'viem'
import { getSave } from './state.ts'
import { gameWalletAddress } from './privyWallet.ts'
import { adoptCertId } from './certs.ts'
import { track } from './track.ts'
import type { SkillId } from './logic.ts'
import { takeExam, heldTicket, verifyLesson, rememberPass } from './certExam.ts'
import { withBuilderCode } from './builderCode.ts'
import { baseCertChain, evmNftUrl, evmTxUrl, type EvmCertChain } from './chains/router.ts'
import { CHAIN_LOGOS } from './chains/certLogos.ts'
import './certMint.css'

/** Base with its configured certificate contract, or null while minting is off. */
type BaseLive = EvmCertChain & { contract: `0x${string}` }
const BASE: BaseLive | null = baseCertChain(import.meta.env as Record<string, string | undefined>)
export const baseMintOn = () => !!BASE
/** Legacy NEAR certificate contract: read-only, so certificates minted there earlier still show. */
const NEAR_LEGACY = String(import.meta.env.VITE_CERT_NFT_NEAR ?? '').trim()
const nearLegacyOn = () => /^[a-z0-9._-]{2,64}$/.test(NEAR_LEGACY)
const NEAR_LEGACY_TESTNET = NEAR_LEGACY.endsWith('.testnet')
const NEAR_RPC = NEAR_LEGACY_TESTNET ? 'https://rpc.testnet.near.org' : 'https://rpc.mainnet.near.org'
const NEARBLOCKS = NEAR_LEGACY_TESTNET ? 'https://testnet.nearblocks.io' : 'https://nearblocks.io'

const VOUCHER_TUPLE = {
  type: 'tuple', name: 'v', components: [
    { name: 'to', type: 'address' }, { name: 'courseId', type: 'string' }, { name: 'courseTitle', type: 'string' },
    { name: 'playerName', type: 'string' }, { name: 'username', type: 'string' }, { name: 'rank', type: 'string' },
    { name: 'issuedAt', type: 'uint64' }, { name: 'issuedWat', type: 'string' }, { name: 'serial', type: 'string' },
    { name: 'certId', type: 'string' }, { name: 'deadline', type: 'uint64' },
  ],
} as const
const ABI = [
  { type: 'function', name: 'mint', stateMutability: 'nonpayable', inputs: [VOUCHER_TUPLE, { name: 'signature', type: 'bytes' }], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'tokenOfKey', stateMutability: 'view', inputs: [{ type: 'bytes32' }], outputs: [{ type: 'uint256' }] },
] as const

type Minted = { chain: 'base' | 'near'; tokenId: string; explorer: string; tx?: string }
// A browser can be shared by several learners. The RPC, never a course-only
// local cache, establishes ownership. Retain only a receipt link for a verified
// token on this contract; accounts without a current match see no cached proof.
const txKey = (ch: BaseLive, tokenId: bigint) => `gd.certs.tx:${ch.contract.toLowerCase()}:${tokenId}`
const receipt = (ch: BaseLive, tokenId: bigint): string | undefined => {
  try {
    const hash = localStorage.getItem(txKey(ch, tokenId))
    if (hash && /^0x[0-9a-f]{64}$/i.test(hash)) return hash
  } catch { /* private browsing */ }
  return undefined
}

async function baseTokenOf(ch: BaseLive, username: string, course: string): Promise<bigint> {
  const key = keccak256(encodeAbiParameters([{ type: 'string' }, { type: 'string' }], [username, course]))
  const data = encodeFunctionData({ abi: ABI, functionName: 'tokenOfKey', args: [key] })
  const r = await fetch(ch.rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: ch.contract, data }, 'latest'] }) })
  const j = (await r.json()) as { result?: `0x${string}` }
  if (!j.result) throw new Error('Base RPC error')
  return decodeFunctionResult({ abi: ABI, functionName: 'tokenOfKey', data: j.result }) as bigint
}

/** Legacy NEAR read (view call only, never a transaction). */
async function nearLegacyToken(username: string, course: string): Promise<Minted | null> {
  if (!nearLegacyOn()) return null
  const r = await fetch(NEAR_RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 'gd', method: 'query', params: { request_type: 'call_function', finality: 'final', account_id: NEAR_LEGACY, method_name: 'cert_for', args_base64: btoa(JSON.stringify({ username, course_id: course })) } }) })
  const j = await r.json()
  if (j.error || !j.result?.result) return null
  const t = JSON.parse(new TextDecoder().decode(new Uint8Array(j.result.result))) as { token_id: string } | null
  return t ? { chain: 'near', tokenId: t.token_id, explorer: `${NEARBLOCKS}/nft-token/${NEAR_LEGACY}/${t.token_id}` } : null
}

async function authHeaders(): Promise<{ headers: Record<string, string>; near?: unknown } | null> {
  const { accessToken, syncProgress } = await import('./login.ts')
  const token = await accessToken()
  if (token) { await syncProgress(token).catch(() => false); return { headers: { authorization: `Bearer ${token}` } } }
  const proof = (await import('./state.ts')).heldNearProof()
  if (proof) return { headers: {}, near: proof }
  return null
}

/** The server's record of this certificate (issued on first ask from the synced save): its id and printed serial. */
export async function serverCert(course: SkillId, hintId: string): Promise<{ certId: string; serial: string } | { error: string; exam?: boolean }> {
  const auth = await authHeaders()
  if (!auth) return { error: 'Sign in to your Grind District account to get a share link' }
  const r = await fetch('/api/profile?op=cert-issue', { method: 'POST', headers: { 'content-type': 'application/json', ...auth.headers }, body: JSON.stringify({ course, certId: hintId, ...(auth.near ? { near: auth.near } : {}) }) }).catch(() => null)
  const j = (await r?.json().catch(() => ({}))) as Record<string, unknown> | undefined
  if (!r?.ok || typeof j?.certId !== 'string') return { error: String(j?.error ?? 'Could not reach Grind District'), ...(j?.exam === true ? { exam: true } : {}) }
  return { certId: j.certId, serial: String(j.serial ?? '') }
}
/** The short server-graded exam for this course (a pass is recorded on the server). true = passed. */
export async function certExam(course: SkillId): Promise<boolean> {
  return !!(await takeExam(course, examPost))
}

/** The server-graded certificate exam's two calls (api/_certExam.ts), signed in like every other profile call. */
const examPost = async (op: 'cert-exam' | 'cert-grade' | 'cert-renew', body: Record<string, unknown>) => {
  const auth = await authHeaders()
  if (!auth) return { ok: false, j: { error: 'Sign in to your Grind District account first (Menu > Account), then try again.' } as Record<string, unknown> }
  const r = await fetch(`/api/profile?op=${op}`, { method: 'POST', headers: { 'content-type': 'application/json', ...auth.headers }, body: JSON.stringify({ ...body, ...(auth.near ? { near: auth.near } : {}) }) }).catch(() => null)
  const j = ((await r?.json().catch(() => ({}))) ?? {}) as Record<string, unknown>
  return { ok: !!r?.ok, j }
}

// Retain only the learner's own selections in memory, bound to this save object.
// A new account can adopt that very same save. Loading another account replaces it.
type Course = import('./courses.ts').Course
const pending = new WeakMap<ReturnType<typeof getSave>, Map<SkillId, () => Promise<boolean>>>()
export function verifyCourse(course: Course, picks: readonly (number | null)[], practice?: import('../api/_practice.ts').Attempt) {
  const owner = getSave()
  const attempts = pending.get(owner) ?? new Map()
  pending.set(owner, attempts)
  const actual = [...picks]
  let active: Promise<boolean> | undefined
  const retry = async () => {
    if (getSave() !== owner || !owner.skills[course.id]?.passed) return false
    if (active) return active
    active = verifyLesson(course.id, course.questions, actual, (op, body) =>
      getSave() === owner ? examPost(op, body) : Promise.resolve({ ok: false, j: {} }), practice)
    try {
      const ok = await active
      if (ok && attempts.get(course.id) === retry) attempts.delete(course.id)
      return ok
    } finally { active = undefined }
  }
  attempts.set(course.id, retry)
  return owner.username && owner.username !== 'guest' ? retry() : Promise.resolve(false)
}
export const pendingLesson = (id: SkillId) => pending.get(getSave())?.get(id)

async function voucher(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const auth = await authHeaders()
  if (!auth) throw new Error('Sign in to your Grind District account first (Menu > Account), then try again.')
  const ticket = heldTicket(String(body.course) as SkillId)
  const r = await fetch('/api/profile?op=cert-voucher', { method: 'POST', headers: { 'content-type': 'application/json', ...auth.headers }, body: JSON.stringify({ ...body, ...(ticket ? { ticket } : {}), ...(auth.near ? { near: auth.near } : {}) }) })
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown>
  if (!r.ok) throw new Error(String(j.error ?? 'Could not prepare the mint') + '.')
  return j
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n
}
const linkTo = (href: string, text: string) => { const a = el('a', text); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a }

/** course is a lesson id, or a Campus section id (section-*) for a completed section certificate. */
export function renderMint(root: HTMLElement, course: SkillId | string, certId: string): void {
  root.replaceChildren()
  const ch = BASE
  if (!ch) return
  root.removeAttribute('style')
  root.classList.add('gd-mint')
  const head = el('div', '', 'gm-head')
  const title = el('p', 'Make this permanent', 'gm-title')
  const seal = el('span', 'Soulbound · no money value', 'gm-seal')
  head.append(title, seal)
  const note = el('p', 'Mint to your game wallet on Base. You pay the network fee. This optional certificate cannot be sold or transferred.', 'gm-note')
  const more = el('details', '', 'gm-more')
  const sum = el('summary', 'Fees and what goes on-chain')
  more.append(sum, el('p', 'You pay the network fee yourself, usually a few cents in ETH on Base. Your name, @username, course and issue time become public on-chain. One certificate per course.'))
  const status = el('p', '', 'gm-status'); status.setAttribute('role', 'status')
  const act = el('div', '', 'gm-act')
  const panel = el('div', '', 'gm-panel'); panel.append(status, act)
  const legacy = el('p', '', 'gm-hint'); legacy.hidden = true
  root.append(head, note, more, panel, legacy)
  const logo = (k: string, cls = 'gm-logo') => { const i = el('span', '', cls); i.innerHTML = CHAIN_LOGOS[k] ?? ''; return i }
  const set = (msg: string, ...nodes: HTMLElement[]) => { panel.className = 'gm-panel'; status.textContent = msg; act.replaceChildren(...nodes) }
  const btn = (label: string, fn: () => void) => { const b = el('button', label, 'primary'); b.onclick = fn; return b }
  const keyLink = (href: string, text: string) => { const a = linkTo(href, text); a.className = 'gm-link'; return a }
  const showMinted = (m: Minted) => {
    const card = el('div', '', 'gm-done')
    const badge = el('div', '', 'gm-done-badge'); badge.append(logo('base', 'gm-done-logo'), el('span', '✓', 'gm-done-check'))
    const words = el('div', '', 'gm-done-words')
    words.append(el('p', 'Minted on Base', 'gm-done-title'), el('p', `Token #${m.tokenId} · soulbound to your wallet · every field stored on-chain`, 'gm-done-sub'))
    card.append(badge, words)
    const links = el('div', '', 'gm-links')
    links.append(keyLink(m.explorer, `View on ${ch.explorerName}`))
    if (m.tx) links.append(keyLink(evmTxUrl(ch, m.tx), 'Transaction'))
    links.append(keyLink(`/cert/${certId}`, 'Public certificate page'))
    panel.className = 'gm-panel ok'
    status.textContent = ''
    act.replaceChildren(card, links)
  }
  // Not enough gas: say which token, on Base, to which address; nothing was sent.
  const showGas = (addr: string) => {
    const box = el('div', '', 'gm-gas')
    box.append(logo('base'), el('p', `Your game wallet needs a little ${ch.native} on ${ch.label} for the network fee, usually a few cents. Nothing was sent.`))
    const row = el('div', '', 'gm-addr')
    const code = el('code', `${addr.slice(0, 8)}…${addr.slice(-6)}`)
    const copy = el('button', 'Copy address', 'gm-link'); copy.type = 'button'
    copy.onclick = () => { void navigator.clipboard?.writeText(addr).then(() => { copy.textContent = 'Copied' }).catch(() => { copy.textContent = addr }) }
    row.append(code, copy)
    panel.className = 'gm-panel warn'
    status.textContent = `Add ${ch.native} on ${ch.label}, then mint`
    act.replaceChildren(box, row, btn(`I added ${ch.native}, mint on ${ch.label}`, () => void mint(addr)))
  }
  const username = getSave().username
  const initialWallet = gameWalletAddress()
  // The account can change during the wallet dialog, the RPC wait or a later manual recheck.
  // Never attach a pending transaction, success or receipt to a different player or address.
  const current = () => {
    if (!root.isConnected) return false
    if (getSave().username === username && gameWalletAddress() === initialWallet) return true
    set('Account or wallet changed. Reopen the certificate to check its status.')
    legacy.hidden = true
    return false
  }

  // A legacy NEAR certificate (minted before minting moved to Base only) is shown read-only.
  const showLegacy = (m: Minted) => {
    legacy.replaceChildren(document.createTextNode('Also minted earlier on NEAR (legacy, read-only): '), keyLink(m.explorer, `Token #${m.tokenId}`))
    legacy.hidden = false
  }
  void nearLegacyToken(username, course).then((m) => {
    if (m && current()) showLegacy(m)
  }).catch(() => { /* legacy read is best effort */ })

  let submitted: string | undefined
  const confirmed = (id: bigint) => {
    if (!current()) return
    const tx = submitted ?? receipt(ch, id)
    if (submitted) {
      // A submitted transaction can still fail. Only log the mint once
      // the player's token is visible on Base, including a manual recheck.
      const hash = submitted
      submitted = undefined
      try { localStorage.setItem(txKey(ch, id), hash) } catch { /* private browsing */ }
      track('cert_minted', { course, chain: 'base' })
    }
    showMinted({ chain: 'base', tokenId: id.toString(), explorer: evmNftUrl(ch, ch.contract, id), tx })
  }
  const show = async () => {
    if (!current()) return
    set('Checking Base…')
    try {
      const id = await baseTokenOf(ch, username, course)
      if (!current()) return
      if (id > 0n) return confirmed(id)
      if (submitted) return set('Not confirmed yet. Check the transaction before trying again.', keyLink(evmTxUrl(ch, submitted), 'View transaction'), btn('Check again', () => void show()))
      const addr = gameWalletAddress()
      if (!addr) return set('Base minting uses your game wallet. Sign in with Google, X or email to create it, then come back.')
      return set(`Not minted yet. Mints to your game wallet ${addr.slice(0, 6)}…${addr.slice(-4)} on Base.`, btn('Mint on Base', () => void mint(addr)))
    } catch {
      if (!current()) return
      set('Could not reach Base. Nothing was changed.', btn('Retry', () => void show()))
    }
  }

  // Reuse the graded lesson. Older local-only records still need server verification.
  const examFirst = async (again: () => void): Promise<boolean> => {
    if (heldTicket(course as SkillId)) return true
    set('Checking your completed lesson…')
    const pass = await examPost('cert-renew', { course }).catch(() => null)
    if (!current()) return false
    if (pass?.ok && typeof pass.j.ticket === 'string') {
      rememberPass(course as SkillId, pass.j.ticket)
      return true
    }
    if (!pass?.ok) { set('Could not verify your lesson. Try again.', btn('Retry', again)); return false }
    const retry = pendingLesson(course as SkillId)
    if (retry) {
      if (await retry().catch(() => false)) return true
      set('Could not sync the decisions you made. Retry when connected.', btn('Retry sync', again))
      return false
    }
    // Only old local completions without either a server pass or the original choices.
    const ticket = await takeExam(course as SkillId, examPost)
    if (!ticket) { set('This device has an earlier local result. Confirm the lesson decisions once for a server record.', btn('Confirm lesson', again)); return false }
    return true
  }

  const mint = async (addr: string) => {
    const sameWallet = () => current() && initialWallet === addr
    // Hidden (20 Dec 2026): no separate certificate exam before minting once the lessons are finished.
    // examFirst and the exam card (certExam.ts) stay in the code so the step can be brought back later.
    void examFirst
    if (!sameWallet()) return
    set('Preparing your certificate…')
    try {
      const j = await voucher({ chain: 'base', course, certId, to: addr })
      if (!sameWallet()) return
      if (j.already) { const a = j.already as { tokenId: string; explorer: string }; const m: Minted = { chain: 'base', tokenId: a.tokenId, explorer: a.explorer }; return showMinted(m) }
      if (typeof j.certId === 'string') adoptCertId(course as SkillId, j.certId)
      const v = j.voucher as Record<string, string>
      const call = encodeFunctionData({ abi: ABI, functionName: 'mint', args: [{ to: v.to as `0x${string}`, courseId: v.courseId, courseTitle: v.courseTitle, playerName: v.playerName, username: v.username, rank: v.rank, issuedAt: BigInt(v.issuedAt), issuedWat: v.issuedWat, serial: v.serial, certId: v.certId, deadline: BigInt(v.deadline) }, j.signature as `0x${string}`] })
      const data = withBuilderCode(call) // Base Builder Code on the end
      set('Confirm in your game wallet…')
      const { callFromGameWallet, WalletNeedsFunds } = await import('./privyWallet.ts')
      if (!sameWallet()) return
      let hash: string
      try {
        ;({ hash } = await callFromGameWallet(String(j.contract), data, ch.chainId))
      } catch (e) {
        if (!sameWallet()) return
        if (e instanceof WalletNeedsFunds) return showGas(addr)
        throw e
      }
      if (!sameWallet()) return
      submitted = hash
      set('Submitted. Waiting for Base to confirm…', keyLink(evmTxUrl(ch, hash), 'View transaction'))
      for (let i = 0; i < 20; i += 1) {
        await new Promise((r) => setTimeout(r, 3000))
        if (!sameWallet()) return
        const id = await baseTokenOf(ch, username, course).catch(() => 0n)
        if (!sameWallet()) return
        if (id > 0n) return confirmed(id)
      }
      set('Still confirming. Check the transaction; this panel shows the token once it lands.', keyLink(evmTxUrl(ch, hash), 'View transaction'), btn('Check again', () => void show()))
    } catch (e) {
      if (!sameWallet()) return
      set(`Not minted: ${(e as Error).message}`, btn('Try again', () => void show()))
    }
  }
  void show()
}
