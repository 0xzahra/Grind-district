import { noteRecap, practiceNames } from './dayRecap.ts'
import { createStandaloneTracker } from './standalonePracticeModel.ts'
import { analyticsPreference, analyticsReceipt, analyticsVisitor, clearOptionalAnalytics } from './analyticsConsent.ts'
// Activity log: buffers events locally, flushes to /api/track when VITE_TRACKING=1.
// Optional, versioned opt-in only for adult paths; separate analytics visitor ID, not the game save ID.
export type EventName =
  | 'first_visit' | 'session_start' | 'signup' | 'course_start' | 'course_complete' | 'cert_shared' | 'cert_minted'
  | 'cv_shared' | 'share_click' | 'transfer' | 'topup_attempt'
  // Dated funnel steps (Build App & Earn, 9 Nov): opened page → guest play → account → first lesson.
  | 'opened_page' | 'guest_play' | 'account_created' | 'first_lesson'
  | 'sign_in' | 'logout' | 'account_deleted' | 'wallet_connected'
  // Retention and first-session drop-off (journey.ts): milestone steps, session length, returns on a later day,
  // the first course started and passed, CV updates, and certificate / CV views.
  | 'step' | 'session_length' | 'return_session' | 'first_course_start' | 'first_course_complete' | 'cv_updated'
  | 'cert_viewed' | 'practice_start' | 'practice_complete'

const ON = import.meta.env.VITE_TRACKING === '1'
const BUF = 'gd.events.buffer'
const ATTR = 'gd.attribution'
const FUNNEL_ONCE = 'gd.funnel.once'
const SESSION = crypto.randomUUID?.() ?? String(Date.now())

function read<T>(key: string, fallback: T): T {
  try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback } catch { return fallback }
}

/** First-touch campaign attribution after optional consent only. */
export function attribution(): Record<string, string> {
  return analyticsReceipt() ? read<Record<string, string>>(ATTR, {}) : {}
}
function sourceTag(value: string): string | null {
  // A campaign label, never a URL, email, arbitrary query value or free text.
  return /^[a-z0-9_.-]{1,48}$/i.test(value) ? value : null
}
export function captureAttribution(): void {
  if (!ON || !analyticsReceipt()) return
  try {
    const q = new URLSearchParams(location.search)
    const got: Record<string, string> = {}
    for (const key of ['src', 'utm_source', 'utm_medium', 'utm_campaign']) {
      const v = sourceTag(q.get(key) || '')
      if (v) got[key] = v
    }
    const cur = read<Record<string, string> | null>(ATTR, null)
    if (!cur) {
      localStorage.setItem(ATTR, JSON.stringify({ ...got, landing: location.pathname === '/' ? '/' : '/lesson' }))
      track('first_visit', { ...got })
    }
  } catch { /* private mode */ }
}
export function track(name: EventName, props: Record<string, unknown> = {}): void {
  if (name === 'practice_complete' && !props.lab && typeof props.course === 'string' && Object.hasOwn(practiceNames, props.course)) noteRecap(props.course as keyof typeof practiceNames)
  // For You (forYou.ts) learns from lessons, shares and certificates too (on this device only).
  try { window.dispatchEvent(new CustomEvent('gd:did', { detail: name })) } catch { /* */ }
  try {
    if (!ON || !analyticsReceipt()) return
    const anon = analyticsVisitor()
    if (!anon) return
    const safeProps: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(props)) {
      if (/user|email|address|wallet|username|privy/i.test(key) && key !== 'via') continue
      if (typeof value === 'string' && value.length <= 80 && !value.includes('@') && !value.includes('://')) safeProps[key] = value
      else if (typeof value === 'number' || typeof value === 'boolean') safeProps[key] = value
    }
    const buf = read<unknown[]>(BUF, [])
    buf.push({ name, props: safeProps, anon_id: anon, session_id: SESSION, at: new Date().toISOString() })
    localStorage.setItem(BUF, JSON.stringify(buf.slice(-200)))
  } catch { /* storage full or blocked */ }
}

/** Fire a funnel step once per visitor id (dated ISO timestamp is on every event via `at`). */
export function trackFunnelOnce(name: 'opened_page' | 'guest_play' | 'account_created' | 'first_lesson' | 'first_course_start' | 'first_course_complete', props: Record<string, unknown> = {}): void {
  if (!ON || !analyticsReceipt()) { track(name, props); return }
  try {
    const once = read<Record<string, string>>(FUNNEL_ONCE, {})
    if (once[name]) return
    once[name] = new Date().toISOString()
    localStorage.setItem(FUNNEL_ONCE, JSON.stringify(once))
    track(name, { ...props, ...attribution() })
  } catch { track(name, props) }
}

const standalonePractice = createStandaloneTracker(track)
export const beginStandalonePractice = standalonePractice.start
export const finishStandalonePractice = standalonePractice.complete

export async function flushTracking(): Promise<void> { return flush() }

// A pagehide and a visibility change often arrive together. Send their shared batch once,
// and never remove a later event just because the capped local queue shifted mid-request.
let pending: Promise<void> | undefined
let again = false
function flush(): Promise<void> {
  if (!ON || !analyticsReceipt()) return Promise.resolve()
  if (pending) { again = true; return pending }
  pending = drain().finally(() => { pending = undefined })
  return pending
}

async function drain(): Promise<void> {
  do {
    again = false
    const consent = analyticsReceipt()
    if (!consent) return
    const buf = read<unknown[]>(BUF, [])
    if (!Array.isArray(buf) || !buf.length) return
    try {
      const r = await fetch('/api/track', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ events: buf, consent }), keepalive: true })
      if (!analyticsReceipt()) return
      if (!r.ok) return
      // Count identical events separately; a second tab may have already acknowledged this batch.
      const sent = new Map<string, number>()
      for (const e of buf) {
        const k = JSON.stringify(e)
        sent.set(k, (sent.get(k) ?? 0) + 1)
      }
      const left = read<unknown[]>(BUF, []).filter(e => {
        const k = JSON.stringify(e), n = sent.get(k) ?? 0
        if (n === 0) return true
        sent.set(k, n - 1)
        return false
      })
      localStorage.setItem(BUF, JSON.stringify(left))
    } catch { return /* retry on the next scheduled flush */ }
  } while (again)
}

let started = false
let active = false
function refreshTracking() {
  const allowed = ON && !!analyticsReceipt()
  if (!analyticsPreference() || analyticsPreference()?.choice === 'no') clearOptionalAnalytics()
  if (!allowed) { active = false; return }
  if (active) return
  active = true
  if (!analyticsVisitor()) return
  captureAttribution()
  trackFunnelOnce('opened_page')
  track('session_start')
}
export function startTracking(): void {
  if (started) return
  started = true
  refreshTracking()
  for (const event of ['gd:analytics-change', 'gd:path-changed', 'gd-auth-changed', 'storage']) window.addEventListener(event, refreshTracking)
  window.setInterval(() => void flush(), 15_000)
  window.addEventListener('pagehide', () => void flush())
  window.setTimeout(() => void flush(), 3000)
}
