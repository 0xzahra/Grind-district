import { readStandings, type PublicStandings } from './publicStandings.ts'
import './guestLeaderboard.css'

const node = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '') => {
  const n = document.createElement(tag)
  n.className = cls
  if (text) n.textContent = text
  return n
}

function scoreRows(points: number[], scale: number, unit: string) {
  const list = node('ol', 'gl-rows')
  points.forEach((passes, i) => {
    const row = node('li', 'gl-score')
    const bar = node('span', 'gl-meter')
    const fill = node('i', '')
    fill.style.width = (100 * passes / scale) + '%'
    bar.append(fill)
    bar.setAttribute('aria-hidden', 'true')
    const label = unit === 'week' ? passes + (passes === 1 ? ' lesson' : ' lessons') : passes + ' / ' + scale
    row.append(node('span', 'gl-position', '#' + (i + 1)), bar, node('b', '', label))
    list.append(row)
  })
  return list
}

function renderScores(feed: HTMLElement, b: PublicStandings) {
  const stamp = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Africa/Lagos' })
  const head = node('div', 'gl-heading')
  head.append(node('strong', '', 'Weekly leaders'), node('span', '', stamp(b.weekStart) + ' – ' + stamp(b.weekEnd - 1)))
  feed.replaceChildren(head)
  if (b.week.length) feed.append(scoreRows(b.week, b.week[0]!, 'week'))
  else feed.append(node('p', 'gl-empty', 'No one has passed a lesson yet this week.'))
  const history = node('details', 'gl-history')
  const title = node('summary', '')
  title.append(node('strong', '', 'All time'), node('span', '', b.learners.toLocaleString('en-GB') + (b.learners === 1 ? ' learner' : ' learners')))
  history.append(title)
  if (b.allTime.length) {
    history.append(node('p', 'gl-fine', 'Top ' + b.allTime.length + ' by lessons passed out of ' + b.total), scoreRows(b.allTime, b.total, 'all'))
  } else history.append(node('p', 'gl-empty', 'No lesson passes recorded yet.'))
  feed.append(history)
  const note = b.source === 'live-public' ? 'Live city scores · not test activity' : 'Weeks start Monday at midnight WAT'
  feed.append(node('span', 'gl-source', note))
}

// Guests never receive member data, even when their browser has an expired
// login. Signing in is an explicit choice, not a prerequisite for the scores.
export function renderGuestBoard(body: HTMLElement, status: 'guest' | 'expired' | 'offline', retry: () => void) {
  const box = node('div', 'gl-board')
  const feed = node('section', 'gl-feed')
  feed.setAttribute('aria-label', 'Anonymous lesson scores')
  feed.setAttribute('aria-live', 'polite')
  const access = node('div', 'gl-access')
  const note = node('p', 'gl-fine', status === 'offline'
    ? 'Your personal standings are unavailable. Try again to see profiles and your prizes.'
    : 'Sign in to view learner profiles and claim your own weekly prizes in play money.')
  const actions = node('div', 'gl-actions')
  const button = (label: string, run: () => void) => {
    const b = node('button', 'gl-key', label)
    b.type = 'button'
    b.onclick = run
    return b
  }
  const sign = async (mode: 'signin' | 'signup') => {
    try {
      const { chooseAge } = await import('./playControls.ts')
      if (!box.isConnected || !await chooseAge()) return
      const login = await import('./login.ts')
      if (!box.isConnected) return
      box.closest('#gd-modal')?.remove()
      login.openLogin('', mode)
    } catch { note.textContent = 'Could not open your account. Check your connection and try again.' }
  }
  if (status === 'offline') {
    actions.append(button('Retry my board', retry))
  } else {
    actions.append(button(status === 'expired' ? 'Sign in again' : 'Sign in', () => void sign('signin')))
    if (status === 'guest') actions.append(button('Create account', () => void sign('signup')))
  }
  access.append(note, actions)
  box.append(feed, access)
  body.replaceChildren(box)
  const load = async () => {
    feed.replaceChildren(node('p', 'gl-fine', 'Loading lesson scores…'))
    try {
      const r = await fetch('/api/track?op=leaderboard', { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(16_000) })
      const board = r.ok ? readStandings(await r.json()) : null
      if (board) { renderScores(feed, board); return }
    } catch { /* Missing data must never look like an empty week. */ }
    feed.replaceChildren(node('p', 'gl-empty', 'Scores are unavailable right now.'), button('Retry scores', () => void load()))
  }
  void load()
}
