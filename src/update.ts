// (Version check: the live auto update was tested by deploying this file twice.)
// New deploy while playing: the game picks it up by itself at a safe moment, so nobody has to sign in again.
// Signals: /release.json names a newer build (freshness.ts), a lazy chunk from the old build fails to load
// (vite:preloadError), or index.html now references a different entry script (checked every 3 minutes).
// When a newer version is known, the page waits until the player is not in the middle of something (see isBusy),
// saves first, shows a brief "Updating to the latest version" toast and reloads. The sign-in (Privy) and the save
// live in the browser's storage, so a reload keeps the player signed in.
let shown = false
let waiting = false
let lastInput = Date.now()
let payments = 0
let toastEl: HTMLElement | null = null
type Flags = { __gdFetchHold?: boolean; __gdReloading?: boolean }

/** True while the player is mid-task: a McGrind shift, a lesson or quiz, any open panel, a payment or a sign-in. */
export function isBusy(): boolean {
  const b = document.body
  if (b.classList.contains('sheet-open') || b.classList.contains('cc-sheet-on') || b.classList.contains('mentor-on')) return true
  if (document.getElementById('mg-shift') || document.getElementById('cert-dlg') || document.getElementById('gd-modal') || document.getElementById('login-dlg')) return true
  if (document.querySelector('[role="dialog"]:not([hidden])')) return true
  if (payments > 0) return true
  // Coming back from a Google or X sign-in: let it finish.
  if (/[?&]privy_oauth_(code|state)=/.test(location.search)) return true
  return false
}
// Money moves in flight (top-ups, wallet sends, cash transfers, certificate minting) hold the update until they end.
const PAY = /\/api\/(topup-confirm|wallet|profile\?op=(cert-voucher|reward-wallet))/
if (typeof window !== 'undefined' && !(window as unknown as Flags).__gdFetchHold) {
  ;(window as unknown as Flags).__gdFetchHold = true
  const real = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const method = (init?.method ?? (typeof input === 'object' && 'method' in input ? input.method : 'GET')).toUpperCase()
    if (method !== 'POST' || !PAY.test(url)) return real(input, init)
    payments++
    const done = () => { window.setTimeout(() => { payments = Math.max(0, payments - 1) }, 1500) }
    const p = real(input, init)
    p.then(done, done)
    return p
  }
  for (const ev of ['pointerdown', 'keydown', 'touchstart', 'wheel'] as const) window.addEventListener(ev, () => { lastInput = Date.now() }, { passive: true, capture: true })
}

/** Save now, so the reload loses nothing: the local save, then the account copy (waits at most 2.5 seconds). */
async function saveFirst(): Promise<void> {
  try {
    const st = await import('./state.ts')
    st.saveNow()
    const login = await import('./login.ts')
    await Promise.race([login.syncProgress(), new Promise((r) => window.setTimeout(r, 2500))])
  } catch { /* the pagehide save still runs */ }
}

function updatingToast(): void {
  const b = document.createElement('div')
  b.setAttribute('role', 'status')
  b.id = 'gd-updating'
  b.textContent = 'Updating to the latest version'
  b.style.cssText = 'position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;padding:8px 14px;border-radius:999px;border:1px solid #ffffff2a;background:#141a17e6;color:#efe9dc;font:500 13px/1.2 system-ui,sans-serif;box-shadow:0 6px 24px #0008;pointer-events:none'
  document.body.append(b)
  toastEl = b
}

/** A newer version is live. Reload into it as soon as the player is between things. */
export function requestUpdate(): void {
  if (shown || waiting) return
  waiting = true
  const tick = async () => {
    // Not while busy, and not within 4 seconds of the last tap or key, so nothing is cut off mid-action.
    if (isBusy() || Date.now() - lastInput < 4000) { window.setTimeout(() => void tick(), 3000); return }
    shown = true
    updatingToast()
    await saveFirst()
    if (isBusy()) { shown = false; toastEl?.remove(); window.setTimeout(() => void tick(), 3000); return }
    ;(window as unknown as Flags).__gdReloading = true
    window.setTimeout(() => location.reload(), 1200)
  }
  void tick()
}
export function offerRefresh(): void { requestUpdate() }

const entry = () => document.querySelector<HTMLScriptElement>('script[type=module][src*="/assets/"]')?.getAttribute('src') ?? ''
let watching = false
export function watchUpdates(): void {
  if (watching) return // boot and the city both call this; one watcher is enough
  watching = true
  window.addEventListener('vite:preloadError', (e) => { e.preventDefault(); requestUpdate() })
  const mine = entry()
  if (!mine) return
  const look = async () => {
    if (shown || waiting) return
    const html = await fetch('/', { cache: 'no-store' }).then((r) => r.text()).catch(() => '')
    const m = html.match(/<script[^>]+type="module"[^>]+src="([^"]*\/assets\/[^"]+)"/)
    if (m && m[1] !== mine) requestUpdate()
  }
  window.setInterval(() => { if (!document.hidden) void look() }, 180_000)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void look() })
}
