// Realistic practice-only NFT Marketplace workspace.
// Zero real wallets, real funds, chain calls, or persistent city-ledger writes.
import { node } from './fieldExercise.ts'
import { practiceMoney, type PracticeWallet } from './practiceWallet.ts'
import { sampleMarket } from './playgroundWorkspaceData.ts'
import './nftMarketplacePractice.css'

export type ArtStyle = 'indigo' | 'tram' | 'courtyard' | 'sunset' | 'emerald'
type AvatarStyle = { id: string; label: string; color: string }
type ProvenanceEvent = { label: string; detail: string }
type MarketItem = {
  id: string
  name: string
  group: string
  symbol: string
  maker: string
  owner: string
  price: number
  royaltyPercent: number
  supply: number
  serial: string
  art: ArtStyle
  licence: string
  traits: [string, string][]
  history: ProvenanceEvent[]
}
type Offer = {
  id: string
  itemId: string
  itemName: string
  from: string
  amount: number
  direction: 'incoming' | 'outgoing'
  status: 'open' | 'accepted' | 'declined' | 'cancelled'
}
type Profile = {
  name: string
  bio: string
  avatarId: string
  saved: boolean
}
type MarketSession = {
  walletConnected: boolean
  walletHandle: string
  earned: number
  profile: Profile
  items: MarketItem[]
  owned: Set<string>
  listings: Map<string, number>
  offers: Offer[]
  favorites: Set<string>
}

const AVATARS: readonly AvatarStyle[] = [
  { id: 'indigo', label: 'Indigo', color: '#3f57a8' },
  { id: 'terracotta', label: 'Terracotta', color: '#b56038' },
  { id: 'emerald', label: 'Emerald', color: '#1b6b54' },
  { id: 'gold', label: 'Gold', color: '#a87d22' },
  { id: 'coral', label: 'Coral', color: '#a84457' },
]

const ART_STYLES: readonly { id: ArtStyle; label: string }[] = [
  { id: 'indigo', label: 'Indigo weave' },
  { id: 'tram', label: 'Tramline print' },
  { id: 'courtyard', label: 'Courtyard rain' },
  { id: 'sunset', label: 'Desert sunset' },
  { id: 'emerald', label: 'Emerald arch' },
]

const PALETTES: Record<ArtStyle, string[]> = {
  indigo: ['#1b1f5c', '#3b4cca', '#8f7bff', '#f4b6ff', '#7ee8fa'],
  tram: ['#2b1230', '#c2410c', '#fb923c', '#fde68a', '#7c2d12'],
  courtyard: ['#052e2b', '#0f766e', '#2dd4bf', '#bef264', '#f0fdfa'],
  sunset: ['#3b0764', '#be185d', '#f97316', '#fcd34d', '#fff7ed'],
  emerald: ['#022c22', '#047857', '#34d399', '#a7f3d0', '#fbbf24'],
}

function hashSeed(text: string) {
  let h = 2166136261
  for (const ch of text) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0 }
  return h || 1
}
function rng(seed: number) {
  let s = seed >>> 0
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
}

// Gallery-style procedural SVG artwork, deterministic per item and style.
export function artSvg(style: ArtStyle, seedText: string) {
  const p = PALETTES[style]
  const r = rng(hashSeed(style + '|' + seedText))
  const id = 'g' + hashSeed(seedText + style).toString(36)
  let body = ''
  if (style === 'indigo') {
    for (let i = 0; i < 9; i++) {
      const y = 20 + i * 42 + r() * 10
      body += '<path d="M-10 ' + y + ' C 80 ' + (y - 40 - r() * 30) + ', 200 ' + (y + 40 + r() * 30) + ', 410 ' + (y - 10) + '" fill="none" stroke="' + p[1 + (i % 4)] + '" stroke-width="' + (6 + r() * 12).toFixed(1) + '" stroke-linecap="round" opacity="' + (0.55 + r() * 0.4).toFixed(2) + '"/>'
    }
    body += '<circle cx="' + (90 + r() * 220).toFixed(0) + '" cy="' + (90 + r() * 200).toFixed(0) + '" r="' + (40 + r() * 30).toFixed(0) + '" fill="' + p[3] + '" opacity=".85"/>'
  } else if (style === 'tram') {
    body += '<circle cx="280" cy="110" r="62" fill="' + p[3] + '"/>'
    for (let i = 0; i < 7; i++) {
      const y = 190 + i * 32
      body += '<rect x="0" y="' + y + '" width="400" height="' + (10 + i * 2) + '" fill="' + p[i % 2 ? 1 : 4] + '" opacity="' + (0.9 - i * 0.07).toFixed(2) + '"/>'
    }
    const x = 60 + r() * 160
    body += '<rect x="' + x + '" y="215" width="150" height="80" rx="12" fill="' + p[0] + '"/><rect x="' + (x + 14) + '" y="230" width="50" height="34" rx="4" fill="' + p[3] + '"/><rect x="' + (x + 80) + '" y="230" width="50" height="34" rx="4" fill="' + p[3] + '"/><circle cx="' + (x + 35) + '" cy="300" r="12" fill="' + p[2] + '"/><circle cx="' + (x + 115) + '" cy="300" r="12" fill="' + p[2] + '"/>'
  } else if (style === 'courtyard') {
    for (let i = 0; i < 5; i++) {
      const cx = 40 + i * 80, w = 60
      body += '<path d="M' + cx + ' 400 V' + (170 + r() * 40).toFixed(0) + ' a' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + w + ' 0 V400 Z" fill="' + p[1 + (i % 3)] + '" opacity="' + (0.6 + r() * 0.35).toFixed(2) + '"/>'
    }
    for (let i = 0; i < 40; i++) body += '<line x1="' + (r() * 400).toFixed(0) + '" y1="' + (r() * 300).toFixed(0) + '" x2="' + (r() * 400 - 8).toFixed(0) + '" y2="' + (r() * 300 + 26).toFixed(0) + '" stroke="' + p[4] + '" stroke-width="2" opacity=".55"/>'
  } else if (style === 'sunset') {
    body += '<circle cx="' + (140 + r() * 120).toFixed(0) + '" cy="170" r="78" fill="' + p[3] + '"/>'
    for (let i = 0; i < 5; i++) {
      const y = 230 + i * 36
      body += '<path d="M0 ' + y + ' Q 100 ' + (y - 30 - r() * 20).toFixed(0) + ' 200 ' + y + ' T 400 ' + y + ' V400 H0 Z" fill="' + p[Math.max(0, 2 - Math.floor(i / 2))] + '" opacity="' + (0.95 - i * 0.08).toFixed(2) + '"/>'
    }
  } else {
    for (let i = 6; i >= 1; i--) {
      const w = i * 56, x = 200 - w / 2
      body += '<path d="M' + x + ' 400 V' + (400 - i * 48) + ' a' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + w + ' 0 V400 Z" fill="' + p[i % 4] + '" opacity=".92"/>'
    }
    for (let i = 0; i < 14; i++) body += '<circle cx="' + (r() * 400).toFixed(0) + '" cy="' + (r() * 160).toFixed(0) + '" r="' + (1 + r() * 3).toFixed(1) + '" fill="' + p[4] + '"/>'
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Generated practice artwork"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient></defs><rect width="400" height="400" fill="url(#' + id + ')"/>' + body + '</svg>'
}
function paint(el: HTMLElement, style: ArtStyle, seed: string) {
  const doc = new DOMParser().parseFromString(artSvg(style, seed), 'image/svg+xml')
  el.replaceChildren(document.importNode(doc.documentElement, true))
}

const SVGNS = 'http://www.w3.org/2000/svg'
function icon(paths: string, cls = '') {
  const s = document.createElementNS(SVGNS, 'svg')
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('fill', 'none')
  s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round')
  if (cls) s.setAttribute('class', cls)
  for (const c of [...new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + paths + '</svg>', 'image/svg+xml').documentElement.childNodes]) s.append(document.importNode(c, true))
  return s
}
const verified = () => {
  const s = document.createElementNS(SVGNS, 'svg')
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'nmp-verified'); s.setAttribute('aria-label', 'Verified collection'); s.setAttribute('role', 'img')
  const t = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + '<path fill="#2081e2" d="M12 1.8 14.6 4l3.4-.3.8 3.3 2.9 1.8-1.3 3.2 1.3 3.2-2.9 1.8-.8 3.3-3.4-.3L12 22.2 9.4 20l-3.4.3-.8-3.3-2.9-1.8L3.6 12 2.3 8.8l2.9-1.8.8-3.3L9.4 4 12 1.8Z"/><path fill="#fff" d="m10.7 15.3-3-3 1.4-1.4 1.6 1.6 4.2-4.2 1.4 1.4-5.6 5.6Z"/>' + '</svg>', 'image/svg+xml').documentElement
  for (const c of [...t.childNodes]) s.append(document.importNode(c, true))
  return s
}

