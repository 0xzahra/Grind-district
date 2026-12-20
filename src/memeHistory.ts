import { memeNetworks } from './memeNetworks.ts'
import { memeHistoryCaption, memeHistoryFor, memeHistories } from './memeHistoryData.ts'
import './memeHistory.css'
import { memeTemplates } from './memeTemplates.ts'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node
}

/** An optional reading card under the selected asset, not a trade, wallet prompt or a price signal. */
export function memeHistoryPanel(id: string): HTMLElement | undefined {
  const story = memeHistoryFor(id)
  if (!story) return
  const panel = el('details', 'mh-panel'); panel.dataset.memeHistory = story.id
  const title = el('summary', 'mh-trigger')
  title.append(el('span', '', 'Meme history'), el('span', 'mh-symbol', story.symbol))
  const body = el('div', 'mh-body')
  const section = (label: string, detail: string, text: string) => {
    const item = el('section', 'mh-era')
    item.append(el('h4', '', label), el('p', 'mh-era-detail', detail), el('p', 'mh-para', text)); return item
  }
  body.append(el('h3', 'mh-heading', story.hook),
    section('The internet meme', story.cultureDate, story.culture))
  if (story.token) body.append(section('The on-chain asset', `${story.tokenDate} · ${story.network}`, story.token))
  const networks = memeNetworks[story.id]
  if (networks?.length) {
    const details = el('details', 'mh-reading'), rows = el('ul', 'mh-chain-list')
    details.append(el('summary', '', 'Verified networks & addresses'), rows)
    for (const network of networks) {
      const row = el('li'), a = el('a', '', network.address ? 'View on explorer ↗' : 'About native DOGE ↗')
      a.href = network.explorer; a.target = '_blank'; a.rel = 'noopener noreferrer'
      row.append(el('strong', '', network.chain + ' · ' + network.kind))
      if (network.address) row.append(el('code', '', network.address))
      else row.append(el('span', '', 'No token contract on its own blockchain.'))
      row.append(a); rows.append(row)
    }
    details.append(el('p', 'mh-para', 'For reference only. Tick­ers can be copied; this list excludes lookalikes and unverified wrappers.'))
    body.append(details)
  }
  if (story.collectible) body.append(section('The physical collectible', 'Separate from the coin', story.collectible))
  const practical = el('p', 'mh-takeaway'); practical.append(el('strong', '', 'What to remember: '), document.createTextNode(story.practical))
  body.append(practical)
  const sources = el('ul', 'mh-sources')
  for (const source of story.sources) {
    const li = el('li'), link = el('a', '', source.label); link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; li.append(link); sources.append(li)
  }
  const reading = el('details', 'mh-reading'); reading.append(el('summary', '', 'Sources'), sources); body.append(reading)
  const status = el('p', 'mh-status'); status.setAttribute('role', 'status')
  const say = (message: string) => { status.textContent = message }
  const actions = el('div', 'mh-actions')
  const share = el('button', 'mh-share', 'Share history card'), save = el('button', 'mh-save', 'Download PNG')
  for (const btn of [share, save]) btn.type = 'button'
  const run = async (btn: HTMLButtonElement, saveFile: boolean) => {
    share.disabled = save.disabled = true; btn.setAttribute('aria-busy', 'true'); say('Preparing the history card…')
    try {
      const [maker, tools] = await Promise.all([import('./memeHistoryArt.ts'), import('./sharePicture.ts')])
      const canvas = await maker.memeHistoryArt(story)
      if (saveFile) {
        const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
        if (!png) throw new Error('PNG not available')
        const a = el('a'), href = URL.createObjectURL(png); a.href = href; a.download = `grind-district-meme-history-${story.id}.png`
        a.hidden = true; document.body.append(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(href), 60_000)
        say('Download started.')
      } else {
        await tools.sharePicture({ canvas, name: `grind-district-meme-history-${story.id}`, heading: `${story.name} · Meme history`,
          text: `${story.name}: ${story.hook.toLowerCase()}. ${story.token ? 'Internet culture and its on-chain history' : 'The story behind an internet classic'}, with Grind District.`,
          caption: memeHistoryCaption(story), url: tools.SITE, statsTheme: tools.statsShareTheme(), returnFocus: share, toast: say })
        if (status.textContent === 'Preparing the history card…') say('')
      }
    } catch { say('Could not make the history card on this device. Try again.') }
    finally { share.disabled = save.disabled = false; btn.removeAttribute('aria-busy') }
  }
  share.onclick = () => { void run(share, false) }; save.onclick = () => { void run(save, true) }
  actions.append(share, save); body.append(actions, status); panel.append(title, body)
  return panel
}

