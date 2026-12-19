// Only a verified username response can attach the private save writer. The revision is opaque.
import { accountSlot, adoptAccount, getSave, holdNearProof, isAccountBound, onActivity, slotKey } from './state.ts'
import type { Save } from './logic.ts'
import { applyExtras, collectExtras } from './extras.ts'

export type ClaimSave = { created?: boolean; username?: string | null; userId?: string; save?: unknown; saveRevision?: string | null }
type Auth = { token?: string | null; near?: unknown; refresh?: () => Promise<string | null> }
type Meta = { revision: string | null; ready: boolean; dirty: boolean }
type Binding = Meta & { uid: string; slot: string; auth: Auth; conflict?: boolean; sending?: Promise<boolean>; changes: number; baseline?: string }
let binding: Binding | undefined
let queued: number | undefined
let installed = false
let report = ''
let offlineSlot: string | undefined

const get = (key: string): unknown => {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') } catch { return null }
}
const put = (key: string, value: unknown): boolean => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false }
}
const validRevision = (value: unknown): value is string | null => value === null ||
  (typeof value === 'string' && value.length > 0 && value.length <= 100)
const isSave = (x: unknown): x is Save =>
  !!x && typeof x === 'object' && 'v' in x && x.v === 1 && 'body' in x &&
  typeof x.body === 'string' && !!('skills' in x && x.skills && typeof x.skills === 'object')
const readMeta = (slot: string): Meta | undefined => {
  const raw = get(slot + '.cloud') as Partial<Meta> | null
  return raw && validRevision(raw.revision) && typeof raw.ready === 'boolean' && typeof raw.dirty === 'boolean'
    ? { revision: raw.revision, ready: raw.ready, dirty: raw.dirty } : undefined
}
function writeMeta(s: Binding | undefined) {
  if (s) put(s.slot + '.cloud', { revision: s.revision, ready: s.ready, dirty: s.dirty })
}
function isCurrent(s: Binding): boolean {
  try { return s === binding && s.slot === slotKey() && isAccountBound() && localStorage.getItem('gd.extras.owner') === s.uid }
  catch { return false } // Storage can be disabled mid-session; never enqueue a snapshot with unknown ownership.
}
export function isProgressReady(): boolean {
  return !!binding && isCurrent(binding) && binding.ready
}
export function hasCachedProgress(uid: string): boolean {
  const prior = get(accountSlot(uid))
  return localStorage.getItem('gd.privy.userId') === uid && isSave(prior) && prior.signedUp === true &&
    !!prior.username && prior.username === localStorage.getItem('gd.privy.username') &&
    readMeta(accountSlot(uid))?.ready === true
}
export function progressNotice(): string { return report }
function notice(text: string): void {
  report = text
  window.dispatchEvent(new Event('gd:progress-notice'))
}

function snapshot() {
  return { ...getSave(), extras: collectExtras() }
}
function fingerprint(s: ReturnType<typeof snapshot>): string {
  const { at: _sampled, ...extras } = s.extras
  return JSON.stringify({ ...s, extras })
}
function preserve(s: Binding, copy: unknown): boolean {
  if (!copy) return true
  // Keep the first endangered copy, not an automatically rewritten version.
  const key = s.slot + '.recovery'
  return !!get(key) || put(key, copy)
}

export function recoveryCopy(): unknown {
  return isAccountBound() ? get(slotKey() + '.recovery') : null
}

export function suspendProgressSync(): void {
  // The rejected read cannot leave an old writer armed for a later pagehide.
  if (queued !== undefined) window.clearTimeout(queued)
  queued = undefined
  binding = undefined
  offlineSlot = undefined
}

function holdRecovery(message: string): null {
  suspendProgressSync()
  notice(message)
  return null
}

export function bindProgress(j: ClaimSave, auth: Auth, firstClaim = false) {
  try { return loadVerifiedProgress(j, auth, firstClaim) }
  catch { return holdRecovery('This browser could not open your account storage. Check browser storage settings and sign in again. No cloud changes were made.') }
}

