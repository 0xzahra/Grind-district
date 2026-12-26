import { ANALYTICS_NOTICE_VERSION, parseAnalyticsReceipt, type AnalyticsReceipt } from './analyticsConsentCore.ts'

const KEY = 'gd.analytics.consent.v1'
const VISITOR = 'gd.analytics.visitor.v1'
let fallback: AnalyticsReceipt | null = null
// Keep the functional guest save key, local lessons, privacy choice and referral rewards intact.
export function clearOptionalAnalytics(): void {
  try {
    for (const k of [VISITOR, 'gd.events.buffer', 'gd.attribution', 'gd.funnel.once', 'gd.firstSeen', 'gd.returnDay', 'gd.firstCourseStarted'])
      localStorage.removeItem(k)
    for (const k of Object.keys(localStorage)) if (k.startsWith('gd.inviteOpened.')) localStorage.removeItem(k)
    sessionStorage.removeItem('gd.firstSession')
  } catch { /* no storage available */ }
}
export function analyticsPreference(): AnalyticsReceipt | null {
  try { return fallback ?? parseAnalyticsReceipt(JSON.parse(localStorage.getItem(KEY) || 'null')) } catch { return fallback }
}
function adultRoute(): boolean {
  try {
    const id = localStorage.getItem('gd.privy.userId'), near = localStorage.getItem('gd.near.account')
    const account = id ? 'gd.path.' + id : near ? 'gd.path.near:' + near : null
    return (account ? localStorage.getItem(account) : sessionStorage.getItem('gd.guest.path')) === 'city'
  } catch { return false }
}
export function analyticsReceipt(): AnalyticsReceipt | null {
  const choice = analyticsPreference()
  return choice?.choice === 'yes' && adultRoute() ? choice : null
}
export function analyticsVisitor(): string | null {
  if (!analyticsReceipt()) return null
  try {
    let id = localStorage.getItem(VISITOR)
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(VISITOR, id) }
    return id
  } catch { return null }
}
export function setAnalyticsPreference(choice: 'yes' | 'no'): void {
  const previous = analyticsPreference()
  if (previous?.choice === choice) {
    if (choice === 'no') clearOptionalAnalytics()
    window.dispatchEvent(new Event('gd:analytics-change'))
    return
  }
  if (previous?.choice !== 'yes') clearOptionalAnalytics()
  const receipt: AnalyticsReceipt = { version: ANALYTICS_NOTICE_VERSION, at: new Date().toISOString(), choice }
  // A rejected choice must never leave an old accepted receipt usable by other tabs.
  fallback = null
  try { localStorage.setItem(KEY, JSON.stringify(receipt)) } catch {
    // Storage failure means analytics remains off, even after tapping Accept.
    try { localStorage.removeItem(KEY) } catch { /* unavailable */ }
    fallback = { ...receipt, choice: 'no' }
  }
  if (choice === 'no' || !analyticsReceipt()) clearOptionalAnalytics()
  window.dispatchEvent(new Event('gd:analytics-change'))
}
function content(host: HTMLElement, finish: () => void) {
  const title = document.createElement('h2')
  title.textContent = 'Your privacy choices'
  const note = document.createElement('p')
  note.textContent = 'ZU LABS LTD uses necessary storage for game progress. Optional gameplay analytics help improve lessons and are off until you accept and choose the adult city. Rejecting does not limit play.'
  const link = document.createElement('a'); link.href = '/privacy-safety.html'; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Privacy & safety notice'
  const actions = document.createElement('div'); actions.className = 'gd-privacy-actions'
  for (const [choice, text] of [['no', 'Reject optional'], ['yes', 'Accept analytics']] as const) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text
    b.onclick = () => { setAnalyticsPreference(choice); finish() }
    actions.append(b)
  }
  host.append(title, note, link, actions)
}
export function mountPrivacyChoice(root: HTMLElement): void {
  if (analyticsPreference() || root.querySelector('.gd-privacy-banner')) return
  const banner = document.createElement('section')
  banner.className = 'gd-privacy-banner gd-privacy-surface'
  banner.setAttribute('aria-label', 'Privacy choices')
  const remove = () => banner.remove()
  content(banner, remove)
  root.append(banner)
  window.addEventListener('storage', (e) => { if (e.key === KEY && analyticsPreference()) remove() })
  window.addEventListener('gd:analytics-change', remove, { once: true })
}
export function openPrivacySettings(): void {
  if (document.getElementById('gd-privacy-settings')) return
  const dialog = document.createElement('dialog')
  dialog.className = 'gd-privacy-surface'; dialog.id = 'gd-privacy-settings'
  dialog.setAttribute('aria-label', 'Manage optional analytics')
  const status = document.createElement('p'); status.className = 'gd-privacy-status'
  status.textContent = analyticsPreference()?.choice === 'yes' ? 'Current choice: accepted for adult city visits.' : 'Current choice: analytics off.'
  dialog.append(status)
  // Only show an existing optional reference; never create one to display privacy preferences.
  try {
    const id = analyticsReceipt() && localStorage.getItem(VISITOR)
    if (id) {
      const reference = document.createElement('p')
      reference.textContent = 'Analytics reference (for a privacy request): ' + id
      reference.style.overflowWrap = 'anywhere'
      dialog.append(reference)
    }
  } catch { /* no reference */ }
  content(dialog, () => dialog.close())
  const close = document.createElement('button'); close.type='button'; close.textContent='Close without changing'; close.onclick = () => dialog.close()
  dialog.append(close); dialog.onclose = () => dialog.remove(); document.body.append(dialog); dialog.showModal()
}
