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

const marketSessions = new WeakMap<PracticeWallet, MarketSession>()

function makeInitialItems(): MarketItem[] {
  const seeded: MarketItem[] = sampleMarket.map((p, idx) => ({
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
      { label: 'Minted', detail: p.maker + ' · Edition ' + p.serial },
      { label: 'Listed', detail: practiceMoney(p.price) + ' play money' },
    ],
  }))
  return seeded
}

function getSession(wallet: PracticeWallet): MarketSession {
  let session = marketSessions.get(wallet)
  if (!session) {
    session = {
      walletConnected: true,
      walletHandle: 'gd-demo:collector:01',
      earned: 0,
      profile: {
        name: '',
        bio: '',
        avatarId: 'emerald',
        saved: false,
      },
      items: makeInitialItems(),
      owned: new Set<string>(),
      listings: new Map<string, number>(),
      offers: [
        {
          id: 'offer-seed-1',
          itemId: 'street-pass',
          itemName: 'Sample street pass',
          from: 'gd-demo:collector:09',
          amount: 4,
          direction: 'incoming',
          status: 'open',
        },
      ],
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

export function mountNftMarketplacePractice(
  host: HTMLElement,
  wallet: PracticeWallet,
  announce: (status: string, cue?: string) => void,
  onPracticeDone: () => void,
) {
  const session = getSession(wallet)
  let view: 'market' | 'create' | 'profile' | 'detail' = 'market'
  let selectedItemId: string | null = null
  let searchQuery = ''
  let activeCollection = 'All'
  let offerDraft = ''

  // Create collection form state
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

  function renderWalletGate() {
    const gate = node('section', '', 'nmp-gate')
    gate.append(
      node('h3', 'Practice wallet needed'),
      node('p', 'Create or connect a practice wallet to browse, buy, list, make offers, or launch a mock NFT collection. No real wallet or signing is used.', 'pws-help'),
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
    const meta = node('div', '', 'nmp-bar-meta')
    meta.append(
      node('span', 'Wallet: ' + session.walletHandle, 'nmp-pill'),
      node('span', 'Play balance: ' + practiceMoney(displayBalance()), 'nmp-pill'),
      node('span', session.profile.saved ? 'Profile: ' + (session.profile.name || 'Saved') : 'Profile: Not set', session.profile.saved ? 'nmp-pill' : 'nmp-pill warn'),
    )
    const actions = node('div', '', 'nmp-bar-actions')
    if (!session.profile.saved && view !== 'profile') {
      actions.append(btn('Complete profile', () => { view = 'profile'; render() }))
    }
    actions.append(
      btn('Disconnect wallet', () => {
        session.walletConnected = false
        render()
        announce('Practice wallet disconnected. Reconnect any time to continue.', 'Practice wallet disconnected. Connect again when ready.')
      }),
    )
    bar.append(meta, actions)
    wrap.append(bar)

    const tabs = node('div', '', 'nmp-tabs')
    tabs.setAttribute('role', 'group')
    tabs.setAttribute('aria-label', 'NFT Marketplace sections')
    const tabDefs: [typeof view, string][] = [
      ['market', 'Market'],
      ['create', 'Create'],
      ['profile', 'Profile & bag'],
    ]
    for (const [key, title] of tabDefs) {
      const active = view === key || (view === 'detail' && key === 'market')
      const b = btn(title, () => { view = key; render(true) })
      b.setAttribute('aria-pressed', String(active))
      tabs.append(b)
    }
    wrap.append(tabs)
  }

  function renderMarket() {
    wrap.append(
      node('strong', 'District print market'),
      node('p', 'Browse collections, inspect traits and provenance, buy, list, or make play-money offers. Token Launchpad and Creator Launchpad stay separate.', 'pws-help'),
    )

    const filters = node('div', '', 'nmp-filters')
    const search = node('input')
    search.type = 'search'
    search.placeholder = 'Search items or collections...'
    search.setAttribute('aria-label', 'Search marketplace')
    search.value = searchQuery
    search.oninput = () => {
      searchQuery = search.value
      paintGrid()
    }
    filters.append(search)

    const collections = ['All', ...new Set(session.items.map(i => i.group))]
    const chips = node('div', '', 'nmp-chips')
    chips.setAttribute('role', 'group')
    chips.setAttribute('aria-label', 'Filter by collection')
    for (const col of collections) {
      const chip = btn(col, () => {
        activeCollection = col
        render()
      })
      chip.setAttribute('aria-pressed', String(activeCollection === col))
      chips.append(chip)
    }
    filters.append(chips)
    wrap.append(filters)

    const grid = node('div', '', 'nmp-grid')
    wrap.append(grid)

    function paintGrid() {
      grid.replaceChildren()
      const q = searchQuery.trim().toLowerCase()
      const visible = session.items.filter(item => {
        if (activeCollection !== 'All' && item.group !== activeCollection) return false
        if (!q) return true
        return item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q) || item.maker.toLowerCase().includes(q)
      })
      if (!visible.length) {
        grid.append(node('p', 'No practice items match that search. Try clearing the filter.', 'pws-help'))
        return
      }
      for (const piece of visible) {
        const isOwned = session.owned.has(piece.id)
        const listedAsk = session.listings.get(piece.id)
        const card = node('article', '', 'nmp-card')
        const thumb = node('div', '', 'nmp-thumb nmp-art-' + piece.art)
        thumb.append(node('span', piece.serial, 'nmp-thumb-badge'))
        if (isOwned) thumb.append(node('span', listedAsk ? 'Listed · ' + practiceMoney(listedAsk) : 'Owned', 'nmp-thumb-owner'))
        const head = node('div', '', 'nmp-card-head')
        head.append(node('strong', piece.name))
        const sub = node('div', '', 'nmp-card-sub')
        sub.append(node('span', piece.group), node('span', piece.royaltyPercent + '% royalty'))
        head.append(sub)
        const actionLabel = isOwned ? 'Owned · view' : 'Inspect · ' + practiceMoney(piece.price)
        card.append(thumb, head, btn(actionLabel, () => {
          selectedItemId = piece.id
          offerDraft = String(Math.max(1, Math.round(piece.price * 0.8)))
          view = 'detail'
          render(true)
        }))
        grid.append(card)
      }
    }
    paintGrid()

    const bottomActions = node('div', '', 'nmp-actions')
    bottomActions.append(
      btn('My inventory & listings', () => { view = 'profile'; render() }),
      btn('Create NFT collection', () => { view = 'create'; render() }),
    )
    wrap.append(bottomActions)
  }

  function renderDetail() {
    const piece = session.items.find(i => i.id === selectedItemId) ?? session.items[0]
    if (!piece) { view = 'market'; render(); return }
    const isOwned = session.owned.has(piece.id)
    const listedAsk = session.listings.get(piece.id)

    wrap.append(btn('Back to market', () => { view = 'market'; render(true) }))

    const card = node('section', '', 'nmp-section')
    const thumb = node('div', '', 'nmp-thumb tall nmp-art-' + piece.art)
    thumb.append(node('span', piece.serial, 'nmp-thumb-badge'))
    if (isOwned) thumb.append(node('span', listedAsk ? 'Listed · ' + practiceMoney(listedAsk) : 'Owned', 'nmp-thumb-owner'))
    card.append(thumb, node('h3', piece.name))

    const dl = node('dl')
    const rows: [string, string][] = [
      ['Collection', piece.group + ' (' + piece.symbol + ')'],
      ['Creator', piece.maker],
      ['Owner', isOwned ? ownerLabel() : piece.owner],
      ['Royalty', piece.royaltyPercent + '% on resales'],
      ['Rights', piece.licence],
      ['Asking price', practiceMoney(listedAsk ?? piece.price) + ' demo'],
      ['Practice budget', practiceMoney(displayBalance())],
    ]
    for (const [k, v] of rows) dl.append(node('dt', k), node('dd', v))
    card.append(dl)

    const traitsWrap = node('div', '', 'nmp-traits')
    for (const [k, v] of piece.traits) {
      const t = node('div', '', 'nmp-trait')
      t.append(node('small', k), node('b', v))
      traitsWrap.append(t)
    }
    card.append(traitsWrap)

    const actRow = node('div', '', 'nmp-actions')
    if (!isOwned) {
      actRow.append(
        btn('Confirm practice purchase', () => {
          const outcome = wallet.spend(piece.price, 'market:' + piece.id)
          if (outcome !== 'ok') {
            announce(outcome === 'duplicate'
              ? 'Already bought in this practice session.'
              : 'Not enough practice funds. Use the sample budget or make a lower offer.')
            return
          }
          session.owned.add(piece.id)
          piece.owner = ownerLabel()
          piece.history.unshift({ label: 'Purchased', detail: ownerLabel() + ' · ' + practiceMoney(piece.price) })
          view = 'profile'
          render()
          announce(piece.name + ' added to inventory.', 'Item added to your practice bag. You can list it for sale or check offers.')
          onPracticeDone()
        }, 'nmp-primary'),
        btn('Use sample $20 budget', () => {
          wallet.useSampleBudget()
          render()
          announce('Sample $20.00 play budget loaded.')
        }),
      )
      card.append(actRow)

      // Make an offer section
      const offerBox = node('section', '', 'nmp-offer-card')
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
            if (outcome !== 'ok') {
              announce('Not enough practice funds to settle that offer. Load the sample $20 budget first.')
              return
            }
            existingOffer.status = 'accepted'
            session.owned.add(piece.id)
            piece.owner = ownerLabel()
            piece.history.unshift({ label: 'Offer accepted', detail: ownerLabel() + ' · ' + practiceMoney(existingOffer.amount) })
            view = 'profile'
            render()
            announce('Seller accepted your ' + practiceMoney(existingOffer.amount) + ' offer for ' + piece.name + '!', 'Offer settled in play money. The item is now in your inventory.')
            onPracticeDone()
          }, 'nmp-primary'))
        }
        offerActs.append(btn('Cancel offer', () => {
          existingOffer.status = 'cancelled'
          render()
          announce('Practice offer cancelled. No play money moved.')
        }))
        offerBox.append(offerActs)
      } else {
        offerBox.append(
          field('Offer amount (demo credits)', offerInput),
          btn('Make practice offer', () => {
            const n = Number(offerInput.value)
            if (!Number.isSafeInteger(n) || n < 1 || n > 100) {
              announce('Enter a whole offer from 1 to 100 demo credits.')
              return
            }
            session.offers.unshift({
              id: 'offer-' + Date.now(),
              itemId: piece.id,
              itemName: piece.name,
              from: ownerLabel(),
              amount: n,
              direction: 'outgoing',
              status: 'open',
            })
            piece.history.unshift({ label: 'Offer made', detail: ownerLabel() + ' · ' + practiceMoney(n) })
            render()
            announce('Offer of ' + practiceMoney(n) + ' submitted for ' + piece.name + '. No funds moved yet.',
              n >= Math.ceil(piece.price * 0.7)
                ? 'That offer is close to the ask. Try "Simulate seller accepting" or cancel it.'
                : 'Low offers often sit unanswered. You can cancel and try a closer amount.')
          }),
        )
      }
      card.append(offerBox)
    } else {
      actRow.append(btn('View my inventory', () => { view = 'profile'; render() }, 'nmp-primary'))
      card.append(actRow)
    }

    // Price history & provenance
    const histHead = node('strong', 'Price history & mock provenance')
    const histList = node('ul', '', 'nmp-history')
    for (const ev of piece.history) {
      const li = node('li')
      li.append(node('strong', ev.label), node('small', ev.detail))
      histList.append(li)
    }
    card.append(histHead, histList)
    wrap.append(card)
  }

  function renderCreate() {
    const sec = node('section', '', 'nmp-section')
    sec.append(
      node('h3', 'Create NFT collection'),
      node('p', 'Set up a practice NFT collection with artwork, creator royalties, and edition supply. Token Launchpad and District Creator Launchpad stay separate. Everything stays local with play money.', 'pws-help'),
    )

    const form = node('div', '', 'nmp-form')
    const nameIn = node('input')
    nameIn.placeholder = 'For example, Kano Courtyard Prints'
    nameIn.value = cName
    nameIn.oninput = () => { cName = nameIn.value }

    const symIn = node('input')
    symIn.placeholder = 'For example, KCP'
    symIn.maxLength = 6
    symIn.value = cSymbol
    symIn.oninput = () => { cSymbol = symIn.value.toUpperCase() }

    const artSel = node('select')
    for (const style of ART_STYLES) artSel.add(new Option(style.label, style.id))
    artSel.value = cArt
    artSel.onchange = () => {
      cArt = artSel.value as ArtStyle
      previewThumb.className = 'nmp-thumb nmp-art-' + cArt
    }

    const previewThumb = node('div', '', 'nmp-thumb nmp-art-' + cArt)
    previewThumb.append(node('span', '1 / ' + (cSupply || '10'), 'nmp-thumb-badge'))

    const royaltyIn = node('input')
    royaltyIn.type = 'number'; royaltyIn.min = '0'; royaltyIn.max = '10'; royaltyIn.step = '1'; royaltyIn.value = cRoyalty
    royaltyIn.oninput = () => { cRoyalty = royaltyIn.value }

    const supplyIn = node('input')
    supplyIn.type = 'number'; supplyIn.min = '1'; supplyIn.max = '50'; supplyIn.step = '1'; supplyIn.value = cSupply
    supplyIn.oninput = () => { cSupply = supplyIn.value }

    const priceIn = node('input')
    priceIn.type = 'number'; priceIn.min = '1'; priceIn.max = '100'; priceIn.step = '1'; priceIn.value = cPrice
    priceIn.oninput = () => { cPrice = priceIn.value }

    const row1 = node('div', '', 'nmp-form-row')
    row1.append(field('Collection name', nameIn), field('Symbol', symIn))
    const row2 = node('div', '', 'nmp-form-row')
    row2.append(field('Royalty % (0–10)', royaltyIn), field('Supply (1–50)', supplyIn), field('Starting price ($)', priceIn))

    form.append(
      row1,
      field('Collection artwork style', artSel),
      previewThumb,
      row2,
      node('p', 'Creator royalties suggest a small percentage on future resales. No real minting fee or blockchain transaction happens here.', 'pws-help'),
    )

    const submit = btn('Create practice collection', () => {
      const cleanName = cName.trim()
      const cleanSym = (cSymbol.trim() || cleanName.slice(0, 3) || 'NFT').toUpperCase()
      const royalty = Number(cRoyalty)
      const supply = Number(cSupply)
      const price = Number(cPrice)
      if (cleanName.length < 2) { announce('Enter a collection name (at least 2 characters).'); return }
      if (!Number.isSafeInteger(royalty) || royalty < 0 || royalty > 10) { announce('Choose a creator royalty from 0% to 10%.'); return }
      if (!Number.isSafeInteger(supply) || supply < 1 || supply > 50) { announce('Choose an edition supply from 1 to 50.'); return }
      if (!Number.isSafeInteger(price) || price < 1 || price > 100) { announce('Choose a starting price from 1 to 100 demo credits.'); return }

      const id = 'custom-' + Date.now()
      const maker = ownerLabel()
      const item: MarketItem = {
        id,
        name: cleanName + ' #1',
        group: cleanName,
        symbol: cleanSym,
        maker,
        owner: maker,
        price,
        royaltyPercent: royalty,
        supply,
        serial: '1 / ' + supply,
        art: cArt,
        licence: 'Practice collection · creator keeps rights.',
        traits: [
          ['Edition', '1 / ' + supply],
          ['Style', ART_STYLES.find(a => a.id === cArt)?.label ?? 'Custom'],
          ['Royalty', royalty + '% creator'],
          ['Network', 'Practice only'],
        ],
        history: [
          { label: 'Collection created', detail: maker + ' · Supply ' + supply },
          { label: 'Edition #1 minted', detail: 'Practice only · ' + practiceMoney(price) + ' floor' },
        ],
      }
      session.items.unshift(item)
      session.owned.add(id)
      session.offers.unshift({
        id: 'offer-auto-' + Date.now(),
        itemId: id,
        itemName: item.name,
        from: 'gd-demo:collector:14',
        amount: Math.max(1, price - 1),
        direction: 'incoming',
        status: 'open',
      })
      activeCollection = cleanName
      cName = ''; cSymbol = ''
      view = 'market'
      render()
      announce('Created "' + cleanName + '" (supply ' + supply + ', ' + royalty + '% royalty). Edition #1 is in your bag.', 'Your practice collection is now live in the Market grid. Open it or check incoming offers in Profile & bag.')
      onPracticeDone()
    }, 'nmp-primary')

    sec.append(form, submit)
    wrap.append(sec)
  }

  function renderProfile() {
    // 1. Inventory & listings (first so quick tests & learners find owned items right away)
    const inv = node('section', '', 'nmp-section')
    inv.append(
      node('h3', 'My inventory & listings'),
      node('p', 'Listing is not a sale: asking prices do not add funds to your budget until a buyer accepts. Listings stay inside this Playground session.', 'pws-help'),
    )

    const ownedEntries: [string, string][] = [
      ['street-pass', 'Sample street pass'],
      ...session.items.filter(p => session.owned.has(p.id)).map(p => [p.id, p.name] as [string, string]),
    ]
    for (const [id, name] of ownedEntries) {
      const value = session.listings.get(id)
      const askIn = node('input')
      askIn.type = 'number'; askIn.min = '1'; askIn.max = '100'; askIn.step = '1'
      askIn.value = String(value ?? 6)
      const itemBox = node('div', '', 'nmp-offer-card')
      itemBox.append(node('strong', name + (value ? ' · Listed at ' + practiceMoney(value) : '')), field('Ask for ' + name + ' (demo credits)', askIn))
      const acts = node('div', '', 'nmp-actions')
      acts.append(btn(value ? 'Update asking price' : 'List for sale', () => {
        const n = Number(askIn.value)
        if (!Number.isSafeInteger(n) || n < 1 || n > 100) {
          announce('Choose a price from 1 to 100 demo credits.')
          return
        }
        session.listings.set(id, n)
        const matched = session.items.find(i => i.id === id)
        if (matched) matched.history.unshift({ label: 'Listed', detail: ownerLabel() + ' · ' + practiceMoney(n) })
        render()
        announce(name + ' listed for ' + practiceMoney(n) + '. No buyer yet.')
      }))
      if (value) {
        acts.append(btn('Cancel ' + name + ' listing', () => {
          session.listings.delete(id)
          render()
          announce('Listing cancelled. The item is still yours.')
        }))
      }
      itemBox.append(acts)
      inv.append(itemBox)
    }

    // 2. Incoming offers
    const openIncoming = session.offers.filter(o => o.direction === 'incoming' && o.status === 'open')
    if (openIncoming.length) {
      inv.append(node('strong', 'Incoming practice offers'))
      for (const offer of openIncoming) {
        const box = node('div', '', 'nmp-offer-card')
        box.append(node('span', offer.from + ' offered ' + practiceMoney(offer.amount) + ' for ' + offer.itemName))
        const acts = node('div', '', 'nmp-actions')
        acts.append(
          btn('Accept offer', () => {
            offer.status = 'accepted'
            session.earned += offer.amount
            session.listings.delete(offer.itemId)
            session.owned.delete(offer.itemId)
            const matched = session.items.find(i => i.id === offer.itemId)
            if (matched) {
              matched.owner = offer.from
              matched.history.unshift({ label: 'Sold via offer', detail: offer.from + ' · ' + practiceMoney(offer.amount) })
            }
            render()
            announce('Accepted ' + practiceMoney(offer.amount) + ' offer for ' + offer.itemName + '. Play balance updated.')
          }, 'nmp-primary'),
          btn('Decline offer', () => {
            offer.status = 'declined'
            render()
            announce('Declined offer for ' + offer.itemName + '. You still own the item.')
          }),
        )
        box.append(acts)
        inv.append(box)
      }
    }
    wrap.append(inv)

    // 3. Profile setup card
    const prof = node('section', '', 'nmp-section')
    const av = avatarFor(session.profile.avatarId)
    const headerCard = node('div', '', 'nmp-profile-card')
    const badge = node('div', (session.profile.name.trim()[0] || 'Z').toUpperCase(), 'nmp-profile-badge')
    badge.style.background = av.color
    const info = node('div', '', 'nmp-profile-info')
    info.append(
      node('strong', session.profile.name.trim() || 'Set up your marketplace profile'),
      node('small', session.profile.bio.trim() || 'Add a display name, short bio, and avatar so collectors recognize your work.'),
      node('small', 'Practice handle: ' + session.walletHandle),
    )
    headerCard.append(badge, info)
    prof.append(node('h3', 'Creator & collector profile'), headerCard)

    const nameIn = node('input')
    nameIn.placeholder = 'Display name (e.g. Zahra Studio)'
    nameIn.value = session.profile.name
    nameIn.oninput = () => { session.profile.name = nameIn.value }

    const bioIn = node('input')
    bioIn.placeholder = 'Short bio (e.g. Digital textile & street print collector)'
    bioIn.value = session.profile.bio
    bioIn.oninput = () => { session.profile.bio = bioIn.value }

    const avGroup = node('div', '', 'nmp-avatars')
    avGroup.setAttribute('role', 'group')
    avGroup.setAttribute('aria-label', 'Choose practice avatar')
    for (const preset of AVATARS) {
      const b = btn('', () => {
        session.profile.avatarId = preset.id
        render()
      }, 'nmp-avatar-btn')
      b.setAttribute('aria-pressed', String(session.profile.avatarId === preset.id))
      const dot = node('span', '', 'nmp-avatar-dot')
      dot.style.background = preset.color
      b.append(dot, document.createTextNode(preset.label))
      avGroup.append(b)
    }

    prof.append(
      field('Display name', nameIn),
      field('Bio', bioIn),
      node('small', 'Avatar style'),
      avGroup,
      btn('Save profile', () => {
        if (session.profile.name.trim().length < 2) {
          announce('Enter a display name of at least 2 characters.')
          return
        }
        session.profile.saved = true
        render()
        announce('Marketplace profile saved for ' + session.profile.name.trim() + '. Stays local to this session.', 'Profile complete. Head to Create to launch a collection or Market to browse.')
      }, 'nmp-primary'),
    )
    wrap.append(prof)
  }

  function render(resetScroll = false) {
    wrap.replaceChildren()
    if (resetScroll) host.scrollTop = 0
    if (!session.walletConnected) {
      renderWalletGate()
      return
    }
    renderTopBar()
    if (view === 'market') renderMarket()
    else if (view === 'create') renderCreate()
    else if (view === 'profile') renderProfile()
    else renderDetail()
  }

  render()
}