/** Direct library entry from Control Centre; uses the same educational cards as Spot. */
export function memeHistoryLibrary(): HTMLElement {
  const node = el('section', 'mh-library')
  node.append(el('p', 'mh-intro', 'The joke came first. Explore the internet originals, how the coins followed, and the collectibles they inspired.'))
  const field = el('input', 'mh-filter'); field.type = 'search'; field.placeholder = 'Search memes or coins'; field.setAttribute('aria-label', 'Search memes or coins')
  const count = el('p', 'mh-results'); count.setAttribute('role', 'status')
  node.append(field, count)
  const groups = [el('section', 'mh-group'), el('section', 'mh-group')]
  groups[0]!.append(el('h3', 'mh-group-heading', 'Meme coins'))
  groups[1]!.append(el('h3', 'mh-group-heading', 'Internet classics'))
  node.append(...groups)
  const filters: { panel: HTMLElement; terms: string; group: number }[] = []
  for (const story of memeHistories) {
    const panel = memeHistoryPanel(story.id)
    if (!panel) continue
    const title = panel.querySelector('.mh-trigger span')
    if (title) title.textContent = story.name
    if (story.token && title) {
      const logo = el('img', 'mh-logo')
      logo.src = `/coins/${story.id}.png`
      logo.alt = ''
      logo.width = logo.height = 30
      logo.loading = 'lazy'
      logo.decoding = 'async'
      title.before(logo)
    }
    const source = story.sources.find(({ url }) => new URL(url).hostname === 'knowyourmeme.com')
    if (source) {
      const link = el('a', 'mh-kym', 'Read the original meme story ↗')
      link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'
      panel.querySelector('.mh-era')?.append(link)
    }
    const group = story.token ? 0 : 1
    groups[group]!.append(panel)
    filters.push({ panel, group, terms: [story.name, story.symbol, story.hook, story.culture].join(' ').toLowerCase() })
  }
  const refresh = () => {
    const q = field.value.trim().toLowerCase()
    const counts = [0, 0]
    for (const item of filters) {
      item.panel.hidden = !!q && !item.terms.includes(q)
      if (!item.panel.hidden) counts[item.group] = (counts[item.group] || 0) + 1
    }
    groups.forEach((group, i) => { group.hidden = !counts[i] })
    const found = counts.reduce((a, b) => a + b, 0)
    count.textContent = found ? `${found} ${found === 1 ? 'story' : 'stories'}` : 'No matches. Try a name or ticker.'
  }
  field.addEventListener('input', refresh); refresh()
  return node
}


/** Two ways into the city's meme collection. Visiting the hub is always optional. */
export function memeCollection(openGallery: () => void, startWithTemplates = false, story?: string): HTMLElement {
  const root = el('section', 'mh-collection')
  const switcher = el('div', 'mh-switcher'); switcher.setAttribute('role', 'group'); switcher.setAttribute('aria-label', 'Meme collections')
  const history = el('button', '', 'Meme history'), templates = el('button', '', 'Templates')
  history.type = templates.type = 'button'
  const originals = memeHistoryLibrary(), cards = el('section')
  let built = false
  const choose = (showTemplates: boolean) => {
    originals.hidden = showTemplates; cards.hidden = !showTemplates
    history.setAttribute('aria-pressed', String(!showTemplates)); templates.setAttribute('aria-pressed', String(showTemplates))
    if (showTemplates && !built) {
      const optional = el('aside', 'mh-optional')
      const hub = el('button', '', 'Visit Meme Gallery'); hub.type = 'button'; hub.onclick = openGallery
      optional.append(el('p', '', 'See the exhibits in the city, or pick a meme to share right here.'), hub)
      cards.append(optional, memeTemplates(true)); built = true
    }
  }
  templates.onclick = () => choose(true); history.onclick = () => choose(false)
  switcher.append(history, templates); root.append(switcher, originals, cards); choose(startWithTemplates)
  if (story && /^[a-z0-9-]+$/.test(story)) requestAnimationFrame(() => {
    const selected = originals.querySelector<HTMLDetailsElement>(`[data-meme-history="${story}"]`)
    if (selected) { selected.open = true; selected.scrollIntoView({block: 'nearest'}) }
  })
  return root
}
