/** Wallet navigation only. The callers keep ownership of the existing payment
 *  and transfer forms; opening a shortcut never authorizes or moves funds. */
const actions = [
  ['topup', 'Top up', '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>'],
  ['send', 'Send', '<path d="m5 19 14-14M9 5h10v10"/>'],
  ['request', 'Request', '<path d="M18 15H6V5h12v10Zm-9 4h6m-3-7V8m-2 2h4"/>'],
  ['receive', 'Receive', '<path d="m19 5-14 14m0-10v10h10"/>'],
  ['shop', 'Shop', '<path d="M6 8h12l-1 12H7L6 8Zm3 0a3 3 0 0 1 6 0"/>'],
  ['trade', 'Trade', '<path d="M4 16.5 9.5 11l3.5 3.5L20 7.5M15 7.5h5v5"/>'],
] as const

type Action = (typeof actions)[number][0]

export function walletQuickKeys(go: Record<Action, () => void>): HTMLElement {
  const section = document.createElement('section')
  section.className = 'wal-quick'
  section.setAttribute('aria-label', 'Wallet actions')
  const keys = document.createElement('div'), doors = document.createElement('div')
  keys.className = 'wal-round'
  doors.className = 'wal-shortcuts'
  for (const [id, label, path] of actions) {
    const door = id === 'shop' || id === 'trade'
    const b = document.createElement('button')
    b.type = 'button'
    b.className = door ? 'wal-door' : 'wal-act'
    b.dataset.walletAction = id
    b.onclick = go[id]
    const icon = document.createElement('span')
    icon.className = door ? 'wal-door-icon' : 'wal-act-c'
    icon.setAttribute('aria-hidden', 'true')
    icon.innerHTML = `<svg viewBox="0 0 24 24">${path}</svg>`
    const caption = document.createElement('small')
    caption.textContent = label
    b.append(icon, caption)
    ;(door ? doors : keys).append(b)
  }
  section.append(keys, doors)
  return section
}