function loadVerifiedProgress(j: ClaimSave, auth: Auth, firstClaim = false) {
  if (!j.userId || !j.username || !validRevision(j.saveRevision) ||
      (j.saveRevision !== null ? !isSave(j.save) : j.save != null) ||
      (!auth.token && !auth.near)) return holdRecovery('Could not verify your saved progress. Sign in again. Your save was not changed.')

  const slot = accountSlot(j.userId), local = get(slot), meta = readMeta(slot)
  const cloud = isSave(j.save) ? j.save : null
  const ownLocal = isSave(local) && local.signedUp === true && local.username === j.username
  // An existing username with a missing cloud row is not a new account. Never
  // invent an avatar on a second browser, or reinsert a previously versioned row.
  // A new account can start only on an explicit server-confirmed creation; an
  // interrupted setup resumes only with its own matching local slot and null base.
  firstClaim = firstClaim && j.created === true && !cloud
  if (!cloud && !(firstClaim && !local && !meta) && !(ownLocal && meta?.revision === null)) {
    return holdRecovery(ownLocal
      ? 'Your Game ID exists and this browser has an earlier copy, but no verified cloud save was returned. Keep this browser’s data. No new avatar was created.'
      : 'Your Game ID exists, but its saved progress is not available here. Keep the original browser’s data and retry when the account save is available. No new avatar was created.')
  }
  if (cloud && cloud.username && cloud.username !== j.username) {
    return holdRecovery('This save does not match your Game ID. Sign in again. No changes were made.')
  }
  // Equal revision means no other device has changed the shared copy since this browser read it.
  const sameBase = meta?.revision === j.saveRevision
  const keepLocal = ownLocal && sameBase && !!meta?.dirty
  const next: Binding = { uid: j.userId, slot, auth, revision: j.saveRevision, ready: !!cloud || (sameBase && !!meta?.ready), dirty: keepLocal, changes: 0 }
  report = ''
  if (cloud && isSave(local) && local.signedUp && !keepLocal) {
    const unsynced = meta?.dirty || !!get(slot + '.offline') || (!meta && (local.body !== cloud.body || local.xp > cloud.xp || local.reputation > cloud.reputation || local.ledger > cloud.ledger ||
      Object.keys(local.skills).some(k => local.skills[k as keyof Save['skills']]?.passed && !cloud.skills[k as keyof Save['skills']]?.passed)))
    if (unsynced) {
      const ownsExtras = isAccountBound() && slotKey() === slot && localStorage.getItem('gd.extras.owner') === j.userId
      if (!preserve(next, ownsExtras ? { ...local, extras: collectExtras() } : local)) return null
      report = 'This browser had a different save. Its local copy is kept and wasn’t merged with your account.'
    }
  }
  if (binding && queued !== undefined) window.clearTimeout(queued)
  queued = undefined
  const priorUser = localStorage.getItem('gd.privy.userId')
  localStorage.setItem('gd.privy.username', j.username)
  holdNearProof(auth.near ?? null)
  binding = undefined
  const outcome = adoptAccount(j.userId, j.username, keepLocal ? undefined : j.save, firstClaim)
  applyExtras(keepLocal ? undefined : j.save, j.userId, firstClaim && !priorUser)
  if (!(next.slot === slotKey() && isAccountBound())) return null
  binding = next
  if (!isCurrent(next)) return holdRecovery('Could not verify ownership of this browser’s save. Sign in again. No cloud changes were made.')
  if (cloud && !keepLocal) next.baseline = fingerprint(snapshot())
  offlineSlot = undefined
  try { localStorage.removeItem(next.slot + '.offline') } catch { /* private */ }
  writeMeta(next)
  install()
  if (next.ready && next.dirty) queueProgress()
  return { outcome, needsAvatar: !next.ready }
}

export function finishAvatar(): Promise<boolean> {
  if (!binding || !isCurrent(binding)) return Promise.resolve(false)
  binding.ready = true
  binding.dirty = true
  writeMeta(binding)
  return syncAccountProgress()
}
export function observeOfflineProgress(): void {
  if (!isAccountBound()) return
  offlineSlot = slotKey()
  install()
}