const marketSessions = new WeakMap<PracticeWallet, MarketSession>()

function makeInitialItems(): MarketItem[] {
  return sampleMarket.map((p, idx) => ({
    id: p.id,
    name: p.name,
    group: p.group,
    symbol: p.group.slice(0, 3).toUpperCase(),
    maker: p.maker,
    owner: p.maker,
    price: p.price,
    royaltyPercent: idx === 0 ? 5 : idx === 1 ? 4 : 6,
    supply: idx === 0 ? 12 : idx === 1 ? 8 : 10,
    serial: p.serial,
    art: p.art as ArtStyle,
    licence: p.licence,
    traits: [
      ['Edition', p.serial],
      ['Style', ART_STYLES.find(a => a.id === p.art)?.label ?? 'District print'],
      ['Royalty', (idx === 0 ? 5 : idx === 1 ? 4 : 6) + '% creator'],
      ['Network', 'Practice only'],
    ],
    history: [
      { label: 'Minted', detail: p.maker + ', edition ' + p.serial },
      { label: 'Listed', detail: practiceMoney(p.price) + ' play money' },
    ],
  }))
}

function getSession(wallet: PracticeWallet): MarketSession {
  let session = marketSessions.get(wallet)
  if (!session) {
    session = {
      walletConnected: true,
      walletHandle: 'gd-demo:collector:01',
      earned: 0,
      profile: { name: '', bio: '', avatarId: 'emerald', saved: false },
      items: makeInitialItems(),
      owned: new Set<string>(),
      listings: new Map<string, number>(),
      offers: [{ id: 'offer-seed-1', itemId: 'street-pass', itemName: 'Sample street pass', from: 'gd-demo:collector:09', amount: 4, direction: 'incoming', status: 'open' }],
      favorites: new Set<string>(),
    }
    marketSessions.set(wallet, session)
  }
  return session
}

const btn = (text: string, fn: () => void, cls = '') => {
  const b = node('button', text, cls)
  b.type = 'button'
  b.onclick = fn
  return b
}
const field = (labelText: string, control: HTMLElement) => {
  const l = node('label', labelText)
  l.append(control)
  return l
}
const ethOf = (dollars: number) => (dollars / 100).toFixed(3) + ' ETH'
const shortHandle = (h: string) => h.length > 18 ? h.slice(0, 12) + '...' + h.slice(-3) : h

