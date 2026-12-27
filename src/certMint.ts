// "Mint as NFT" for a certificate, on Base mainnet only. Lazy-loaded by the certificate dialog. A soulbound
// certificate goes to the player's game wallet (Privy) and the player pays the network fee. A certificate minted on
// NEAR earlier is shown read-only as legacy; nothing new is minted there. Hidden behind env: with no Base contract
// configured the panel is not shown.
import { encodeAbiParameters, encodeFunctionData, keccak256, decodeFunctionResult } from 'viem'
import { getSave } from './state.ts'
import { gameWalletAddress } from './privyWallet.ts'
import { adoptCertId } from './certs.ts'
import { track } from './track.ts'
import { SKILL_META, type SkillId } from './logic.ts'
import { takeExam, heldTicket, verifyLesson } from './certExam.ts'
import { withBuilderCode } from './builderCode.ts'
import { baseCertChain, evmNftUrl, evmTxUrl, type EvmCertChain } from './chains/router.ts'
import { CHAIN_LOGOS } from './chains/certLogos.ts'
import './certMint.css'
import { renderEasTestCard } from './easTestCard.ts'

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
const MINT_KEY = 'gd.certs.mints'
const mints = (): Record<string, Partial<Record<string, Minted>>> => { try { return JSON.parse(localStorage.getItem(MINT_KEY) || '{}') } catch { return {} } }
const remember = (course: string, m: Minted) => { try { const all = mints(); all[course] = { ...all[course], [m.chain]: m }; localStorage.setItem(MINT_KEY, JSON.stringify(all)) } catch { /* private mode */ } }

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
  return !!(await takeExam(course as SkillId, examPost))
}

/** The server-graded certificate exam's two calls (api/_certExam.ts), signed in like every other profile call. */
const examPost = async (op: 'cert-exam' | 'cert-grade' | 'cert-renew', body: Record<string, unknown>) => {
  const auth = await authHeaders()
  if (!auth) return { ok: false, j: { error: 'Sign in to your Grind District account first (Menu > Account), then try again.' } as Record<string, unknown> }
  const r = await fetch(`/api/profile?op=${op}`, { method: 'POST', headers: { 'content-type': 'application/json', ...auth.headers }, body: JSON.stringify({ ...body, ...(auth.near ? { near: auth.near } : {}) }) }).catch(() => null)
  const j = ((await r?.json().catch(() => ({}))) ?? {}) as Record<string, unknown>
  return { ok: !!r?.ok, j }
}

export const verifyCourse = (course: import('./courses.ts').Course, picks: readonly (number | null)[]) =>
  verifyLesson(course.id, course.questions, picks, examPost)

class CredentialVerificationRequired extends Error {
  readonly missing: SkillId[]
  constructor(missing: SkillId[]) { super('Confirm the remaining graded lessons before minting'); this.missing = missing }
}
async function voucher(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const auth = await authHeaders()
  if (!auth) throw new Error('Sign in to your Grind District account first (Menu > Account), then try again.')
  const ticket = heldTicket(String(body.course) as SkillId)
  const r = await fetch('/api/profile?op=cert-voucher', { method: 'POST', headers: { 'content-type': 'application/json', ...auth.headers }, body: JSON.stringify({ ...body, ...(ticket ? { ticket } : {}), ...(auth.near ? { near: auth.near } : {}) }) })
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown>
  if (!r.ok) {
    const missing = Array.isArray(j.missing) ? j.missing.filter((id): id is SkillId => typeof id === 'string' && Object.hasOwn(SKILL_META,id)) : []
    if (r.status === 403 && missing.length) throw new CredentialVerificationRequired(missing)
    throw new Error(String(j.error ?? 'Could not prepare the mint') + '.')
  }
  return j
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n
}
const linkTo = (href: string, text: string) => { const a = el('a', text); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a }