export function queueProgress(immediate = false): void {
  const s = binding
  if (!s?.ready || !isCurrent(s)) {
    if (offlineSlot && isAccountBound() && offlineSlot === slotKey()) {
      const meta = readMeta(offlineSlot)
      if (meta) put(offlineSlot + '.cloud', { ...meta, dirty: true })
      else put(offlineSlot + '.offline', true)
    }
    return
  }
  s.dirty = true
  s.changes++
  writeMeta(s)
  if (s.conflict || (!immediate && queued !== undefined)) return
  if (queued !== undefined) window.clearTimeout(queued)
  queued = window.setTimeout(() => {
    queued = undefined
    void syncAccountProgress()
  }, immediate ? 0 : 1200)
}

export async function syncAccountProgress(force = false, keepalive = false): Promise<boolean> {
  const s = binding
  if (!s || !isCurrent(s) || !s.ready || s.conflict) return false
  if (s.sending) {
    const ok = await s.sending
    return ok && isCurrent(s) && s.dirty ? syncAccountProgress(false, keepalive) : ok
  }
  if (!s.dirty && !force) return true
  let save: ReturnType<typeof snapshot>
  try { save = snapshot() } catch { return false } // Never upload incomplete data when browser storage cannot be read.
  const changes = s.changes, sent = fingerprint(save)
  if (s.baseline === sent && !s.dirty) return true
  const body = JSON.stringify({ save, expectedRevision: s.revision, ...(s.auth.near ? { near: s.auth.near } : {}) })
  if (keepalive && new TextEncoder().encode(body).length > 64_000) return false
  s.sending = (async () => {
    try {
      const send = () => fetch('/api/profile?op=progress', {
        method: 'POST', headers: { 'content-type': 'application/json', ...(s.auth.token ? { authorization: `Bearer ${s.auth.token}` } : {}) },
        body, ...(keepalive ? { keepalive: true } : {}),
      })
      let response = await send()
      if (response.status === 401 && !keepalive && s.auth.refresh && isCurrent(s)) {
        const token = await s.auth.refresh()
        if (token && token !== s.auth.token && isCurrent(s)) {
          // Verify the refreshed credential still belongs to this account, not another session in this browser.
          const check = await fetch('/api/claim-username', {
            method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
            body: '{}', signal: AbortSignal.timeout(4000),
          })
          const who = check.ok ? await check.json() as ClaimSave : null
          if (isCurrent(s) && who?.userId === s.uid) {
            s.auth.token = token
            // Retry the exact same snapshot and revision. A remote update is still a conflict.
            response = await send()
          }
        }
      }
      if (!isCurrent(s)) return false
      if (response.status === 409) {
        s.conflict = true
        s.dirty = true
        writeMeta(s)
        preserve(s, snapshot())
        notice('A newer account save exists on another device. This browser’s changes are kept here, not uploaded.')
        return false
      }
      if (!response.ok) return false
      const j = await response.json() as { saveRevision?: unknown }
      if (!isCurrent(s) || !validRevision(j.saveRevision) || j.saveRevision === null) return false
      s.revision = j.saveRevision
      s.baseline = sent
      s.dirty = s.changes !== changes
      writeMeta(s)
      return true
    } catch { return false }
  })()
  try { return await s.sending } finally {
    s.sending = undefined
    if (s.dirty && s.changes !== changes && isCurrent(s) && !s.conflict) queueProgress()
  }
}

function install() {
  if (installed) return
  installed = true
  onActivity(() => queueProgress())
  window.addEventListener('gd:avatar-edited', () => queueProgress())
  window.addEventListener('gd:homes-changed', () => queueProgress())
  window.addEventListener('gd:body-edited', () => queueProgress(true))
  window.addEventListener('online', () => void syncAccountProgress())
  window.addEventListener('pagehide', () => void syncAccountProgress(false, true))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void syncAccountProgress(false, true)
  })
  window.setInterval(() => { if (!document.hidden) void syncAccountProgress() }, 60_000)
}
