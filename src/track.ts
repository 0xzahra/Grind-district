import { noteRecap, practiceNames } from './dayRecap.ts'
import { createStandaloneTracker } from './standalonePracticeModel.ts'
// Activity log: buffers events locally, flushes to /api/track when VITE_TRACKING=1.
// No personal data beyond a random visitor id (gd.guestId).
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

/** First-touch attribution from ?src, ?ref and ?utm_* (kept so guests / later sign-ups / NEAR keep their source). */
export function attribution(): Record<string, string> {
  return read<Record<string, string>>(ATTR, {})
}

/** Persist ?src= (and friends) as soon as possible. Safe to call more than once. */
export function captureAttribution(): void {
  try {
    const q = new URLSearchParams(location.search)
    const got: Record<string, string> = {}
    for (const [k, v] of q) if ((k === 'src' || k === 'ref' || k.startsWith('utm_')) && v) got[k] = v.slice(0, 80)
    const cur = read<Record<string, string> | null>(ATTR, null)
    // index.html's first-paint script saves the attribution (and flags a brand-new browser with gd.fresh) before
    // this runs, so a new visitor is the flag, or no attribution at all.
    const fresh = localStorage.getItem('gd.fresh') === '1'
    if (!cur || fresh) {
      if (!cur) localStorage.setItem(ATTR, JSON.stringify({ ...got, landing: location.pathname, at: new Date().toISOString() }))
      localStorage.removeItem('gd.fresh')
      track('first_visit', { ...(cur ?? {}), ...got })
    } else if (got.src && !cur.src) {
      // URL brought a source that the first landing lacked — keep it for later signup / NEAR.
      localStorage.setItem(ATTR, JSON.stringify({ ...cur, ...got }))
    }
  } catch { /* private mode */ }
}

export function track(name: EventName, props: Record<string, unknown> = {}): void {
  if (name === 'practice_complete' && !props.lab && typeof props.course === 'string' && Object.hasOwn(practiceNames, props.course)) noteRecap(props.course as keyof typeof practiceNames)
  // For You (forYou.ts) learns from lessons, shares and certificates too (on this device only).
  try { window.dispatchEvent(new CustomEvent('gd:did', { detail: name })) } catch { /* */ }
  try {
    const anon = localStorage.getItem('gd.guestId') ?? 'unknown'
    const buf = read<unknown[]>(BUF, [])
    buf.push({ name, props, anon_id: anon, session_id: SESSION, at: new Date().toISOString() })
    localStorage.setItem(BUF, JSON.stringify(buf.slice(-200)))
  } catch { /* storage full or blocked */ }
}

/** Fire a funnel step once per visitor id (dated ISO timestamp is on every event via `at`). */
export function trackFunnelOnce(name: 'opened_page' | 'guest_play' | 'account_created' | 'first_lesson' | 'first_course_start' | 'first_course_complete', props: Record<string, unknown> = {}): void {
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
  if (!ON) return Promise.resolve()
  if (pending) { again = true; return pending }
  pending = drain().finally(() => { pending = undefined })
  return pending
}

async function drain(): Promise<void> {
  do {
    again = false
    const buf = read<unknown[]>(BUF, [])
    if (!Array.isArray(buf) || !buf.length) return
    try {
      const r = await fetch('/api/track', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ events: buf }), keepalive: true })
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

export function startTracking(): void {
  try {
    if (!localStorage.getItem('gd.guestId')) localStorage.setItem('gd.guestId', crypto.randomUUID?.() ?? String(Date.now()))
    captureAttribution()
    trackFunnelOnce('opened_page')
    track('session_start', { ref: document.referrer.slice(0, 120) })
  } catch { /* ignore */ }
  window.setInterval(() => void flush(), 15_000)
  window.addEventListener('pagehide', () => void flush())
  window.setTimeout(() => void flush(), 3000)
}
