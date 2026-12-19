import { bindProgress, finishAvatar, hasCachedProgress, isProgressReady, observeOfflineProgress, progressNotice, recoveryCopy, suspendProgressSync, syncAccountProgress, type ClaimSave } from './accountProgress.ts'
import { track, flushTracking } from './track.ts'
// Privy sign-in (Google, X, email) when the Privy app has them on, plus Continue with NEAR (NEP-413 signed login).
// Lazy-loaded. Without VITE_PRIVY_APP_ID the Privy methods are hidden. The NEAR button is off while NEAR_ENABLED is false. Guest play is gated off.
// creator.ts pulls in Three and the people: loaded only after sign-in, so the sign-in card itself opens fast.
import { ensureEmbeddedWallet, GAME_WALLET_KEY } from './privyWallet.ts'
import type { SolWallet } from './solanaLogin.ts'
import { NEAR_ENABLED } from './nearGate.ts'
const APP_ID = import.meta.env.VITE_PRIVY_APP_ID as string | undefined
const USERNAME = /^[a-z0-9_]{3,20}$/
export const CLAIMED_KEY = 'gd.privy.username'
export const NEAR_KEY = 'gd.near.account'
/** Public address of the Solana wallet this player signed in with. Local only (like the NEAR account key); never part of the save. */
export const SOL_KEY = 'gd.sol.account'
const DRAFT_KEY = 'gd.signup.username'

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag)
  if (text) n.textContent = text
  if (cls) n.className = cls
  return n
}

async function client() {
  const mod = await import('@privy-io/js-sdk-core')
  return new mod.default({ appId: APP_ID!, storage: new mod.LocalStorage() })
}

type Social = 'google' | 'twitter'
const SOCIAL_LABEL: Record<Social, string> = { google: 'Google', twitter: 'X' }
const OAUTH_KEY = 'gd.oauth.provider'
const OAUTH_MODE = 'gd.oauth.mode'
/** Privy: create an embedded Ethereum wallet on login for users who have none. */
const WALLET_ON_LOGIN = { embedded: { ethereum: { createOnLogin: 'users-without-wallets' as const } } }
const NEAR_RECIPIENT = 'grinddistrict.vercel.app'

// Warm the NEAR wallet library and its wallet list while the sign-in card is open,
// so the selector can appear as soon as the player taps Continue with NEAR.
type NearLoginConnector = {
  whenManifestLoaded: Promise<void>
  disconnect?: () => Promise<unknown> | void
  once: (
    event: 'wallet:signInAndSignMessage',
    cb: (p: { success: boolean; accounts: { accountId: string; publicKey?: string; signedMessage?: { accountId: string; publicKey: string; signature: string } }[] }) => void,
  ) => void
  connect: (opts: { signMessageParams: { message: string; recipient: string; nonce: Uint8Array } }) => Promise<{
    getAccounts: () => Promise<{ accountId: string }[]>
    signMessage: (p: { message: string; recipient: string; nonce: Uint8Array }) => Promise<{ accountId?: string; publicKey: string; signature: string }>
  }>
}
const NEAR_LOGIN_OPTS = { network: 'testnet' as const, features: { signMessage: true, signInAndSignMessage: true } }
let nearLoginWarm: Promise<NearLoginConnector> | null = null

function preconnectNearManifestHosts(): void {
  for (const href of ['https://raw.githubusercontent.com', 'https://cdn.jsdelivr.net']) {
    if (document.querySelector(`link[data-gd-near-preconnect][href="${href}"]`)) continue
    const l = document.createElement('link')
    l.rel = 'preconnect'
    l.href = href
    l.crossOrigin = 'anonymous'
    l.dataset.gdNearPreconnect = '1'
    document.head.append(l)
  }
}

function warmNearLoginConnector(): Promise<NearLoginConnector> {
  preconnectNearManifestHosts()
  if (!nearLoginWarm) {
    nearLoginWarm = import('@hot-labs/near-connect').then(async ({ NearConnector }) => {
      const connector = new NearConnector(NEAR_LOGIN_OPTS) as unknown as NearLoginConnector
      await connector.whenManifestLoaded.catch(() => { /* connect() waits again if needed */ })
      return connector
    })
    nearLoginWarm.catch(() => { nearLoginWarm = null })
  }
  return nearLoginWarm
}

// NEAR sign-in challenge: the server issues a one-time nonce (valid ten minutes) for the wallet to sign.
// Fetched while the sign-in card is open so the wallet opens without a wait; each one is used once.
type NearChallenge = { nonce: Uint8Array; nonceB64: string; at: number }
let nearChallengeP: Promise<NearChallenge> | null = null
function fetchNearChallenge(): Promise<NearChallenge> {
  const p = fetch('/api/profile?op=near-challenge', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
    .then(async (r) => {
      const j = (await r.json().catch(() => ({}))) as { nonce?: string }
      if (!r.ok || !j.nonce) throw new Error('Could not start NEAR sign-in. Try again.')
      const bin = atob(j.nonce)
      const nonce = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) nonce[i] = bin.charCodeAt(i)
      return { nonce, nonceB64: j.nonce, at: Date.now() }
    })
  p.catch(() => { if (nearChallengeP === p) nearChallengeP = null })
  return p
}
function warmNearChallenge(): void { if (!nearChallengeP) nearChallengeP = fetchNearChallenge() }
/** A fresh server challenge for one NEAR signature (the warmed one if it is still young). */
export async function takeNearChallenge(): Promise<NearChallenge> {
  const warm = nearChallengeP
  nearChallengeP = null
  if (warm) {
    const c = await warm.catch(() => null)
    if (c && Date.now() - c.at < 7 * 60_000) return c
  }
  return fetchNearChallenge()
}
/** Swap a signed NEAR login for a game session ({ session }); the signed message itself works only once. */
export async function nearSessionFromProof(proof: Record<string, unknown>): Promise<{ session: string }> {
  const r = await fetch('/api/profile?op=near-login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ near: proof }) }).catch(() => null)
  const j = (await r?.json().catch(() => ({})) ?? {}) as { session?: { token?: string }; error?: string }
  if (!r?.ok || !j.session?.token) throw new Error(j.error ?? 'Could not sign in with NEAR')
  return { session: j.session.token }
}


/** Finish a Google or X redirect if we came back from one. */
export async function resumeOAuth(): Promise<void> {
  const q = new URLSearchParams(location.search)
  const code = q.get('privy_oauth_code')
  const state = q.get('privy_oauth_state')
  if (!APP_ID || !code || !state) return
  history.replaceState(null, '', location.pathname)
  let provider: Social = 'google'
  let mode: LoginMode = 'signin'
  try {
    if (sessionStorage.getItem(OAUTH_KEY) === 'twitter') provider = 'twitter'
    mode = sessionStorage.getItem(OAUTH_MODE) === 'signup' ? 'signup' : 'signin'
    sessionStorage.removeItem(OAUTH_KEY)
    sessionStorage.removeItem(OAUTH_MODE)
  } catch { mode = 'signin' } // Never infer sign-up from a draft if the redirect intent is unreadable.
  try {
    const privy = await client()
    await privy.auth.oauth.loginWithCode(code, state, provider, undefined, undefined, WALLET_ON_LOGIN)
    openLogin('', mode)
  } catch (e) {
    openLogin(`${SOCIAL_LABEL[provider]} sign-in did not complete: ${(e as Error).message || 'unknown error'}. Try again or use another option.`, mode)
  }
}

async function withTimeout<T>(p: Promise<T>, ms: number, label = 'timed out'): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error(label)), ms))])
}


