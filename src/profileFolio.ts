import './profileFolio.css'

// Authored outline symbols. They are decoration; each control retains a text label.
const paths = {
  cv: 'M6 2h8l4 4v16H6z M14 2v5h4 M9 11h6m-6 4h6m-6 4h4',
  'practice-portfolio': 'M5 4h14v16H5z M8 8h8m-8 4h8m-8 4h5',
  persona: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 6 0 0 1 16 0',
  activity: 'M3 20v-6m5 6V9m5 11V5m5 15V2',
  daybook: 'M5 3h14v18H5z M3 7h4m-4 5h4m-4 5h4m3-9h6m-6 4h6m-6 4h4',
  'financial-ladder': 'M4 20h5v-5h5v-5h6V4 M15 4h5v5',
  'study-rhythm': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2',
  books: 'M2 5c4-2 7-2 10 1 3-3 6-3 10-1v15c-4-2-7-2-10 0-3-2-6-2-10 0z M12 6v14',
  homes: 'M3 11L12 3l9 8M5 10v11h14V10M9 21v-6h6v6',
  cards: 'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M15.5 8h1',
  share: 'M12 5H4v15h15v-8 M13 4h7v7 M20 4l-9 9',
  wallet: 'M4 4h13v4 M4 8h16v12H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2 M20 12h-6a2 2 0 0 0 0 4h6',
  learning: 'M3 8l9-5 9 5-9 5z M6 11v6l6 4 6-4v-6',
  life: 'M12 21l-8-8a5 5 0 0 1 8-6 5 5 0 0 1 8 6z',
  finances: 'M4 5h16v14H4z M8 9h8 M8 15h5',
  rank: 'M12 2l10 10-10 10L2 12z M12 8l4 4-4 4-4-4z',
  arrow: 'M2 12h19 M15 6l6 6-6 6',
  settings: 'M10 3h4l.5 2.4 1.8.8 2.1-1.3 2.4 2.4-1.3 2.1.8 1.8 2.4.5v3.4l-2.4.5-.8 1.8 1.3 2.1-2.4 2.4-2.1-1.3-1.8.8-.5 2.4h-4l-.5-2.4-1.8-.8-2.1 1.3-2.4-2.4 1.3-2.1-.8-1.8L2 14.5v-3.4l2.4-.5.8-1.8-1.3-2.1 2.4-2.4 2.1 1.3 1.8-.8z M15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0Z',
} as const
type Icon = keyof typeof paths
type Section = Exclude<Icon, 'rank' | 'arrow' | 'settings'>

function element<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', copy = '') {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (copy) el.textContent = copy
  return el
}

function icon(key: Icon) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('focusable', 'false')
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('d', paths[key])
  svg.append(path)
  return svg
}

export function profileKey(key: HTMLButtonElement) {
  key.classList.add('folio-key')
  key.append(icon('arrow'))
  return key
}

type Nameplate = {
  title: string
  status: string
  rank: string
  settings: HTMLButtonElement
  badges: HTMLElement
  portrait?: () => string | null
  current: () => boolean
}

export function profileNameplate(data: Nameplate) {
  const hero = element('div', 'profile-hero folio-nameplate')
  const copy = element('div', 'folio-nameplate-copy')
  const rank = element('p', 'folio-rank')
  rank.append(icon('rank'), element('span', '', data.rank))
  const name = element('h3', 'folio-name', data.title)
  name.dataset.noI18n = ''
  const status = element('p', 'folio-identity', data.status)
  if (data.status.startsWith('@')) status.dataset.noI18n = ''
  const settings=data.settings
  settings.classList.add('folio-settings')
  settings.setAttribute('aria-label','Settings')
  settings.title='Settings'
  settings.replaceChildren(icon('settings'))
  const identity=element('div','folio-identity-row')
  identity.append(status,settings)
  copy.append(rank,name,identity)
  if (data.badges.childElementCount) copy.append(data.badges)
  hero.append(copy)

  // The portrait is the player's existing local WebGL snapshot, not a new image or remote request.
  // Keep the name and Settings key usable when graphics fall back or the capture fails.
  if (data.portrait) {
    const frame = element('div', 'folio-portrait')
    const img = element('img')
    img.alt = 'Your current player avatar'
    img.hidden = true
    img.decoding = 'async'
    const note = element('span', 'folio-portrait-pending', 'Preparing avatar…')
    note.setAttribute('role', 'status')
    frame.append(note, img)
    hero.append(frame)
    const capture = (refresh = false) => {
      if (!hero.isConnected || !data.current() || (!img.hidden && !refresh)) return
      const result = data.portrait?.()
      if (!result) return
      img.src = result
      img.hidden = false
      note.hidden = true
    }
    // Outfit readiness can arrive after the first open on slower devices.
    // The shared sheet listener forwards it only to the connected nameplate.
    hero.addEventListener('gd:portrait-changed', () => capture(true))
    requestAnimationFrame(() => window.setTimeout(capture, 0))
    for (const delay of [900, 2500, 6000, 9000, 15000, 22000]) window.setTimeout(capture, delay)
    window.setTimeout(() => { if (hero.isConnected && img.hidden) note.textContent = 'Avatar unavailable. Your profile is safe.' }, 22500)
  }
  return hero
}

export function profileDisclosure(key: Section, label: string, open: boolean, ...nodes: Node[]) {
  const d = element('details', 'pfold')
  d.dataset.profileSection = key
  // Retain the existing UI preference. No identity, lesson answers or reward data are written here.
  const pref = 'gd.pfold.' + (key === 'share' ? 'Invite and share' : key === 'cards' ? 'My cards' : label)
  try {
    const v = localStorage.getItem(pref)
    d.open = v === null ? open : v === '1'
  } catch { d.open = open }
  const title = element('summary', 'pfold-head')
  const chev = element('span', 'pfold-chev')
  chev.setAttribute('aria-hidden', 'true')
  title.append(icon(key), element('span', 'pfold-title', label))
  if (key === 'books' || key === 'wallet' || key === 'daybook' || key === 'homes' || key === 'finances' || key === 'practice-portfolio' || key === 'study-rhythm' || key === 'financial-ladder') title.append(element('small', 'folio-private', 'Private'))
  title.append(chev)
  const body = element('div', 'pfold-body')
  body.append(...nodes)
  d.append(title, body)
  d.addEventListener('toggle', () => {
    try { localStorage.setItem(pref, d.open ? '1' : '0') } catch { /* optional preference */ }
  })
  return d
}
