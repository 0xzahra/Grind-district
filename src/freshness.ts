// Players always end up on the newest version, without anyone having to do anything. Every deploy ships
// /release.json naming the live version (vite.config.ts); an open game checks it every ten minutes and whenever
// the tab comes back into view. When a newer version is live:
// - on the title screen, or after the tab was away for ten minutes or more, the page simply reloads into it;
// - mid-play, the small "Update available · tap to refresh" toast offers it (update.ts), so nobody is pulled out
//   of a lesson or a trade. Progress is saved as it happens, so a reload loses nothing.
import { offerRefresh } from './update.ts'
type Deps = { onTitle: () => boolean }

export function watchForUpdates(d: Deps): void {
  if (import.meta.env.DEV) return
  let hiddenAt = 0, newer: string | null = null, offered = ''
  const check = async (): Promise<void> => {
    try {
      const r = await fetch('/release.json', { cache: 'no-store' })
      if (!r.ok) return
      const id = String(((await r.json()) as { id?: string }).id ?? '')
      if (!id || id === __BUILD__) return
      newer = id
      if (d.onTitle()) { location.reload(); return }
      if (offered !== id) { offered = id; offerRefresh() }
    } catch { /* offline: try again later */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return }
    // Back after a long while with a newer version already known: straight into it.
    if (newer && hiddenAt && Date.now() - hiddenAt > 10 * 60_000) { location.reload(); return }
    void check()
  })
  window.setInterval(() => { if (!document.hidden) void check() }, 10 * 60_000)
  window.setTimeout(() => void check(), 60_000)
}

// A panel's code loads on first use. After a deploy, an open tab still asks for the old file names, which no
// longer exist, so a key (Players, Trade, Controls...) did nothing. When a part fails to load, reload into the new
// version straight away (progress is saved as it happens), at most once a minute so a real outage cannot loop.
if (typeof window !== 'undefined') {
  const KEY = 'gd.reloadedForUpdate'
  const reloadNow = () => {
    if (!navigator.onLine) return false
    let last = 0
    try { last = Number(sessionStorage.getItem(KEY) ?? 0) } catch { /* private mode */ }
    if (Date.now() - last < 60_000) return false
    try { sessionStorage.setItem(KEY, String(Date.now())) } catch { /* private mode */ }
    const note = document.createElement('p'); note.className = 'upd-reload'; note.setAttribute('role', 'status'); note.textContent = 'Loading the new version of the game…'
    document.body.append(note)
    window.setTimeout(() => location.reload(), 350)
    return true
  }
  window.addEventListener('vite:preloadError', (e) => { if (reloadNow()) e.preventDefault() })
  window.addEventListener('unhandledrejection', (e) => {
    const m = String((e.reason as { message?: string } | undefined)?.message ?? e.reason ?? '')
    if (/dynamically imported module|Importing a module script failed|error loading dynamically|Failed to fetch dynamically/i.test(m) && reloadNow()) e.preventDefault()
  })
}
