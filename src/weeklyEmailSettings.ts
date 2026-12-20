import { WEEKLY_EMAIL_CONSENT } from './weeklyEmailCopy.ts'
import './weeklyEmailSettings.css'

type Preference = { eligible: boolean; subscribed: boolean; hasConsent: boolean }
type Change = { action: 'unsubscribe' } | { action: 'subscribe'; adultAttestation: true; weeklyOptIn: true; consentVersion: typeof WEEKLY_EMAIL_CONSENT }
type Request = (change: Change | undefined, owner: string) => Promise<Partial<Preference>>
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, copy = '') => { const el = document.createElement(tag); el.textContent = copy; return el }
const signedInOwner = () => {
  try { return localStorage.getItem('gd.privy.userId') } catch { return null }
}
async function requestPreference(change: Change | undefined, owner: string): Promise<Partial<Preference>> {
  const token = await (await import('./login.ts')).accessToken()
  if (!token || signedInOwner() !== owner) throw Error('Sign in with Google to manage weekly email.')
  const response = await fetch('/api/profile?op=weekly-email', {
    method: change ? 'POST' : 'GET', cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, 'X-Weekly-Email-Owner': owner, ...(change ? { 'Content-Type': 'application/json' } : {}) },
    ...(change ? { body: JSON.stringify(change) } : {}),
  })
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw Error('Sign in with a linked Gmail address to manage weekly email.')
    if (response.status === 409) throw Error('Your preference changed elsewhere. Reopen this section to refresh it.')
    throw Error('Weekly email is currently unavailable. No change was confirmed.')
  }
  const data = await response.json() as Partial<Preference>
  if (typeof data.subscribed !== 'boolean' || typeof data.hasConsent !== 'boolean') throw Error('Could not confirm your weekly email preference.')
  return data
}

function check(copy: string) {
  const label = node('label'), checkbox = node('input')
  checkbox.type = 'checkbox'
  label.className = 'weekly-email-check'
  label.append(checkbox, node('span', copy))
  return { label, checkbox }
}

export function weeklyEmailSettings(signedIn: boolean, request: Request = requestPreference): HTMLDetailsElement {
  const fold = node('details')
  fold.className = 'weekly-email-settings'
  const summary = node('summary', 'Weekly email')
  const body = node('div'); body.className = 'weekly-email-body'
  fold.append(summary, body)
  const blurb = node('p', 'One Grind District email a week with new lessons, city updates and practice ideas. Optional and separate from message alerts.')
  const status = node('p'); status.setAttribute('role', 'status')
  const controls = node('div')
  body.append(blurb, status, controls)
  const owner = signedInOwner()
  let version = 0, busy = false, lastEligible = false
  const current = (v: number) => fold.isConnected && v === version && signedInOwner() === owner
  const announce = (text: string) => { status.textContent = text }
  const run = async (change?: Change) => {
    if (!owner || !fold.isConnected || signedInOwner() !== owner) {
      controls.replaceChildren()
      announce('Your account changed. Reopen Settings.')
      return
    }
    const v = ++version
    busy = true
    controls.replaceChildren()
    announce(change ? 'Saving your preference…' : 'Checking your preference…')
    try {
      const data = await request(change, owner)
      if (!current(v)) return
      busy = false
      render(data, change)
    } catch (err) {
      if (!current(v)) return
      busy = false
      announce(err instanceof Error ? err.message : 'This preference is unavailable right now.')
      const retry = node('button', 'Check again'); retry.type = 'button'; retry.className = 'ghost'
      retry.onclick = () => { if (!busy) void run() }
      controls.replaceChildren(retry)
    }
  }
  function render(data: Partial<Preference>, change?: Change) {
    controls.replaceChildren()
    if (typeof data.eligible === 'boolean') lastEligible = data.eligible
    const eligible = lastEligible
    if (data.subscribed) {
      announce('Weekly email is on for your linked Gmail address.')
    } else if (!eligible) {
      announce(data.hasConsent ? 'Your linked Gmail address changed. A new opt-in is required.' : 'A Gmail address linked through Google sign-in is needed.')
    } else {
      announce(change?.action === 'unsubscribe' ? 'You’ve unsubscribed.' : 'Weekly email is off.')
    }
    if (eligible && !data.subscribed) {
      const weekly = check('Send me the weekly Grind District email at the Gmail address linked to my account.')
      const adult = check('I am 18 or older.')
      const subscribe = node('button', 'Subscribe to weekly email'); subscribe.type = 'button'; subscribe.className = 'primary'; subscribe.disabled = true
      const sync = () => { subscribe.disabled = !weekly.checkbox.checked || !adult.checkbox.checked }
      weekly.checkbox.onchange = sync; adult.checkbox.onchange = sync
      subscribe.onclick = () => {
        if (!busy && weekly.checkbox.checked && adult.checkbox.checked) {
          void run({ action: 'subscribe', adultAttestation: true, weeklyOptIn: true, consentVersion: WEEKLY_EMAIL_CONSENT })
        }
      }
      controls.append(weekly.label, adult.label, subscribe)
    }
    if (data.hasConsent || data.subscribed) {
      const unsubscribe = node('button', 'Unsubscribe from weekly email'); unsubscribe.type = 'button'; unsubscribe.className = 'ghost'
      unsubscribe.onclick = () => { if (!busy) void run({ action: 'unsubscribe' }) }
      controls.append(unsubscribe)
    }
  }
  fold.addEventListener('toggle', () => {
    if (!fold.open) { if (!busy) version++; return }
    if (!signedIn || !owner || owner.startsWith('near:')) { announce('Sign in with Google to choose weekly email.'); controls.replaceChildren(); return }
    if (!busy) void run()
  })
  return fold
}
