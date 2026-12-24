// Install remains an explicit player action. Never prompt for notification permission here.
import './pwa.css'

type InstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
let promptEvent: InstallPrompt | null = null
let installedThisVisit = false
let started = false

export function pwaInstalled(): boolean {
  return installedThisVisit || window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
}
function syncInstallControls(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-gd-install]').forEach((button) => {
    button.hidden = pwaInstalled()
    button.textContent = promptEvent ? 'Install Grind District' : 'Add to Home Screen'
  })
}
export function startPwa(): void {
  if (started) return
  started = true
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    promptEvent = event as InstallPrompt
    syncInstallControls()
  })
  window.addEventListener('appinstalled', () => {
    installedThisVisit = true
    promptEvent = null
    syncInstallControls()
  })
  window.matchMedia('(display-mode: standalone)').addEventListener?.('change', syncInstallControls)
  const badge = document.createElement('p')
  badge.className = 'pwa-connection'
  badge.setAttribute('role', 'status')
  badge.setAttribute('aria-live', 'polite')
  const update = () => {
    const offline = !navigator.onLine
    badge.hidden = !offline
    badge.textContent = offline ? 'Connection lost. Reconnect before using online features or recording progress.' : ''
  }
  document.body.append(badge)
  window.addEventListener('offline', update)
  window.addEventListener('online', update)
  update()
  if (import.meta.env.DEV || !window.isSecureContext || !('serviceWorker' in navigator)) return
  // Same worker as Web Push. Registration is independent of sign-in/permission; it never asks for either.
  const register = () => { void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => undefined) }
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}

export function installControl(className: string): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'pwa-install'
  const key = document.createElement('button')
  key.type = 'button'
  key.className = className
  key.dataset.gdInstall = ''
  key.hidden = pwaInstalled()
  key.textContent = promptEvent ? 'Install Grind District' : 'Add to Home Screen'
  const note = document.createElement('p')
  note.className = 'pwa-install-note'
  note.role = 'status'
  note.hidden = true
  key.addEventListener('click', async () => {
    if (pwaInstalled()) return
    const pending = promptEvent
    if (!pending) {
      const appleTouch = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      note.textContent = appleTouch
        ? 'In Safari, tap Share, then Add to Home Screen. Open again from your home screen.'
        : 'Open your browser menu and choose Install app or Add to Home Screen (Safari on Mac: Add to Dock). If unavailable, open the game in a supported browser.'
      note.hidden = false
      return
    }
    promptEvent = null
    key.disabled = true
    try {
      await pending.prompt()
      const choice = await pending.userChoice
      note.textContent = choice.outcome === 'accepted' ? 'Installation requested. Look for Grind District on your device.' : 'No problem. You can install later from the browser menu.'
    } catch {
      note.textContent = 'Installation could not start. Try from the browser menu.'
    } finally {
      note.hidden = false
      key.disabled = false
      syncInstallControls()
    }
  })
  wrap.append(key, note)
  return wrap
}