/** course is a lesson id, or a Campus section id (section-*) for a completed section certificate. */
export function renderMint(root: HTMLElement, course: SkillId | string, certId: string): void {
  root.replaceChildren()
  const easPreview = __PREVIEW__ && course.startsWith('section-') ? renderEasTestCard(course,certId,async body=>{
    const auth=await authHeaders();if(!auth)throw new Error('Sign in to your Grind District account first.');
    const response=await fetch('/api/profile?op=cert-eas-test',{method:'POST',headers:{'content-type':'application/json',...auth.headers},body:JSON.stringify({...body,...(auth.near?{near:auth.near}:{})})});
    const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(String(data.error??'Test proof is unavailable'));return data
  }) : null
  const ch = BASE
  if (!ch) {if(easPreview)root.append(easPreview);return}
  root.removeAttribute('style')
  root.classList.add('gd-mint')
  const head = el('div', '', 'gm-head')
  const title = el('p', 'Mint as NFT on Base', 'gm-title')
  const seal = el('span', 'Soulbound · no money value', 'gm-seal')
  head.append(title, seal)
  const note = el('p', 'Keep your verified certificate in your game wallet on Base. Minting is optional. The certificate cannot be sold or transferred.', 'gm-note')
  const more = el('details', '', 'gm-more')
  const sum = el('summary', 'Fees and what goes on-chain')
  more.append(sum, el('p', 'You pay the network fee yourself, usually a few cents in ETH on Base. Your name, @username, course and issue time become public on-chain. One certificate per course.'))
  const status = el('p', '', 'gm-status'); status.setAttribute('role', 'status')
  const act = el('div', '', 'gm-act')
  const panel = el('div', '', 'gm-panel'); panel.append(status, act)
  const legacy = el('p', '', 'gm-hint'); legacy.hidden = true
  root.append(head, note, more, panel, legacy)
  if(easPreview)root.append(easPreview)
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

  // A legacy NEAR certificate (minted before minting moved to Base only) is shown read-only.
  const showLegacy = (m: Minted) => {
    legacy.replaceChildren(document.createTextNode('Also minted earlier on NEAR (legacy, read-only): '), keyLink(m.explorer, `Token #${m.tokenId}`))
    legacy.hidden = false
  }
  const savedNear = mints()[course]?.near
  if (savedNear) showLegacy(savedNear)
  else void nearLegacyToken(username, course).then((m) => { if (m) { remember(course, m); showLegacy(m) } }).catch(() => { /* legacy read is best effort */ })

  const show = async () => {
    const saved = mints()[course]?.base
    if (saved) return showMinted(saved)
    set('Checking Base…')
    try {
      const id = await baseTokenOf(ch, username, course)
      if (id > 0n) { const m: Minted = { chain: 'base', tokenId: id.toString(), explorer: evmNftUrl(ch, ch.contract, id) }; remember(course, m); return showMinted(m) }
      const addr = gameWalletAddress()
      if (!addr) return set('Base minting uses your game wallet. Sign in with Google, X or email to create it, then come back.')
      return set(`Not minted yet. Mints to your game wallet ${addr.slice(0, 6)}…${addr.slice(-4)} on Base.`, btn('Mint on Base', () => void mint(addr)))
    } catch {
      set('Could not reach Base. Nothing was changed.', btn('Retry', () => void show()))
    }
  }

  // Existing earned records stay readable. When the server requires a fresh result, offer the original lesson
  // assessment; there is no additional exam for learners who already have genuine server-graded results.
  const showVerification = (addr: string, missing: SkillId[]) => {
    const next = missing[0]!
    set(`Verify ${missing.length === 1 ? 'one remaining lesson' : `${missing.length} remaining lessons`} before minting.`, btn(`Verify ${SKILL_META[next].title}`, () => void (async () => {
      const passed = await takeExam(next, examPost, true).catch(() => null)
      if (!root.isConnected) return
      if (passed) set('Verified lesson saved. Check the remaining requirements before minting.', btn('Continue to mint', () => void mint(addr)))
      else showVerification(addr, missing)
    })()), btn('Back', () => void show()))
  }

  const mint = async (addr: string) => {
    set('Preparing your certificate…')
    try {
      const j = await voucher({ chain: 'base', course, certId, to: addr })
      if (j.already) { const a = j.already as { tokenId: string; explorer: string }; const m: Minted = { chain: 'base', tokenId: a.tokenId, explorer: a.explorer }; remember(course, m); return showMinted(m) }
      if (typeof j.certId === 'string') adoptCertId(course as SkillId, j.certId)
      const v = j.voucher as Record<string, string>
      const call = encodeFunctionData({ abi: ABI, functionName: 'mint', args: [{ to: v.to as `0x${string}`, courseId: v.courseId, courseTitle: v.courseTitle, playerName: v.playerName, username: v.username, rank: v.rank, issuedAt: BigInt(v.issuedAt), issuedWat: v.issuedWat, serial: v.serial, certId: v.certId, deadline: BigInt(v.deadline) }, j.signature as `0x${string}`] })
      const data = withBuilderCode(call) // Base Builder Code on the end
      set('Confirm in your game wallet…')
      const { callFromGameWallet, WalletNeedsFunds } = await import('./privyWallet.ts')
      let hash: string
      try {
        ;({ hash } = await callFromGameWallet(String(j.contract), data, ch.chainId))
      } catch (e) {
        if (e instanceof WalletNeedsFunds) return showGas(addr)
        throw e
      }
      track('cert_minted', { course, chain: 'base' })
      set('Submitted. Waiting for Base to confirm…', keyLink(evmTxUrl(ch, hash), 'View transaction'))
      for (let i = 0; i < 20; i += 1) {
        await new Promise((r) => setTimeout(r, 3000))
        const id = await baseTokenOf(ch, username, course).catch(() => 0n)
        if (id > 0n) { const m: Minted = { chain: 'base', tokenId: id.toString(), explorer: evmNftUrl(ch, ch.contract, id), tx: hash }; remember(course, m); return showMinted(m) }
      }
      set('Still confirming. Check the transaction; this panel shows the token once it lands.', keyLink(evmTxUrl(ch, hash), 'View transaction'), btn('Check again', () => void show()))
    } catch (e) {
      if (e instanceof CredentialVerificationRequired) { showVerification(addr,e.missing); return }
      set(`Not minted: ${(e as Error).message}`, btn('Try again', () => void show()))
    }
  }
  void show()
}
