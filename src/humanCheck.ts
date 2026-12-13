// "Verified human" badge: a check mark beside a real player's name when the server confirms they signed in with
// a verified Privy account and claimed a username (api/check-username.ts op=human, api/_human.ts). Guests, NPCs
// and unverified accounts get no badge. Answers are cached for the session so a crowd does not flood the API.
const cache = new Map<string, Promise<boolean>>()

export function isHuman(username: string | null | undefined): Promise<boolean> {
  const u = String(username ?? '').trim().replace(/^@/, '').toLowerCase()
  if (!u || u === 'guest' || !/^[a-z0-9_]{3,16}$/.test(u)) return Promise.resolve(false)
  let p = cache.get(u)
  if (!p) {
    p = fetch(`/api/check-username?op=human&u=${encodeURIComponent(u)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { human?: boolean } | null) => j?.human === true)
      .catch(() => false)
    p.then((ok) => { if (!ok) window.setTimeout(() => cache.delete(u), 60_000) })
    cache.set(u, p)
  }
  return p
}

/** A small gold check mark pill. */
export function humanBadge(compact = false): HTMLElement {
  const b = document.createElement('span')
  b.className = `human-badge${compact ? ' compact' : ''}`
  b.textContent = compact ? '✓' : '✓ Verified human'
  b.title = 'Verified human: signed in with a verified account'
  b.setAttribute('aria-label', 'Verified human')
  return b
}

/** Append the badge to el once the server says @username is a verified human. */
export function badgeIfHuman(el: HTMLElement, username: string | null | undefined, compact = false): void {
  void isHuman(username).then((ok) => { if (ok && el.isConnected && !el.querySelector('.human-badge')) el.append(humanBadge(compact)) })
}