export function mountNftMarketplacePractice(
  host: HTMLElement,
  wallet: PracticeWallet,
  announce: (status: string, cue?: string) => void,
  onPracticeDone: () => void,
  studio?: { start: 'market' | 'create'; openWorkshop: (button: HTMLButtonElement) => void },
) {
  const session = getSession(wallet)
  let view: 'market' | 'create' | 'profile' | 'detail' = studio?.start ?? 'market'
  let selectedItemId: string | null = null
  let searchQuery = ''
  let activeCollection = 'All'
  let gridFilter: 'all' | 'listed' | 'offers' = 'all'
  let sort: 'none' | 'low' | 'high' = 'none'
  let profileTab: 'collected' | 'created' | 'offers' = 'collected'
  let offerDraft = ''

  let cName = ''
  let cSymbol = ''
  let cArt: ArtStyle = 'sunset'
  let cRoyalty = '5'
  let cSupply = '10'
  let cPrice = '6'

  const wrap = node('section', '', 'nmp')
  host.append(wrap)

  const displayBalance = () => wallet.balance() + session.earned
  const ownerLabel = () => session.profile.name.trim() || 'You (' + session.walletHandle + ')'
  const avatarFor = (id: string) => AVATARS.find(a => a.id === id) ?? AVATARS[2]!
  const askOf = (item: MarketItem) => session.listings.get(item.id) ?? item.price
  const bestOffer = (item: MarketItem) => {
    const open = session.offers.filter(o => o.itemId === item.id && o.status === 'open')
    return open.length ? Math.max(...open.map(o => o.amount)) : null
  }
  const lastSale = (item: MarketItem) => {
    const ev = item.history.find(h => /Purchased|Sold|Offer accepted/.test(h.label))
    return ev ? ev.detail.split(', ').pop() ?? null : null
  }

  function renderWalletGate() {
    const gate = node('section', '', 'nmp-gate')
    const art = node('div', '', 'nmp-gate-art'); paint(art, 'emerald', 'gate')
    gate.append(art,
      node('h3', 'Connect a practice wallet'),
      node('p', 'Connect or create a practice wallet to browse, buy, list, make offers, or launch a mock NFT collection. No real wallet or signing is used.', 'pws-help'),
    )
    const row = node('div', '', 'nmp-actions')
    row.append(
      btn('Connect practice wallet', () => {
        session.walletConnected = true
        render()
        announce('Practice wallet connected (' + session.walletHandle + '). Play money only.', 'Your practice wallet is ready. Complete your profile or inspect a listing.')
      }, 'nmp-primary'),
      btn('Create new practice wallet', () => {
        session.walletConnected = true
        session.walletHandle = 'gd-demo:collector:02'
        render()
        announce('Created fresh practice wallet ' + session.walletHandle + '. No seed phrase or real keys.', 'Practice wallet created. You can now set up your profile or explore the market.')
      }),
    )
    gate.append(row)
    wrap.append(gate)
  }

  function renderTopBar() {
    const bar = node('div', '', 'nmp-bar')
    const search = node('label', '', 'nmp-search')
    search.append(icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'))
    const input = node('input')
    input.type = 'search'
    input.placeholder = 'Search items...'
    input.setAttribute('aria-label', 'Search marketplace')
    input.value = searchQuery
    input.oninput = () => { searchQuery = input.value; if (view !== 'market') { view = 'market'; render() } else paintGrid?.() }
    search.append(input)
    const right = node('div', '', 'nmp-bar-right')
    const nav = node('nav', '', 'nmp-nav')
    nav.setAttribute('aria-label', 'NFT Marketplace sections')
    const tabDefs: [typeof view, string][] = [['market', 'Explore'], ['create', 'Studio / Create'], ['profile', 'Profile']]
    for (const [key, title] of tabDefs) {
      const active = view === key || (view === 'detail' && key === 'market')
      const b = btn(title, () => { view = key; render(true) })
      b.setAttribute('aria-pressed', String(active))
      nav.append(b)
    }
    const pill = btn('', () => { view = 'profile'; render(true) }, 'nmp-wallet-pill')
    pill.setAttribute('aria-label', 'Practice wallet ' + session.walletHandle + ', balance ' + practiceMoney(displayBalance()))
    const av = node('span', '', 'nmp-wallet-av'); av.style.background = avatarFor(session.profile.avatarId).color
    const wt = node('span', '', 'nmp-wallet-text')
    wt.append(node('strong', ethOf(displayBalance())), node('small', practiceMoney(displayBalance())))
    pill.append(av, wt)
    right.append(nav, pill)
    bar.append(search, right)
    wrap.append(bar)

    const meta = node('div', '', 'nmp-meta')
    meta.append(node('span', 'Wallet ' + shortHandle(session.walletHandle), 'nmp-pill'),
      node('span', session.profile.saved ? 'Profile ' + (session.profile.name || 'saved') : 'Profile not set', session.profile.saved ? 'nmp-pill' : 'nmp-pill warn'))
    const acts = node('div', '', 'nmp-meta-acts')
    if (!session.profile.saved && view !== 'profile') acts.append(btn('Complete profile', () => { view = 'profile'; render() }, 'nmp-link'))
    acts.append(btn('Disconnect wallet', () => {
      session.walletConnected = false
      render()
      announce('Practice wallet disconnected. Reconnect any time to continue.', 'Practice wallet disconnected. Connect again when ready.')
    }, 'nmp-link'))
    meta.append(acts)
    wrap.append(meta)
  }

  let paintGrid: (() => void) | null = null

  function itemCard(piece: MarketItem) {
    const isOwned = session.owned.has(piece.id)
    const listedAsk = session.listings.get(piece.id)
    const card = btn('', () => {
      selectedItemId = piece.id
      offerDraft = String(Math.max(1, Math.round(piece.price * 0.8)))
      view = 'detail'
      render(true)
    }, 'nmp-card')
    const actionLabel = isOwned ? 'Owned · view' : 'Inspect · ' + practiceMoney(piece.price)
    card.setAttribute('aria-label', actionLabel)
    const thumb = node('span', '', 'nmp-thumb')
    paint(thumb, piece.art, piece.id + piece.name)
    thumb.append(node('span', piece.serial, 'nmp-thumb-badge'))
    if (isOwned) thumb.append(node('span', listedAsk ? 'Listed ' + practiceMoney(listedAsk) : 'Owned', 'nmp-thumb-owner'))
    const body = node('span', '', 'nmp-card-body')
    const col = node('span', '', 'nmp-card-col'); col.append(node('span', piece.group), verified())
    const num = piece.serial.split(' / ')[0]
    body.append(col, node('strong', piece.name + ' #' + num))
    const priceRow = node('span', '', 'nmp-card-price')
    const pr = node('span', '', 'nmp-price-main'); pr.append(node('small', 'Price'), node('b', practiceMoney(askOf(piece))), node('span', ethOf(askOf(piece)), 'nmp-eth'))
    const offer = bestOffer(piece)
    const ls = lastSale(piece)
    pr.append(node('small', offer !== null ? 'Best offer ' + practiceMoney(offer) : ls ? 'Last sale ' + ls : piece.royaltyPercent + '% royalty', 'nmp-price-sub'))
    priceRow.append(pr)
    body.append(priceRow)
    const buy = node('span', isOwned ? actionLabel : 'Buy now', 'nmp-card-buy')
    if (isOwned) buy.classList.add('is-owned')
    card.append(thumb, body, buy)
    if (!isOwned) {
      const sr = node('span', actionLabel, 'nmp-sr'); card.append(sr)
    }
    return card
  }

  function renderMarket() {
    // Collection hero banner with stats strip
    const groups = [...new Set(session.items.map(i => i.group))]
    const heroGroup = activeCollection !== 'All' ? activeCollection : null
    const heroItems = heroGroup ? session.items.filter(i => i.group === heroGroup) : session.items
    const hero = node('section', '', 'nmp-hero')
    const banner = node('div', '', 'nmp-banner'); paint(banner, heroItems[0]?.art ?? 'indigo', 'banner' + (heroGroup ?? 'all'))
    const avatar = node('div', '', 'nmp-hero-avatar'); paint(avatar, heroItems[0]?.art ?? 'indigo', 'avatar' + (heroGroup ?? 'all'))
    const info = node('div', '', 'nmp-hero-info')
    const title = node('h3', heroGroup ?? 'District print market', 'nmp-hero-title'); title.append(verified())
    info.append(title, node('p', 'By ' + (heroGroup ? heroItems[0]?.maker ?? 'District studios' : 'District studios'), 'nmp-hero-by'))
    const floor = Math.min(...heroItems.map(askOf))
    const owners = new Set(heroItems.map(i => session.owned.has(i.id) ? 'you' : i.owner)).size
    const listed = heroItems.filter(i => !session.owned.has(i.id) || session.listings.has(i.id)).length
    const supply = heroGroup ? heroItems[0]?.supply ?? heroItems.length : heroItems.reduce((s, i) => s + i.supply, 0)
    const volume = heroItems.reduce((s, i) => s + i.price * 3, 0)
    const stats = node('dl', '', 'nmp-stats')
    for (const [k, v] of [['Floor price', practiceMoney(floor)], ['Total volume', practiceMoney(volume)], ['Items', String(supply)], ['Listed', Math.round(listed / Math.max(1, heroItems.length) * 100) + '%'], ['Owners', String(owners)]]) {
      const d = node('div'); d.append(node('dd', v!), node('dt', k!)); stats.append(d)
    }
    hero.append(banner, avatar, info, stats)
    wrap.append(hero)

    const filters = node('div', '', 'nmp-filters')
    const chips = node('div', '', 'nmp-chips')
    chips.setAttribute('role', 'group')
    chips.setAttribute('aria-label', 'Filter by collection')
    for (const col of ['All', ...groups]) {
      const chip = btn(col, () => { activeCollection = col; render() })
      chip.setAttribute('aria-pressed', String(activeCollection === col))
      chips.append(chip)
    }
    for (const [key, text] of [['listed', 'Listed'], ['offers', 'Has offers']] as const) {
      const chip = btn(text, () => { gridFilter = gridFilter === key ? 'all' : key; render() })
      chip.setAttribute('aria-pressed', String(gridFilter === key))
      chips.append(chip)
    }
    for (const [key, text] of [['low', 'Low to High'], ['high', 'High to Low']] as const) {
      const chip = btn(text, () => { sort = sort === key ? 'none' : key; render() })
      chip.setAttribute('aria-pressed', String(sort === key))
      chips.append(chip)
    }
    filters.append(chips)
    wrap.append(filters)

    const grid = node('div', '', 'nmp-grid')
    wrap.append(grid)

    paintGrid = () => {
      grid.replaceChildren()
      const q = searchQuery.trim().toLowerCase()
      let visible = session.items.filter(item => {
        if (activeCollection !== 'All' && item.group !== activeCollection) return false
        if (gridFilter === 'listed' && session.owned.has(item.id) && !session.listings.has(item.id)) return false
        if (gridFilter === 'offers' && bestOffer(item) === null) return false
        if (!q) return true
        return item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q) || item.maker.toLowerCase().includes(q)
      })
      if (sort !== 'none') visible = [...visible].sort((a, b) => sort === 'low' ? askOf(a) - askOf(b) : askOf(b) - askOf(a))
      if (!visible.length) { grid.append(node('p', 'No practice items match that search. Try clearing the filter.', 'pws-help')); return }
      for (const piece of visible) grid.append(itemCard(piece))
    }
    paintGrid()

    const bottomActions = node('div', '', 'nmp-actions')
    bottomActions.append(
      btn('My inventory & listings', () => { view = 'profile'; render() }),
      btn('Create NFT collection', () => { view = 'create'; render() }),
    )
    wrap.append(bottomActions)
  }

  function priceChart(item: MarketItem) {
    const r = rng(hashSeed(item.id))
    const pts = Array.from({ length: 7 }, (_, i) => item.price * (0.7 + r() * 0.5) + (i === 6 ? item.price * 0.1 : 0))
    pts[6] = askOf(item)
    const max = Math.max(...pts) * 1.15, min = Math.min(...pts) * 0.8
    const w = 320, h = 90
    const xy = pts.map((v, i) => [10 + i * (w - 20) / (pts.length - 1), h - 10 - (v - min) / (max - min) * (h - 20)] as const)
    const line = xy.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ')
    const box = node('div', '', 'nmp-chart')
    const s = document.createElementNS(SVGNS, 'svg')
    s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Practice price history chart')
    const t = '<defs><linearGradient id="pc' + hashSeed(item.id).toString(36) + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2081e2" stop-opacity=".35"/><stop offset="1" stop-color="#2081e2" stop-opacity="0"/></linearGradient></defs>'
      + xy.map(([x, y]) => '<rect x="' + (x - 7).toFixed(1) + '" y="' + y.toFixed(1) + '" width="14" height="' + (h - y).toFixed(1) + '" rx="2" fill="#2081e2" opacity=".14"/>').join('')
      + '<path d="' + line + ' L' + xy[xy.length - 1]![0].toFixed(1) + ' ' + h + ' L' + xy[0]![0].toFixed(1) + ' ' + h + ' Z" fill="url(#pc' + hashSeed(item.id).toString(36) + ')"/>'
      + '<path d="' + line + '" fill="none" stroke="#2081e2" stroke-width="2.5" stroke-linejoin="round"/>'
      + xy.map(([x, y]) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3" fill="#2081e2"/>').join('')
    const parsed = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + t + '</svg>', 'image/svg+xml').documentElement
    for (const c of [...parsed.childNodes]) s.append(document.importNode(c, true))
    box.append(s)
    return box
  }

  function renderDetail() {
    const piece = session.items.find(i => i.id === selectedItemId) ?? session.items[0]
    if (!piece) { view = 'market'; render(); return }
    const isOwned = session.owned.has(piece.id)
    const listedAsk = session.listings.get(piece.id)
    const back = btn('', () => { view = 'market'; render(true) }, 'nmp-link nmp-back')
    back.append(icon('<path d="M15 18 9 12l6-6"/>'), node('span', 'Back to market'))
    wrap.append(back)

    const layout = node('div', '', 'nmp-detail')
    const left = node('div', '', 'nmp-detail-art')
    const artCard = node('div', '', 'nmp-art-card')
    const artHead = node('div', '', 'nmp-art-head')
    artHead.append(node('span', 'Practice chain', 'nmp-chain'))
    const fav = btn('', () => { session.favorites.has(piece.id) ? session.favorites.delete(piece.id) : session.favorites.add(piece.id); render() }, 'nmp-heart')
    const faved = session.favorites.has(piece.id)
    fav.setAttribute('aria-label', faved ? 'Remove from favorites' : 'Add to favorites'); fav.setAttribute('aria-pressed', String(faved))
    const heart = icon('<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/>')
    if (faved) heart.setAttribute('fill', '#ef4444'), heart.setAttribute('stroke', '#ef4444')
    fav.append(heart)
    artHead.append(fav)
    const thumb = node('div', '', 'nmp-thumb tall')
    paint(thumb, piece.art, piece.id + piece.name)
    thumb.append(node('span', piece.serial, 'nmp-thumb-badge'))
    if (isOwned) thumb.append(node('span', listedAsk ? 'Listed ' + practiceMoney(listedAsk) : 'Owned', 'nmp-thumb-owner'))
    artCard.append(artHead, thumb)
    left.append(artCard)

    const right = node('div', '', 'nmp-detail-main')
    const col = node('p', '', 'nmp-detail-col'); col.append(node('span', piece.group), verified())
    const num = piece.serial.split(' / ')[0]
    right.append(col, node('h3', piece.name + ' #' + num, 'nmp-detail-title'))
    const owner = node('p', '', 'nmp-owner'); owner.append(node('span', 'Owned by'), node('b', isOwned ? ownerLabel() : piece.owner))
    right.append(owner)

    const priceCard = node('section', '', 'nmp-price-card')
    priceCard.append(node('small', isOwned && listedAsk ? 'Listed for' : 'Current price'))
    const big = node('div', '', 'nmp-price-big'); big.append(node('strong', practiceMoney(listedAsk ?? piece.price)), node('span', ethOf(listedAsk ?? piece.price)))
    priceCard.append(big)
    const actRow = node('div', '', 'nmp-actions')
    if (!isOwned) {
      actRow.append(
        btn('Confirm practice purchase', () => {
          const outcome = wallet.spend(piece.price, 'market:' + piece.id)
          if (outcome !== 'ok') {
            announce(outcome === 'duplicate' ? 'Already bought in this practice session.' : 'Not enough practice funds. Use the sample budget or make a lower offer.')
            return
          }
          session.owned.add(piece.id)
          piece.owner = ownerLabel()
          piece.history.unshift({ label: 'Purchased', detail: ownerLabel() + ', ' + practiceMoney(piece.price) })
          view = 'profile'
          render()
          announce(piece.name + ' added to inventory.', 'Item added to your practice bag. You can list it for sale or check offers.')
          onPracticeDone()
        }, 'nmp-primary'),
        btn('Make offer', () => { offerBox.scrollIntoView({ block: 'center', behavior: 'smooth' }); offerBox.querySelector('input')?.focus() }),
      )
      priceCard.append(actRow, btn('Use sample $20 budget', () => { wallet.useSampleBudget(); render(); announce('Sample $20.00 play budget loaded.') }, 'nmp-link'))
    } else {
      if (listedAsk) {
        actRow.append(btn('Cancel listing', () => { session.listings.delete(piece.id); render(); announce('Listing cancelled. The item is still yours.') }))
      } else {
        actRow.append(btn('List for sale', () => { view = 'profile'; render() }, 'nmp-primary'))
      }
      actRow.append(btn('View my inventory', () => { view = 'profile'; render() }))
      priceCard.append(actRow)
    }
    priceCard.append(node('p', 'Practice budget ' + practiceMoney(displayBalance()) + '. Play money only.', 'pws-help'))
    right.append(priceCard)

    const dl = node('dl', '', 'nmp-meta-list')
    const rows: [string, string][] = [
      ['Collection', piece.group + ' (' + piece.symbol + ')'],
      ['Creator', piece.maker],
      ['Royalty', piece.royaltyPercent + '% on resales'],
      ['Rights', piece.licence],
    ]
    for (const [k, v] of rows) dl.append(node('dt', k), node('dd', v))

    layout.append(left, right)
    wrap.append(layout)

    const below = node('div', '', 'nmp-detail-below')
    // Traits
    const traitSec = node('section', '', 'nmp-panel')
    traitSec.append(node('h4', 'Properties'))
    const traitsWrap = node('div', '', 'nmp-traits')
    const groupSize = Math.max(1, session.items.filter(i => i.group === piece.group).length)
    piece.traits.forEach(([k, v], idx) => {
      const t = node('div', '', 'nmp-trait')
      const pct = k === 'Edition' ? Math.round(100 / Math.max(1, piece.supply)) : k === 'Network' ? 100 : Math.round(100 / (groupSize + idx))
      t.append(node('small', k), node('b', v), node('span', pct + '% have this trait'))
      traitsWrap.append(t)
    })
    traitSec.append(traitsWrap, dl)

    const histSec = node('section', '', 'nmp-panel')
    histSec.append(node('h4', 'Price history'), priceChart(piece))
    const histList = node('ul', '', 'nmp-history')
    for (const ev of piece.history) { const li = node('li'); li.append(node('strong', ev.label), node('small', ev.detail)); histList.append(li) }
    histSec.append(node('h4', 'Item activity'), histList)

    const offerSec = node('section', '', 'nmp-panel nmp-offers-panel')
    offerSec.append(node('h4', 'Offers'))
    const open = session.offers.filter(o => o.itemId === piece.id && o.status === 'open')
    const table = node('table', '', 'nmp-offers')
    const thead = node('thead'); const hr = node('tr')
    for (const h of ['Price', 'USD', 'Floor diff', 'From', '']) hr.append(node('th', h))
    thead.append(hr); table.append(thead)
    const tbody = node('tbody')
    const floor = askOf(piece)
    for (const o of open) {
      const tr = node('tr')
      const diff = Math.round((o.amount - floor) / floor * 100)
      tr.append(node('td', ethOf(o.amount)), node('td', practiceMoney(o.amount)), node('td', (diff > 0 ? '+' : '') + diff + '%'), node('td', shortHandle(o.from)))
      const td = node('td')
      if (o.direction === 'incoming' && (isOwned || piece.id === 'street-pass')) {
        td.append(btn('Accept offer', () => {
          o.status = 'accepted'; session.earned += o.amount; session.listings.delete(o.itemId); session.owned.delete(o.itemId)
          piece.owner = o.from; piece.history.unshift({ label: 'Sold via offer', detail: o.from + ', ' + practiceMoney(o.amount) })
          render(); announce('Accepted ' + practiceMoney(o.amount) + ' offer for ' + o.itemName + '. Play balance updated.')
        }, 'nmp-primary nmp-small'))
      } else td.append(node('span', o.direction === 'outgoing' ? 'Your offer' : 'Open', 'nmp-pill'))
      tr.append(td); tbody.append(tr)
    }
    if (!open.length) { const tr = node('tr'); const td = node('td', 'No open offers yet.'); td.colSpan = 5; tr.append(td); tbody.append(tr) }
    table.append(tbody)
    const scroll = node('div', '', 'nmp-table-scroll'); scroll.append(table)
    offerSec.append(scroll)

    const offerBox = node('section', '', 'nmp-offer-card')
    if (!isOwned) {
      offerBox.append(node('strong', 'Make a practice offer'), node('p', 'Offers let you propose a lower play-money price. No funds leave until a seller accepts.', 'pws-help'))
      const offerInput = node('input')
      offerInput.type = 'number'; offerInput.min = '1'; offerInput.max = '100'; offerInput.step = '1'
      offerInput.value = offerDraft || String(Math.max(1, piece.price - 1))
      offerInput.oninput = () => { offerDraft = offerInput.value }
      const existingOffer = session.offers.find(o => o.itemId === piece.id && o.direction === 'outgoing' && o.status === 'open')
      if (existingOffer) {
        offerBox.append(node('p', 'Open offer: ' + practiceMoney(existingOffer.amount) + ' play money (pending seller review).'))
        const offerActs = node('div', '', 'nmp-actions')
        if (existingOffer.amount >= Math.ceil(piece.price * 0.7)) {
          offerActs.append(btn('Simulate seller accepting', () => {
            const outcome = wallet.spend(existingOffer.amount, 'offer:' + existingOffer.id)
            if (outcome !== 'ok') { announce('Not enough practice funds to settle that offer. Load the sample $20 budget first.'); return }
            existingOffer.status = 'accepted'
            session.owned.add(piece.id)
            piece.owner = ownerLabel()
            piece.history.unshift({ label: 'Offer accepted', detail: ownerLabel() + ', ' + practiceMoney(existingOffer.amount) })
            view = 'profile'
            render()
            announce('Seller accepted your ' + practiceMoney(existingOffer.amount) + ' offer for ' + piece.name + '!', 'Offer settled in play money. The item is now in your inventory.')
            onPracticeDone()
          }, 'nmp-primary'))
        }
        offerActs.append(btn('Cancel offer', () => { existingOffer.status = 'cancelled'; render(); announce('Practice offer cancelled. No play money moved.') }))
        offerBox.append(offerActs)
      } else {
        offerBox.append(field('Offer amount (demo credits)', offerInput), btn('Make practice offer', () => {
          const n = Number(offerInput.value)
          if (!Number.isSafeInteger(n) || n < 1 || n > 100) { announce('Enter a whole offer from 1 to 100 demo credits.'); return }
          session.offers.unshift({ id: 'offer-' + Date.now(), itemId: piece.id, itemName: piece.name, from: ownerLabel(), amount: n, direction: 'outgoing', status: 'open' })
          piece.history.unshift({ label: 'Offer made', detail: ownerLabel() + ', ' + practiceMoney(n) })
          render()
          announce('Offer of ' + practiceMoney(n) + ' submitted for ' + piece.name + '. No funds moved yet.',
            n >= Math.ceil(piece.price * 0.7) ? 'That offer is close to the ask. Try "Simulate seller accepting" or cancel it.' : 'Low offers often sit unanswered. You can cancel and try a closer amount.')
        }))
      }
      offerSec.append(offerBox)
    }
    below.append(traitSec, histSec, offerSec)
    wrap.append(below)
    below.replaceChildren(traitSec, histSec, offerSec)
  }

  function renderCreate() {
    const sec = node('section', '', 'nmp-studio')
    const formCol = node('div', '', 'nmp-studio-form')
    formCol.append(node('h3', 'Create NFT collection'),
      node('p', 'Set up a practice NFT collection with artwork, creator royalties, and edition supply. Token Launchpad stays separate. Everything stays local with play money.', 'pws-help'))
    if (studio) {
      const workshop = btn('Creator Workshop', () => studio.openWorkshop(workshop))
      workshop.setAttribute('aria-haspopup', 'dialog')
      const guided = node('aside', '', 'nmp-guided')
      guided.append(node('p', 'New to selling NFTs? Practise pricing, rights and fees before you make a collection.', 'pws-help'), workshop)
      formCol.append(guided)
    }
    const form = node('div', '', 'nmp-form')
    const nameIn = node('input')
    nameIn.placeholder = 'For example, Courtyard Prints'
    nameIn.value = cName
    nameIn.oninput = () => { cName = nameIn.value; previewLabel() }
    const symIn = node('input')
    symIn.placeholder = 'For example, CP'
    symIn.maxLength = 6
    symIn.value = cSymbol
    symIn.oninput = () => { cSymbol = symIn.value.toUpperCase() }

    const artPick = node('div', '', 'nmp-art-pick')
    artPick.setAttribute('role', 'radiogroup'); artPick.setAttribute('aria-label', 'Collection artwork style')
    const previewThumb = node('div', '', 'nmp-thumb nmp-studio-preview')
    const previewTitle = node('strong', '')
    const previewBadge = node('span', '', 'nmp-thumb-badge')
    const previewLabel = () => { previewTitle.textContent = (cName.trim() || 'Untitled collection') + ' #1'; previewBadge.textContent = '1 / ' + (cSupply || '10') }
    for (const style of ART_STYLES) {
      const b = btn('', () => { cArt = style.id; paint(previewThumb, cArt, 'preview' + cArt); previewThumb.append(previewBadge); for (const x of artPick.children) x.setAttribute('aria-checked', String((x as HTMLElement).dataset.style === cArt)) }, 'nmp-art-option')
      b.dataset.style = style.id
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(cArt === style.id)); b.setAttribute('aria-label', style.label)
      const sw = node('span', '', 'nmp-art-swatch'); paint(sw, style.id, 'preview' + style.id)
      b.append(sw, node('span', style.label))
      artPick.append(b)
    }
    paint(previewThumb, cArt, 'preview' + cArt)
    previewThumb.append(previewBadge)

    const royaltyIn = node('input')
    royaltyIn.type = 'number'; royaltyIn.min = '0'; royaltyIn.max = '10'; royaltyIn.step = '1'; royaltyIn.value = cRoyalty
    royaltyIn.oninput = () => { cRoyalty = royaltyIn.value }
    const supplyIn = node('input')
    supplyIn.type = 'number'; supplyIn.min = '1'; supplyIn.max = '50'; supplyIn.step = '1'; supplyIn.value = cSupply
    supplyIn.oninput = () => { cSupply = supplyIn.value; previewLabel() }
    const priceIn = node('input')
    priceIn.type = 'number'; priceIn.min = '1'; priceIn.max = '100'; priceIn.step = '1'; priceIn.value = cPrice
    priceIn.oninput = () => { cPrice = priceIn.value }

    const row1 = node('div', '', 'nmp-form-row'); row1.append(field('Collection name', nameIn), field('Symbol', symIn))
    const row2 = node('div', '', 'nmp-form-row'); row2.append(field('Royalty % (0 to 10)', royaltyIn), field('Supply (1 to 50)', supplyIn), field('Starting price ($)', priceIn))
    form.append(row1, node('small', 'Artwork style', 'nmp-label'), artPick, row2,
      node('p', 'Creator royalties suggest a small percentage on future resales. No real minting fee or blockchain transaction happens here.', 'pws-help'))

    const submit = btn('Create practice collection', () => {
      const cleanName = cName.trim()
      const cleanSym = (cSymbol.trim() || cleanName.slice(0, 3) || 'NFT').toUpperCase()
      const royalty = Number(cRoyalty), supply = Number(cSupply), price = Number(cPrice)
      if (cleanName.length < 2) { announce('Enter a collection name (at least 2 characters).'); return }
      if (!Number.isSafeInteger(royalty) || royalty < 0 || royalty > 10) { announce('Choose a creator royalty from 0% to 10%.'); return }
      if (!Number.isSafeInteger(supply) || supply < 1 || supply > 50) { announce('Choose an edition supply from 1 to 50.'); return }
      if (!Number.isSafeInteger(price) || price < 1 || price > 100) { announce('Choose a starting price from 1 to 100 demo credits.'); return }
      const id = 'custom-' + Date.now()
      const maker = ownerLabel()
      const item: MarketItem = {
        id, name: cleanName + ' #1', group: cleanName, symbol: cleanSym, maker, owner: maker, price, royaltyPercent: royalty, supply,
        serial: '1 / ' + supply, art: cArt, licence: 'Practice collection. Creator keeps rights.',
        traits: [['Edition', '1 / ' + supply], ['Style', ART_STYLES.find(a => a.id === cArt)?.label ?? 'Custom'], ['Royalty', royalty + '% creator'], ['Network', 'Practice only']],
        history: [{ label: 'Collection created', detail: maker + ', supply ' + supply }, { label: 'Edition #1 minted', detail: 'Practice only, ' + practiceMoney(price) + ' floor' }],
      }
      session.items.unshift(item)
      session.owned.add(id)
      session.offers.unshift({ id: 'offer-auto-' + Date.now(), itemId: id, itemName: item.name, from: 'gd-demo:collector:14', amount: Math.max(1, price - 1), direction: 'incoming', status: 'open' })
      activeCollection = cleanName
      cName = ''; cSymbol = ''
      view = 'market'
      render()
      announce('Created "' + cleanName + '" (supply ' + supply + ', ' + royalty + '% royalty). Edition #1 is in your bag.', 'Your practice collection is now live in the Market grid. Open it or check incoming offers in Profile.')
      onPracticeDone()
    }, 'nmp-primary')
    formCol.append(form, submit)

    const previewCol = node('aside', '', 'nmp-studio-preview-col')
    const card = node('div', '', 'nmp-card nmp-preview-card')
    const body = node('span', '', 'nmp-card-body')
    body.append(node('span', 'Preview', 'nmp-card-col'), previewTitle)
    card.append(previewThumb, body)
    previewLabel()
    previewCol.append(card)
    sec.append(formCol, previewCol)
    wrap.append(sec)
  }

  function renderProfile() {
    const av = avatarFor(session.profile.avatarId)
    const head = node('section', '', 'nmp-profile-hero')
    const banner = node('div', '', 'nmp-banner nmp-profile-banner'); paint(banner, 'courtyard', 'profile' + session.profile.avatarId)
    const badge = node('div', (session.profile.name.trim()[0] || 'Y').toUpperCase(), 'nmp-profile-badge')
    badge.style.background = av.color
    const info = node('div', '', 'nmp-profile-info')
    info.append(node('h3', session.profile.name.trim() || 'Unnamed collector'),
      node('p', session.profile.bio.trim() || 'Add a display name, short bio, and avatar so collectors recognize your work.'),
      node('small', 'Practice handle ' + session.walletHandle))
    head.append(banner, badge, info)
    wrap.append(head)

    const tabs = node('div', '', 'nmp-ptabs')
    tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Profile sections')
    for (const [k, t] of [['collected', 'Collected'], ['created', 'Created'], ['offers', 'Offers']] as const) {
      const b = btn(t, () => { profileTab = k; render() }); b.setAttribute('aria-pressed', String(profileTab === k)); tabs.append(b)
    }
    wrap.append(tabs)

    const inv = node('section', '', 'nmp-section')
    if (profileTab === 'offers') {
      inv.append(node('h3', 'Offers'))
      const openIncoming = session.offers.filter(o => o.status === 'open')
      if (!openIncoming.length) inv.append(node('p', 'No open offers.', 'pws-help'))
      for (const offer of openIncoming) {
        const box = node('div', '', 'nmp-offer-card')
        box.append(node('span', (offer.direction === 'incoming' ? offer.from + ' offered ' : 'You offered ') + practiceMoney(offer.amount) + ' for ' + offer.itemName))
        if (offer.direction === 'incoming') {
          const acts = node('div', '', 'nmp-actions')
          acts.append(
            btn('Accept offer', () => {
              offer.status = 'accepted'; session.earned += offer.amount; session.listings.delete(offer.itemId); session.owned.delete(offer.itemId)
              const matched = session.items.find(i => i.id === offer.itemId)
              if (matched) { matched.owner = offer.from; matched.history.unshift({ label: 'Sold via offer', detail: offer.from + ', ' + practiceMoney(offer.amount) }) }
              render(); announce('Accepted ' + practiceMoney(offer.amount) + ' offer for ' + offer.itemName + '. Play balance updated.')
            }, 'nmp-primary'),
            btn('Decline offer', () => { offer.status = 'declined'; render(); announce('Declined offer for ' + offer.itemName + '. You still own the item.') }),
          )
          box.append(acts)
        }
        inv.append(box)
      }
    } else {
      inv.append(node('h3', profileTab === 'created' ? 'Created' : 'My inventory & listings'),
        node('p', 'Listing is not a sale: asking prices do not add funds to your budget until a buyer accepts. Listings stay inside this Playground session.', 'pws-help'))
      const ownedEntries: [string, string][] = [
        ...(profileTab === 'collected' ? [['street-pass', 'Sample street pass'] as [string, string]] : []),
        ...session.items.filter(p => session.owned.has(p.id) && (profileTab === 'collected' || p.id.startsWith('custom-'))).map(p => [p.id, p.name] as [string, string]),
      ]
      if (!ownedEntries.length) inv.append(node('p', 'Nothing here yet.', 'pws-help'))
      for (const [id, name] of ownedEntries) {
        const value = session.listings.get(id)
        const askIn = node('input')
        askIn.type = 'number'; askIn.min = '1'; askIn.max = '100'; askIn.step = '1'
        askIn.value = String(value ?? 6)
        const itemBox = node('div', '', 'nmp-offer-card nmp-inv-row')
        const matched = session.items.find(i => i.id === id)
        const th = node('div', '', 'nmp-inv-thumb'); paint(th, matched?.art ?? 'tram', id + name)
        const body = node('div', '', 'nmp-inv-body')
        body.append(node('strong', name + (value ? ', listed at ' + practiceMoney(value) : '')), field('Ask for ' + name + ' (demo credits)', askIn))
        const acts = node('div', '', 'nmp-actions')
        acts.append(btn(value ? 'Update asking price' : 'List for sale', () => {
          const n = Number(askIn.value)
          if (!Number.isSafeInteger(n) || n < 1 || n > 100) { announce('Choose a price from 1 to 100 demo credits.'); return }
          session.listings.set(id, n)
          if (matched) matched.history.unshift({ label: 'Listed', detail: ownerLabel() + ', ' + practiceMoney(n) })
          render()
          announce(name + ' listed for ' + practiceMoney(n) + '. No buyer yet.')
        }))
        if (value) acts.append(btn('Cancel ' + name + ' listing', () => { session.listings.delete(id); render(); announce('Listing cancelled. The item is still yours.') }))
        body.append(acts)
        itemBox.append(th, body)
        inv.append(itemBox)
      }
    }
    wrap.append(inv)

    const prof = node('section', '', 'nmp-section')
    prof.append(node('h3', session.profile.saved ? 'Edit profile' : 'Set up your profile'))
    const nameIn = node('input')
    nameIn.placeholder = 'Display name (for example, Zahra Studio)'
    nameIn.value = session.profile.name
    nameIn.oninput = () => { session.profile.name = nameIn.value }
    const bioIn = node('input')
    bioIn.placeholder = 'Short bio (for example, Digital textile and street print collector)'
    bioIn.value = session.profile.bio
    bioIn.oninput = () => { session.profile.bio = bioIn.value }
    const avGroup = node('div', '', 'nmp-avatars')
    avGroup.setAttribute('role', 'group'); avGroup.setAttribute('aria-label', 'Choose practice avatar')
    for (const preset of AVATARS) {
      const b = btn('', () => { session.profile.avatarId = preset.id; render() }, 'nmp-avatar-btn')
      b.setAttribute('aria-pressed', String(session.profile.avatarId === preset.id))
      const dot = node('span', '', 'nmp-avatar-dot'); dot.style.background = preset.color
      b.append(dot, document.createTextNode(preset.label))
      avGroup.append(b)
    }
    prof.append(field('Display name', nameIn), field('Bio', bioIn), node('small', 'Avatar style', 'nmp-label'), avGroup,
      btn('Save profile', () => {
        if (session.profile.name.trim().length < 2) { announce('Enter a display name of at least 2 characters.'); return }
        session.profile.saved = true
        render()
        announce('Marketplace profile saved for ' + session.profile.name.trim() + '. Stays local to this session.', 'Profile complete. Head to Studio / Create to launch a collection or Explore to browse.')
      }, 'nmp-primary'))
    wrap.append(prof)
  }

  function render(resetScroll = false) {
    wrap.replaceChildren()
    paintGrid = null
    if (resetScroll) host.scrollTop = 0
    if (!session.walletConnected) { renderWalletGate(); return }
    renderTopBar()
    if (view === 'market') renderMarket()
    else if (view === 'create') renderCreate()
    else if (view === 'profile') renderProfile()
    else renderDetail()
  }
  render()
}