async function enterAs(needsAvatar: boolean, afterReady?: () => void): Promise<void> {
  window.dispatchEvent(new Event('gd-auth-changed'))
  const menu = document.getElementById('menu')
  const inCity = !menu || menu.hidden
  const body = document.querySelector<HTMLElement>('#login-dlg .wallet-body')
  const finish = () => {
    document.getElementById('login-dlg')?.remove()
    window.dispatchEvent(new Event('gd-auth-changed'))
    if (inCity) window.dispatchEvent(new Event('gd:account-appearance'))
    else window.dispatchEvent(new Event('gd-enter-city'))
    afterReady?.()
  }
  if (needsAvatar && body) {
    const creator = await import('./creator.ts').catch(() => null)
    if (!creator) {
      body.replaceChildren(el('p', 'Could not open the avatar creator. Open Sign in to try again.', 'muted'))
      return
    }
    creator.mountAvatarCreator(body, () => {
      const owner = localStorage.getItem('gd.privy.userId')
      const saveLook = async () => {
        if (!body.isConnected || !owner || localStorage.getItem('gd.privy.userId') !== owner) return
        body.replaceChildren(el('p', 'Saving your look to your account…', 'muted'))
        const saved = await withTimeout(finishAvatar(), 8_000).catch(() => false)
        if (!body.isConnected || localStorage.getItem('gd.privy.userId') !== owner) return
        if (saved) { finish(); return }
        const retry = el('button', 'Retry account save', 'glass-btn primary')
        retry.type = 'button'; retry.onclick = () => { void saveLook() }
        body.replaceChildren(el('p', 'Your avatar is on this browser. It hasn’t been confirmed on your account yet.', 'muted'), retry)
      }
      void saveLook()
    }, inCity ? 'Save avatar and return to the city' : 'Continue into the district')
    return
  }
  if (body && progressNotice() && recoveryCopy()) {
    const download = el('button', 'Download this browser’s copy', 'glass-btn ghost')
    download.type = 'button'
    download.onclick = () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(recoveryCopy())], { type: 'application/json' }))
      const a = el('a'); a.href = url; a.download = 'grind-district-local-save.json'; a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
    }
    const open = el('button', 'Open account save', 'glass-btn primary')
    open.type = 'button'; open.onclick = finish
    body.append(el('p', progressNotice(), 'muted'), open, download)
    return
  }
  body?.append(el('p', 'Opening the district…', 'muted'))
  finish()
}

export type LoginMode = 'signin' | 'signup'

