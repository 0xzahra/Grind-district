// Presentation only. Both the first rank and first claim can receive the same
// one-time grant. Listen to the confirmed credit, not sign-in, a timer, a
// saved activity from an earlier visit, or a balance that happens to be $1,000.
import { getSave, isAccountBound, onActivity, SIGNUP_BONUS, slotKey, subscribe } from './state.ts'
import { money } from './logic.ts'

let creditedSlot = ''
const receipt = `+$${SIGNUP_BONUS.toLocaleString('en-US')} in play money\nOnce per account.`

function activeSlot(): string {
  try {
    const s = getSave()
    if (s.signedUp && isAccountBound() && s.username === localStorage.getItem('gd.privy.username')) return slotKey()
  } catch { /* unavailable storage is not proof of a credit */ }
  return ''
}

export function paintStarterReceipt(): void {
  if (!creditedSlot) return
  if (creditedSlot !== activeSlot() || !getSave().activities.length) {
    creditedSlot = ''
    document.getElementById('cc-starter')?.remove()
    const status = document.getElementById('cc-status')
    if (status?.getAttribute('aria-describedby') === 'cc-starter') status.removeAttribute('aria-describedby')
    document.getElementById('creator-starter')?.remove()
    return
  }
  // The creator replaces the login success body. Preserve the receipt there
  // regardless of whether the credit or the creator arrived first.
  const creator = document.querySelector('#login-dlg .creator-preview-host')
  if (creator && !document.getElementById('creator-starter')) {
    const p = document.createElement('p')
    p.id = 'creator-starter'
    p.setAttribute('role', 'status')
    p.textContent = receipt
    creator.before(p)
  }
  const wallet = document.querySelector('#cc-status .cc-wal-text')
  if (wallet && !document.getElementById('cc-starter')) {
    const note = document.createElement('small')
    note.id = 'cc-starter'
    note.textContent = receipt
    wallet.append(note)
    document.getElementById('cc-status')?.setAttribute('aria-describedby', note.id)
    // On the overhead fallback the wallet may have painted before a slow reply.
    const amount = document.getElementById('cc-balance')
    if (amount) amount.textContent = money(getSave().ledger)
  }
}

export function watchStarterReceipt(): void {
  onActivity((kind, label, detail) => {
    if (kind !== 'money' || label !== 'Starting balance' || !detail.startsWith(money(SIGNUP_BONUS) + ' ')) return
    const slot = activeSlot()
    if (!slot) return
    creditedSlot = slot
    queueMicrotask(paintStarterReceipt)
  })
  // Resetting progress clears the activity ledger. Do not leave a stale receipt.
  subscribe(() => { if (creditedSlot && !getSave().activities.length) paintStarterReceipt() })
  window.addEventListener('gd-auth-changed', paintStarterReceipt)
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key === 'gd.privy.userId' || event.key === 'gd.privy.username') paintStarterReceipt()
  })
}