export function openLogin(notice = '', mode: LoginMode = 'signin'): void {
  document.getElementById('login-dlg')?.remove()
  const dlg = el('div', '', 'wallet-dlg login-dlg')
  dlg.id = 'login-dlg'
  dlg.setAttribute('role', 'dialog')
  const heading = mode === 'signup' ? 'Sign up' : 'Sign in'
  dlg.setAttribute('aria-label', heading)
  const logo = el('p', 'Grind District', 'login-wordmark')
  const body = el('div', '', 'wallet-body')
  const close = el('button', '✕', 'ghost login-x'); close.type = 'button'; close.setAttribute('aria-label', 'Close')
  // Closed flag lets in-flight Google/X/email/NEAR work abort instead of navigating or hanging the panel.
  let closed = false
  let nearConnector: { disconnect?: () => Promise<unknown> | void } | null = null
  const dismiss = () => {
    if (closed) return
    closed = true
    try { mo.disconnect() } catch { /* already gone */ }
    try { sessionStorage.removeItem(OAUTH_KEY); sessionStorage.removeItem(OAUTH_MODE) } catch { /* private mode */ }
    // Cancel in-flight NEAR wallet UI if the connector exposes disconnect.
    try { void nearConnector?.disconnect?.() } catch { /* ignore */ }
    nearConnector = null
    // Tear down common wallet/privy overlays so a cancelled provider tap does not leave a stuck modal.
    for (const sel of [
      'iframe[src*="privy"]',
      'iframe[src*="near"]',
      '[id*="near-connector"]',
      '[class*="near-connector"]',
      '[data-near-connect]',
      '#w3m-modal',
      'w3m-modal',
    ]) {
      document.querySelectorAll(sel).forEach((n) => { try { n.remove() } catch { /* ignore */ } })
    }
    dlg.remove()
    window.dispatchEvent(new Event('gd-login-closed'))
  }
  // pointerdown + click: touch devices sometimes swallow click after a disabled provider button.
  close.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); dismiss() })
  close.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); dismiss() })
  const acct = document.getElementById('menu-account'); const acctWas = acct?.hidden
  if (acct) acct.hidden = true
  window.addEventListener('gd-login-closed', () => { if (acct && acctWas === false && !document.getElementById('login-dlg')) acct.hidden = false }, { once: true })
  dlg.append(logo, el('h2', heading), body, close)
  // It is valid to sign in over the lesson or CV that opened this card. Only a newly opened sheet cancels it.
  let sheetWasOpen = document.body.classList.contains('sheet-open')
  const mo = new MutationObserver(() => {
    const sheetOpen = document.body.classList.contains('sheet-open')
    if (sheetOpen && !sheetWasOpen) { mo.disconnect(); dismiss() }
    sheetWasOpen = sheetOpen
  })
  mo.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  document.body.append(dlg)
  if (NEAR_ENABLED) { void warmNearLoginConnector(); warmNearChallenge() }
  void import('./solanaLogin.ts').then((m) => m.watchSolanaWallets()).catch(() => { /* wallet list is optional */ })
  const msg = el('p', notice, 'muted')

  const bind = async (token: string | null, j: ClaimSave, nearProof?: unknown, opts?: { firstClaim?: boolean }) => {
    if (closed || !dlg.isConnected || !j.userId || !j.username) return false
    const result = bindProgress(j, { token, near: nearProof, refresh: accessToken }, !!opts?.firstClaim)
    if (!result) {
      body.replaceChildren(el('p', progressNotice() || 'Could not safely load your account save. Close this card and try signing in again.', 'muted'))
      return false
    }
    const how = result.outcome
    if (j.userId.startsWith('near:')) localStorage.setItem(NEAR_KEY, j.userId.slice(5))
    else localStorage.removeItem(NEAR_KEY)
    const via = j.userId.startsWith('near:') ? 'near' : 'privy'
    if (opts?.firstClaim) track('account_created', { via })
    track('sign_in', { via })
    void flushTracking()
    const { getSave } = await import('./state.ts')
    const afterReady = how !== 'migrated' ? undefined : () => {
      // Never copy a guest result into an existing account or repay a lesson.
      const owner = getSave()
      const courses = Object.keys(owner.skills) as import('./logic.ts').SkillId[]
      if (courses.length) void import('./certMint.ts').then(async m => {
        for (const id of courses) {
          if (getSave() !== owner) break
          if (await m.pendingLesson(id)?.() && getSave() === owner) {
            const certs = await import('./certs.ts')
            if (getSave() === owner) await m.serverCert(id, certs.certId(id))
          }
        }
      }).catch(() => { /* Reopening a certificate retries sync. */ })
    }
    const st = await import('./state.ts')
    // Sign-up bonus on a first username claim. NEAR accounts also check on login: their starter grant used to
    // need a Privy token and never landed. The server pays it once per account (fresh only the first time).
    // Never hold the sign-in on this network call (it made entering after a NEAR login feel frozen):
    // wait at most 1.5 s to show the line here; the credit still lands in the background either way.
    const bonusP = opts?.firstClaim || nearProof ? st.grantSignupBonus('') : Promise.resolve(false)
    const bonus = await Promise.race([bonusP, new Promise<boolean>((r) => setTimeout(() => r(false), 1500))])
    const howLine = how === 'fresh'
      ? 'Starting a fresh account on this device.'
      : how === 'migrated'
        ? 'Your guest progress is now saved to your account.'
        : how === 'server'
          ? 'Loaded your saved progress.'
          : 'Loaded your account progress on this device.'
    body.replaceChildren(
      el('p', `Signed in as @${j.username}.`),
      el('p', howLine, 'muted'),
      ...(bonus ? [el('p', `Welcome bonus: $${st.SIGNUP_BONUS.toLocaleString()} in-game added (once per account).`)] : []),
    )
    if (!closed) void enterAs(result.needsAvatar, afterReady)
    return true
  }

  const readDraft = () => {
    try { return (sessionStorage.getItem(DRAFT_KEY) ?? '').trim().toLowerCase() } catch { return '' }
  }
  const writeDraft = (u: string) => {
    try {
      const v = u.trim().toLowerCase()
      if (v) sessionStorage.setItem(DRAFT_KEY, v)
      else sessionStorage.removeItem(DRAFT_KEY)
    } catch { /* private */ }
  }

  const ensureGameId = (): string | null => {
    const live = body.querySelector<HTMLInputElement>('input[data-game-id]')
    const typed = live ? live.value.trim().toLowerCase() : ''
    const u = typed || readDraft()
    writeDraft(u)
    if (USERNAME.test(u)) return u
    msg.textContent = 'Pick a Game ID first (3–20 letters, numbers, or _).'
    live?.focus()
    return null
  }

  const claimWith = async (auth: { token?: string; near?: unknown }, username: string) => {
    const headers: Record<string, string> = { 'content-type': 'application/json' }
    const bodyJson: Record<string, unknown> = { username, ref: localStorage.getItem('gd.invitedBy') ?? undefined }
    if (auth.token) headers.authorization = `Bearer ${auth.token}`
    if (auth.near) bodyJson.near = auth.near
    const r = await fetch('/api/claim-username', { method: 'POST', headers, body: JSON.stringify(bodyJson) })
    const j = (await r.json().catch(() => ({}))) as ClaimSave & { error?: string; invitedBy?: string | null }
    if (r.ok && j.username && (await bind(auth.token ?? null, j, auth.near, { firstClaim: j.created === true }))) {
      try { sessionStorage.removeItem(DRAFT_KEY) } catch { /* */ }
      if (j.invitedBy) { body.append(el('p', `@${j.username} joined via @${j.invitedBy}'s invite link.`)); localStorage.removeItem('gd.invitedBy') }
      return true
    }
    return j.error ?? 'Could not save'
  }

  const pickUsername = async (auth: { token?: string; near?: unknown }, userId: string) => {
    const input = el('input')
    input.placeholder = 'Game ID (username)'
    input.maxLength = 20
    input.autocapitalize = 'off'
    input.autocomplete = 'username'
    input.setAttribute('aria-label', 'Game ID username')
    input.value = readDraft()
    const state = el('p', '', 'muted')
    const save = el('button', 'Claim Game ID', 'glass-btn primary')
    let timer = 0
    const check = () => {
      const u = input.value.trim().toLowerCase()
      clearTimeout(timer)
      writeDraft(u)
      if (!USERNAME.test(u)) { state.textContent = '3–20 characters: a–z, 0–9 or _'; return }
      state.textContent = 'Checking…'
      timer = window.setTimeout(async () => {
        const r = await fetch(`/api/check-username?u=${encodeURIComponent(u)}`).then((x) => x.json()).catch(() => null) as { available?: boolean; reason?: string } | null
        if (!r) { state.textContent = 'Could not check — we will still try to save it as your Game ID'; return }
        state.textContent = r.available ? 'Available — this will be your Game ID' : r.reason || 'Taken'
      }, 250)
    }
    input.oninput = check
    if (input.value) check()
    save.onclick = async () => {
      const u = input.value.trim().toLowerCase()
      if (!USERNAME.test(u)) { state.textContent = '3–20 characters: a–z, 0–9 or _'; return }
      save.disabled = true
      const err = await claimWith(auth, u)
      if (err !== true) { state.textContent = String(err); save.disabled = false }
    }
    body.replaceChildren(
      el('p', NEAR_ENABLED ? 'Choose your Game ID. This is your unique username in the city — it stays with this account (Google, X, email, NEAR, or Solana wallet).' : 'Choose your Game ID. This is your unique username in the city — it stays with this account (Google, X, email, or Solana wallet).'),
      input, state, save,
    )
    void userId
  }

  // A new provider identity is not proof the returning player's account is new.
  // Sign-in never consumes a stale sign-up draft or opens the avatar creator.
  const identityNotFound = (leave?: () => Promise<unknown>) => {
    const again = el('button', 'Choose another sign-in', 'glass-btn primary')
    again.type = 'button'
    again.onclick = async () => {
      if (closed) return
      again.disabled = true
      try { await leave?.() } catch {
        again.disabled = false
        again.textContent = 'Could not switch sign-in. Try again.'
        return
      }
      if (!closed) { dismiss(); openLogin('', 'signin') }
    }
    body.replaceChildren(el('p', 'No existing Game ID is linked to this sign-in. Choose the same email, social account or wallet you used before. Your previous save has not been changed.', 'muted'), again)
  }

  const afterLogin = async (privy: Awaited<ReturnType<typeof client>>) => {
    if (closed) return
    const token = await privy.getAccessToken()
    if (closed) return
    if (!token) { msg.textContent = 'Sign in failed'; return }
    suspendProgressSync() // A different credential may have been selected. Keep prior local data, disarm its pending writer.
    body.replaceChildren(el('p', 'Signing you in…', 'muted'))
    const r = await fetch('/api/claim-username', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: '{}' }).catch(() => null)
    const j = r ? (await r.json().catch(() => ({}))) as ClaimSave & { error?: string } : {}
    if (closed || !dlg.isConnected) return
    if (!r || !r.ok) { body.replaceChildren(el('p', (j as { error?: string }).error ?? 'Could not reach the server. Try again.', 'muted')); return }
    if (!j.username) {
      if (j.username !== null || !j.userId) {
        body.replaceChildren(el('p', 'Could not verify this Game ID. Close this card and sign in again. Your save was not changed.', 'muted'))
        return
      }
      if (mode !== 'signup') { identityNotFound(() => privy.auth.logout()); return }
      void ensureEmbeddedWallet(privy as unknown as Parameters<typeof ensureEmbeddedWallet>[0])
      const draft = readDraft()
      if (draft && USERNAME.test(draft)) {
        body.replaceChildren(el('p', `Claiming @${draft}…`, 'muted'))
        const err = await claimWith({ token }, draft)
        if (err === true) return
        body.replaceChildren(el('p', String(err), 'muted'))
      }
      void pickUsername({ token }, j.userId!)
      return
    }
    if (await bind(token, j)) void ensureEmbeddedWallet(privy as unknown as Parameters<typeof ensureEmbeddedWallet>[0])
  }

  const afterNearLogin = async (proof: Record<string, unknown>) => {
    suspendProgressSync()
    body.replaceChildren(el('p', 'Signing you in with NEAR…', 'muted'))
    const r = await fetch('/api/claim-username', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ near: proof }) }).catch(() => null)
    const j = r ? (await r.json().catch(() => ({}))) as ClaimSave & { error?: string; nearSession?: { token?: string }; dmSession?: { token?: string; exp?: number } } : {}
    if (closed || !dlg.isConnected) return
    if (!r || !r.ok || !j.nearSession?.token) { warmNearChallenge(); body.replaceChildren(el('p', (j as { error?: string }).error ?? 'Could not reach the server. Try again.', 'muted'), nearButton()); return }
    // The signed message is single-use: everything after this uses the game session it was swapped for.
    const auth = { session: j.nearSession.token }
    // Messages token from this fresh login (same record src/messages.ts keeps per NEAR account).
    if (j.dmSession?.token && j.dmSession.exp && j.userId) { try { localStorage.setItem('gd.dm.near.v1', JSON.stringify({ uid: j.userId, token: j.dmSession.token, exp: j.dmSession.exp })) } catch { /* session only */ } }
    if (!j.username) {
      if (j.username !== null || !j.userId) {
        body.replaceChildren(el('p', 'Could not verify this Game ID. Close this card and sign in again. Your save was not changed.', 'muted'))
        return
      }
      if (mode !== 'signup') { identityNotFound(() => nearConnector?.disconnect?.() ?? Promise.resolve()); return }
      const draft = readDraft()
      if (draft && USERNAME.test(draft)) {
        body.replaceChildren(el('p', `Claiming @${draft}…`, 'muted'))
        const err = await claimWith({ near: auth }, draft)
        if (err === true) return
        body.replaceChildren(el('p', String(err), 'muted'))
      }
      void pickUsername({ near: auth }, j.userId!)
      return
    }
    await bind(null, j, auth)
  }

  const social = (provider: Social) => {
    const b = el('button', `Continue with ${SOCIAL_LABEL[provider]}`, 'glass-btn primary')
    b.onclick = async () => {
      if (closed) return
      if (mode === 'signup' && !ensureGameId()) return
      b.disabled = true
      b.textContent = `Opening ${SOCIAL_LABEL[provider]}…`
      try {
        const privy = await client()
        if (closed) return
        const { url } = await privy.auth.oauth.generateURL(provider, location.origin + location.pathname)
        if (closed) return
        try { sessionStorage.setItem(OAUTH_KEY, provider); sessionStorage.setItem(OAUTH_MODE, mode) } catch { /* private mode */ }
        location.assign(url)
      } catch (e) {
        if (closed) return
        b.disabled = false
        b.textContent = `Continue with ${SOCIAL_LABEL[provider]}`
        const ex = e as { message?: string; error?: string; code?: string | number; status?: number; name?: string }
        const err = [ex?.message || ex?.error, ex?.code, ex?.status, ex?.name && ex.name !== 'Error' ? ex.name : ''].filter(Boolean).join(' · ') || String(e) || 'unknown error'
        console.warn('[solana-login]', e)
        msg.textContent = /cancel|denied|closed|block|popup/i.test(err)
          ? 'Sign-in cancelled. You can try again or pick another option.'
          : `${SOCIAL_LABEL[provider]} sign-in failed: ${err}`
      }
    }
    return b
  }

  const nearButton = () => {
    const b = el('button', 'Continue with NEAR', 'glass-btn primary')
    // Backup warmup if the card-open preload has not finished or was skipped.
    b.addEventListener('pointerdown', () => { void warmNearLoginConnector() })
    b.addEventListener('focus', () => { void warmNearLoginConnector() })
    b.onclick = async () => {
      if (closed) return
      if (mode === 'signup' && !ensureGameId()) return
      b.disabled = true
      b.textContent = 'Opening NEAR wallets…'
      msg.textContent = 'No funds or transactions — only a signed login message.'
      try {
        const { nonce, nonceB64 } = await takeNearChallenge()
        const message = `Grind District login\n${Date.now()}\n${nonceB64}`
        // Test hook: a page can set window.__GD_MOCK_NEAR__ to return a NEP-413 proof (no real wallet).
        const mock = (window as unknown as { __GD_MOCK_NEAR__?: (a: { message: string; recipient: string; nonce: Uint8Array; nonceB64: string }) => Promise<Record<string, unknown>> }).__GD_MOCK_NEAR__
        if (mock) {
          if (closed) return
          await afterNearLogin(await mock({ message, recipient: NEAR_RECIPIENT, nonce, nonceB64 }))
          return
        }
        let connector: NearLoginConnector
        try {
          connector = await warmNearLoginConnector()
        } catch {
          // Preload failed: same path as before — import and construct on tap.
          const { NearConnector } = await import('@hot-labs/near-connect')
          connector = new NearConnector(NEAR_LOGIN_OPTS) as unknown as NearLoginConnector
        }
        nearConnector = connector as { disconnect?: () => Promise<unknown> | void }
        if (closed) { try { void nearConnector.disconnect?.() } catch { /* ignore */ }; return }
        type Acc = { accountId: string; publicKey?: string; signedMessage?: { accountId: string; publicKey: string; signature: string } }
        const signedAcc = new Promise<Acc>((resolve, reject) => {
          const t = window.setTimeout(() => reject(new Error('NEAR wallet timed out')), 120_000)
          connector.once('wallet:signInAndSignMessage', (p: { success: boolean; accounts: Acc[] }) => {
            window.clearTimeout(t)
            if (p.success && p.accounts?.[0]) resolve(p.accounts[0])
            else reject(new Error('NEAR sign-in returned no account'))
          })
        })
        signedAcc.catch(() => { /* picker closed: nothing is waiting on it */ })
        const wallet = await connector.connect({ signMessageParams: { message, recipient: NEAR_RECIPIENT, nonce } })
        let accountId = ''
        let publicKey = ''
        let signature = ''
        try {
          const a = await signedAcc
          accountId = a.accountId
          if (a.signedMessage) { publicKey = a.signedMessage.publicKey; signature = a.signedMessage.signature }
        } catch {
          // Wallet signed in without the message: ask for a separate NEP-413 signature.
          const acc = (await wallet.getAccounts())[0]
          if (!acc?.accountId) throw new Error('No NEAR account connected')
          const signed = await wallet.signMessage({ message, recipient: NEAR_RECIPIENT, nonce })
          accountId = signed.accountId || acc.accountId
          publicKey = signed.publicKey
          signature = signed.signature
        }
        if (!accountId || !publicKey || !signature) throw new Error('Wallet did not return a signed message')
        if (closed) return
        nearConnector = null
        await afterNearLogin({ accountId, publicKey, signature, message, recipient: NEAR_RECIPIENT, nonce: nonceB64 })
      } catch (e) {
        nearConnector = null
        if (closed) return
        b.disabled = false
        b.textContent = 'Continue with NEAR'
        const err = (e as Error).message || 'unknown error'
        // Closing the wallet picker or saying no in the wallet is not an error: return quietly, buttons re-enabled.
        if (/reject|cancel|denied|closed|dismiss|abort|no wallet selected/i.test(err)) msg.textContent = ''
        else msg.textContent = /block|popup/i.test(err)
          ? 'The wallet window was blocked. Allow pop-ups and try again, or pick another option.'
          : `NEAR sign-in failed: ${err}. No funds were requested.`
      }
    }
    return b
  }

  const solanaButton = () => {
    const label = 'Continue with Solana wallet'
    const b = el('button', label, 'glass-btn primary login-sol')
    const pick = el('div', '', 'login-wallet-pick')
    pick.hidden = true
    const wrap = el('div', '', 'login-sol-wrap')
    wrap.append(b, pick)
    const reset = () => { b.disabled = false; b.textContent = label }
    const go = async (w: SolWallet) => {
      if (closed) return
      pick.hidden = true
      b.disabled = true
      b.textContent = `Opening ${w.name}…`
      msg.textContent = 'No funds or transactions — only a signed login message.'
      try {
        const [privy, sol] = await Promise.all([client(), import('./solanaLogin.ts')])
        if (closed) return
        const address = await sol.loginWithSolanaWallet(privy, w, WALLET_ON_LOGIN)
        if (closed) return
        try { localStorage.setItem(SOL_KEY, address) } catch { /* private mode */ }
        msg.textContent = ''
        await afterLogin(privy)
      } catch (e) {
        if (closed) return
        reset()
        const err = (e as Error).message || 'unknown error'
        msg.textContent = /reject|cancel|denied|closed|dismiss|abort|declin/i.test(err)
          ? ''
          : `Solana wallet sign-in failed: ${err}. No funds were requested.`
      }
    }
    b.onclick = async () => {
      if (closed) return
      if (mode === 'signup' && !ensureGameId()) return
      if (!pick.hidden) { pick.hidden = true; return }
      const sol = await import('./solanaLogin.ts')
      const wallets = sol.listSolanaWallets()
      if (wallets.length === 0) {
        msg.textContent = NEAR_ENABLED
          ? 'No Solana wallet found in this browser. Install Phantom or Solflare, or open Grind District inside your wallet app\u2019s browser. You can also use Google, X, email or NEAR.'
          : 'No Solana wallet found in this browser. Install Phantom or Solflare, or open Grind District inside your wallet app\u2019s browser. You can also use Google, X or email.'
        return
      }
      if (wallets.length === 1) { void go(wallets[0]); return }
      pick.replaceChildren(...wallets.map((w) => {
        const o = el('button', w.name, 'glass-btn login-wallet-opt')
        o.type = 'button'
        if (w.icon.startsWith('data:image/')) { const im = document.createElement('img'); im.src = w.icon; im.alt = ''; im.width = 20; im.height = 20; o.prepend(im) }
        o.onclick = () => { void go(w) }
        return o
      }))
      pick.hidden = false
    }
    return wrap
  }

  const email = el('input'); email.type = 'email'; email.placeholder = 'you@example.com'
  const send = el('button', 'Email me a code', 'glass-btn ghost')
  const code = el('input'); code.inputMode = 'numeric'; code.placeholder = '6-digit code'; code.hidden = true
  const verify = el('button', 'Verify', 'glass-btn primary'); verify.hidden = true
  send.onclick = async () => {
    if (closed) return
    if (mode === 'signup' && !ensureGameId()) return
    if (!email.value.trim()) { msg.textContent = 'Enter your email first.'; return }
    send.disabled = true
    msg.textContent = 'Sending…'
    try {
      const privy = await client()
      if (closed) return
      await privy.auth.email.sendCode(email.value.trim())
      if (closed) return
      code.hidden = verify.hidden = false
      msg.textContent = 'Code sent. Check your inbox (and spam).'
    } catch (e) { if (!closed) msg.textContent = `Could not send the code: ${(e as Error).message || 'unknown error'}` }
    if (!closed) send.disabled = false
  }
  verify.onclick = async () => {
    if (closed) return
    try {
      const privy = await client()
      if (closed) return
      await privy.auth.email.loginWithCode(email.value.trim(), code.value.trim(), undefined, WALLET_ON_LOGIN)
      if (closed) return
      await afterLogin(privy)
    } catch (e) { if (!closed) msg.textContent = (e as Error).message }
  }
  send.className = 'glass-btn ghost'

  const loading = el('p', mode === 'signup' ? 'Loading sign up…' : 'Loading sign in…', 'muted')
  body.append(loading, msg)

  const renderOptions = (opts: { google: boolean; twitter: boolean; email: boolean; solana?: boolean; domainOk: boolean; alt?: string } | null, privyError = '') => {
    if (closed) return
    loading.remove()
    const parts: HTMLElement[] = []
    if (mode === 'signup') {
      const gameBox = el('div', '', 'login-game-id')
      const input = el('input')
      input.placeholder = 'Game ID (username)'
      input.maxLength = 20
      input.autocapitalize = 'off'
      input.autocomplete = 'username'
      input.dataset.gameId = '1'
      input.setAttribute('aria-label', 'Game ID username')
      input.value = readDraft()
      const state = el('p', 'Your public Game ID in Grind District. 3–20 characters: a–z, 0–9 or _.', 'muted')
      let timer = 0
      input.oninput = () => {
        const u = input.value.trim().toLowerCase()
        clearTimeout(timer)
        writeDraft(u)
        if (!u) { state.textContent = 'Your public Game ID in Grind District. 3–20 characters: a–z, 0–9 or _.'; return }
        if (!USERNAME.test(u)) { state.textContent = '3–20 characters: a–z, 0–9 or _'; return }
        state.textContent = 'Checking…'
        timer = window.setTimeout(async () => {
          const r = await fetch(`/api/check-username?u=${encodeURIComponent(u)}`).then((x) => x.json()).catch(() => null) as { available?: boolean; reason?: string } | null
          if (!r) { state.textContent = 'Could not check right now — you can still continue'; return }
          state.textContent = r.available ? `@${u} is available` : (r.reason || 'Taken')
        }, 250)
      }
      if (input.value) input.dispatchEvent(new Event('input'))
      gameBox.append(el('p', 'Pick your Game ID', 'kicker'), input, state)
      parts.push(gameBox)
    }
    const stack = el('div', '', 'login-providers')
    // Order: X, Google, NEAR (always), Solana wallet (when Privy has it on), then compact email (Privy one-time code — email cannot verify without a code).
    // Never hide Google / X because of our own domain check: if Privy has them on, show them and let Privy's
    // own error appear if this origin is not allowed in the dashboard.
    if (APP_ID && opts) {
      if (opts.twitter) stack.append(social('twitter'))
      if (opts.google) stack.append(social('google'))
    }
    if (NEAR_ENABLED) stack.append(nearButton())
    if (APP_ID && opts?.solana) stack.append(solanaButton())
    if (stack.childElementCount) parts.push(stack)
    if (!APP_ID) {
      parts.push(el('p', NEAR_ENABLED ? 'Google, X and email need the Privy app set up on this build. NEAR still works.' : 'Google, X and email need the Privy app set up on this build.', 'muted'))
    } else if (privyError) {
      parts.push(el('p', privyError, 'muted'))
    } else if (!opts) {
      parts.push(el('p', NEAR_ENABLED ? 'Could not load Google / X / email options. Try NEAR.' : 'Could not load Google / X / email options. Try again in a moment.', 'muted'))
    } else if (opts.email) {
      const emailBox = el('div', '', 'login-email')
      emailBox.append(
        el('p', 'Or email a one-time code', 'muted login-email-label'),
        email, send, code, verify,
      )
      parts.push(emailBox)
    } else if (!opts.google && !opts.twitter && !opts.email) {
      parts.push(el('p', NEAR_ENABLED ? 'Google, X and email are off in the Privy dashboard. NEAR still works.' : 'Google, X and email are off in the Privy dashboard.', 'muted'))
    }
    if (!stack.childElementCount && !(APP_ID && opts?.email)) {
      parts.push(el('p', 'Sign-in options are not available on this build. Try again later.', 'muted'))
    }
    if (APP_ID && opts && !opts.domainOk && (opts.google || opts.twitter || opts.email)) parts.push(el('p', NEAR_ENABLED ? `If Google, X or email fails here, use NEAR${opts.alt ? ` or open ${opts.alt}` : ''}.` : (opts.alt ? `If Google, X or email fails here, open ${opts.alt}.` : 'If Google, X or email fails here, try again.'), 'muted login-domain-note'))
    parts.push(el('p', 'No funds or transactions are requested to sign in.', 'muted'))
    body.insertBefore(el('div', '', 'login-options'), msg).append(...parts)
  }

  if (!APP_ID) {
    renderOptions(null)
    return
  }

  // Initialize with a hard timeout BEFORE checking the access token, so a hung Privy never leaves "Loading…" forever.
  void client().then(async (p) => {
    if (closed) return
    try {
      await withTimeout(p.initialize(), 10_000, 'timed out')
    } catch (e) {
      if (!closed) renderOptions(null, `Could not reach the sign-in service: ${(e as Error).message || 'network error'}.${NEAR_ENABLED ? ' Try NEAR.' : ' Try again in a moment.'}`)
      return
    }
    if (closed) return
    try {
      if (await p.getAccessToken()) { await afterLogin(p); return }
    } catch { /* treat as signed out */ }
    if (closed) return
    try {
      const cfg = p.app.getConfig()
      if (!cfg) { renderOptions(null); return }
      const allowed = (cfg.allowed_domains ?? []).map((d: string) => { const t = d.trim().replace(/\/+$/, '').toLowerCase(); return /^https?:\/\//.test(t) ? t : `https://${t}` })
      const here = location.origin.toLowerCase()
      const localDev = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
      const domainOk = localDev || allowed.length === 0 || allowed.some((d: string) => d === here || d === location.host.toLowerCase() || (d.startsWith('https://*.') && here.endsWith(d.slice(9))))
      renderOptions({ google: !!cfg.google_oauth, twitter: !!cfg.twitter_oauth, email: !!cfg.email_auth, solana: !!cfg.solana_wallet_auth, domainOk, alt: allowed.find((d: string) => !d.includes('*'))?.replace(/^https?:\/\//, '') })
    } catch {
      if (!closed) renderOptions(null)
    }
  }).catch((e) => {
    if (!closed) renderOptions(null, `Could not reach the sign-in service: ${(e as Error).message || 'network error'}.${NEAR_ENABLED ? ' Try NEAR.' : ' Try again in a moment.'}`)
  })
}

export async function accessToken(): Promise<string | null> {
  if (!APP_ID) return null
  // NEAR accounts have no Privy session: don't boot the Privy SDK (iframe + heavy JS) in the city for them.
  // It ran on every profile/progress/grant call and made the game stall right after a NEAR sign-in.
  try { if ((localStorage.getItem('gd.privy.userId') ?? '').startsWith('near:')) return null } catch { /* private mode */ }
  try {
    return (await (await client()).getAccessToken()) ?? null
  } catch {
    return null
  }
}

// Continue on an already-signed-in browser resolves the account save before either renderer starts.
export async function prepareAccountProgress(getToken: () => Promise<string | null> = accessToken): Promise<'ready' | 'local' | 'verify' | 'avatar'> {
  if (isProgressReady()) return 'ready'
  const uid = localStorage.getItem('gd.privy.userId')
  if (!uid) return localStorage.getItem(CLAIMED_KEY) ? 'verify' : 'ready'
  const fallback = () => {
    if (!hasCachedProgress(uid)) return 'verify' as const
    observeOfflineProgress()
    return 'local' as const
  }
  try {
    const token = await withTimeout(getToken(), 3500)
    if (!token) return fallback()
    const r = await fetch('/api/claim-username', {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: '{}', signal: AbortSignal.timeout(4000),
    })
    if (localStorage.getItem('gd.privy.userId') !== uid) return 'verify'
    if (!r.ok) return r.status >= 500 ? fallback() : 'verify'
    const j = await r.json().catch(() => null) as ClaimSave | null
    if (!j || j.userId !== uid || localStorage.getItem('gd.privy.userId') !== uid) return 'verify'
    const result = bindProgress(j, { token, refresh: accessToken })
    return !result ? 'verify' : result.needsAvatar ? 'avatar' : 'ready'
  } catch { return fallback() }
}

export const syncProgress = (_token?: string | null) => syncAccountProgress(true)

/** Sign out: push progress, end Privy and NEAR sessions, clear this device's binding, reload to the opening screen. */
export async function signOut(): Promise<void> {
  const saved = await syncAccountProgress().catch(() => false)
  if (!saved && localStorage.getItem(CLAIMED_KEY) && !confirm('Could not save your progress to your account just now. It stays on this device under your account. Sign out anyway?')) return
  track('logout')
  await flushTracking()
  if (APP_ID) { try { await (await client()).auth.logout() } catch { /* already signed out */ } }
  try {
    const { NearConnector } = await import('@hot-labs/near-connect')
    const c = new NearConnector({ network: 'testnet' })
    const w = await c.wallet().catch(() => null)
    if (w) await w.signOut().catch(() => {})
  } catch { /* no near session */ }
  for (const k of [CLAIMED_KEY, NEAR_KEY, SOL_KEY, 'gd.privy.userId', GAME_WALLET_KEY, 'gd.privy.near', 'grind-district-save-v1']) {
    try { localStorage.removeItem(k) } catch { /* ignore */ }
  }
  location.assign(location.pathname)
}

/** Open Privy email unlink / change flow (requires an email linked on the account). */
export async function openEmailAccountActions(): Promise<void> {
  document.getElementById('email-acct-dlg')?.remove()
  const dlg = el('div', '', 'wallet-dlg')
  dlg.id = 'email-acct-dlg'
  dlg.setAttribute('role', 'dialog')
  dlg.setAttribute('aria-label', 'Email on this account')
  const body = el('div', '', 'wallet-body')
  const status = el('p', 'Loading…', 'muted')
  body.append(el('p', 'Email on this account', 'kicker'), status)
  dlg.append(body)
  document.body.append(dlg)
  const close = () => dlg.remove()
  if (!APP_ID) {
    status.textContent = 'Email sign-in is not configured on this build. Use Sign out, or Delete account to remove server data.'
    const c0 = el('button', 'Close', 'glass-btn ghost'); c0.onclick = close; body.append(c0)
    return
  }
  try {
    const privy = await client()
    await privy.initialize()
    const { user } = await privy.user.get()
    const email = (user as { email?: { address?: string } | null }).email?.address
      ?? (user as { linkedAccounts?: Array<{ type?: string; address?: string }> }).linkedAccounts?.find((a) => a.type === 'email')?.address
    if (!email) {
      status.textContent = 'No email is linked to this account (you may have signed in with Google, X, NEAR, or a Solana wallet only). To change identity, delete the account and sign up again.'
      const c1 = el('button', 'Close', 'glass-btn ghost'); c1.onclick = close; body.append(c1)
      return
    }
    status.textContent = `Linked email: ${email}`
    const note = el('p', 'Unlink removes this email from the account (Privy). You need at least one other login method left. Change email sends a one-time code to the new address.', 'muted')
    const row = el('div', '', 'tabs')
    const unlinkBtn = el('button', 'Unlink this email', 'glass-btn danger')
    unlinkBtn.onclick = async () => {
      if (!confirm(`Unlink ${email} from this account? Keep another login method linked first.`)) return
      status.textContent = 'Unlinking…'
      try {
        await privy.auth.email.unlink(email)
        status.textContent = 'Email unlinked.'
        setTimeout(close, 900)
      } catch (e) {
        status.textContent = `Could not unlink: ${(e as Error).message || 'try again'}. Privy blocks unlink when email is the only login method.`
      }
    }
    const changeBtn = el('button', 'Change email…', 'glass-btn ghost')
    changeBtn.onclick = () => {
      body.replaceChildren(el('p', 'Change email', 'kicker'), el('p', `Current: ${email}`, 'muted'))
      const neu = document.createElement('input')
      neu.type = 'email'; neu.placeholder = 'new@email.com'; neu.autocomplete = 'email'
      neu.style.cssText = 'width:100%;margin:8px 0;padding:10px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff'
      const code = document.createElement('input')
      code.type = 'text'; code.placeholder = '6-digit code'; code.inputMode = 'numeric'
      code.style.cssText = neu.style.cssText
      const st = el('p', '', 'result')
      const send = el('button', 'Send code to new email', 'glass-btn primary')
      send.onclick = async () => {
        const addr = neu.value.trim().toLowerCase()
        if (!addr.includes('@')) { st.textContent = 'Enter a valid email.'; return }
        st.textContent = 'Sending code…'
        try {
          await privy.auth.email.sendCode(addr)
          st.textContent = 'Code sent. Enter it below, then confirm.'
        } catch (e) {
          st.textContent = `Could not send code: ${(e as Error).message || 'error'}`
        }
      }
      const confirmBtn = el('button', 'Confirm change', 'glass-btn primary')
      confirmBtn.onclick = async () => {
        const addr = neu.value.trim().toLowerCase()
        const otp = code.value.trim()
        if (!addr || !otp) { st.textContent = 'Email and code required.'; return }
        st.textContent = 'Updating…'
        try {
          await privy.auth.email.updateEmail({ oldEmailAddress: email, newEmailAddress: addr, code: otp })
          st.textContent = 'Email updated.'
          setTimeout(close, 900)
        } catch (e) {
          st.textContent = `Could not update: ${(e as Error).message || 'error'}`
        }
      }
      const back = el('button', 'Close', 'glass-btn ghost')
      back.onclick = close
      body.append(neu, send, code, confirmBtn, st, back)
    }
    const closeBtn = el('button', 'Close', 'glass-btn ghost')
    closeBtn.onclick = close
    row.append(unlinkBtn, changeBtn, closeBtn)
    body.append(note, row)
  } catch (e) {
    status.textContent = `Could not load account email: ${(e as Error).message || 'sign in again'}.`
    const c2 = el('button', 'Close', 'glass-btn ghost'); c2.onclick = close; body.append(c2)
  }
}

/** Delete Grind District server data + Privy user for this login; clear local keys; reload. */
export async function deleteAccount(): Promise<boolean> {
  try {
    const token = await accessToken()
    const nearRaw = localStorage.getItem(NEAR_KEY)
    const headers: Record<string, string> = { 'content-type': 'application/json' }
    const body: Record<string, unknown> = {}
    if (token) headers.authorization = `Bearer ${token}`
    else if (nearRaw) {
      try { body.near = JSON.parse(nearRaw) } catch { /* */ }
    }
    const r = await fetch('/api/profile?op=delete-account', { method: 'POST', headers, body: JSON.stringify(body) }).catch(() => null)
    if (!r || (!r.ok && r.status !== 404)) return false
  } catch {
    return false
  }
  if (APP_ID) { try { await (await client()).auth.logout() } catch { /* */ } }
  try {
    const { NearConnector } = await import('@hot-labs/near-connect')
    const c = new NearConnector({ network: 'testnet' })
    const w = await c.wallet().catch(() => null)
    if (w) await w.signOut().catch(() => {})
  } catch { /* */ }
  const uid = localStorage.getItem('gd.privy.userId')
  for (const k of [CLAIMED_KEY, NEAR_KEY, SOL_KEY, 'gd.privy.userId', 'grind-district-save-v1', DRAFT_KEY, 'gd.signup.username']) {
    try { localStorage.removeItem(k) } catch { /* */ }
  }
  if (uid) {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i)
        if (key && key.includes(uid)) localStorage.removeItem(key)
      }
    } catch { /* */ }
  }
  location.assign(location.pathname)
  return true
}

/** Read-only, for Settings: the ways this account signs in (email, Google, X, NEAR, a connected wallet), so the
 *  player can see which one they used. It changes nothing about sign-in. Empty when signed out or unreadable. */
export async function signedInWith(): Promise<string[]> {
  try {
    const near = localStorage.getItem('gd.near.account')
    if (near) return [`NEAR wallet · ${near}`]
  } catch { /* private mode */ }
  if (!APP_ID) return []
  try {
    const privy = await client()
    await privy.initialize()
    const { user } = await privy.user.get()
    type Acct = { type?: string; address?: string; email?: string; username?: string; name?: string; walletClientType?: string; wallet_client_type?: string; connectorType?: string; connector_type?: string }
    const list = ((user as { linkedAccounts?: Acct[]; linked_accounts?: Acct[] }).linkedAccounts ?? (user as { linked_accounts?: Acct[] }).linked_accounts ?? [])
    const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`
    const out: string[] = []
    for (const a of list) {
      const t = a.type ?? ''
      if (t === 'email' && a.address) out.push(`Email · ${a.address}`)
      else if (t === 'google_oauth') out.push(`Google · ${a.email ?? a.name ?? 'linked'}`)
      else if (t === 'twitter_oauth') out.push(`X · ${a.username ? `@${a.username}` : a.name ?? 'linked'}`)
      else if (t === 'apple_oauth') out.push(`Apple · ${a.email ?? 'linked'}`)
      else if (t === 'discord_oauth') out.push(`Discord · ${a.username ?? 'linked'}`)
      else if (t === 'farcaster') out.push(`Farcaster · ${a.username ? `@${a.username}` : 'linked'}`)
      else if (t === 'wallet' && a.address) {
        const game = (a.walletClientType ?? a.wallet_client_type) === 'privy' || (a.connectorType ?? a.connector_type) === 'embedded'
        out.push(`${game ? 'Game wallet' : 'Your wallet'} · ${short(a.address)}`)
      }
    }
    return out
  } catch { return [] }
}
