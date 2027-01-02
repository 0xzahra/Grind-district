import { memeNetworks } from './memeNetworks.ts'
import { memeHistoryCaption, memeHistoryFor, memeHistories, memeCategories, memeCategoryFor } from './memeHistoryData.ts'
import './memeHistory.css'
import { memeTemplates } from './memeTemplates.ts'
import { galleryDirectory } from './galleryDirectory.ts'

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
  if (networks?.some((x) => x.chain !== 'Solana')) {
    const details = el('details', 'mh-reading'), rows = el('ul', 'mh-chain-list')
    details.append(el('summary', '', 'Verified networks & addresses'), rows)
    for (const network of networks.filter((x) => x.chain !== 'Solana')) { // Solana rows hidden: Base only
      const row = el('li'), a = el('a', '', network.address ? 'View on explorer ↗' : 'About this native coin ↗')
      a.href = network.explorer; a.target = '_blank'; a.rel = 'noopener noreferrer'
      row.append(el('strong', '', network.chain + ' · ' + network.kind))
      if (network.address) row.append(el('code', '', network.address))
      else row.append(el('span', '', 'This coin is native to the network, so it has no token contract there.'))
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
  node.append(el('p', 'mh-intro', 'Meet the memes behind the coins. Read their origin stories and see which networks they use.'))
  const field = el('input', 'mh-filter'); field.type = 'search'; field.placeholder = 'Search by coin, ticker or chain'; field.setAttribute('aria-label', 'Search by coin, ticker or chain')
  const count = el('p', 'mh-results'); count.setAttribute('role', 'status')
  const categories=el('div','mh-category-select');categories.setAttribute('role','group');categories.setAttribute('aria-label','Theme')
  let selected='all'
  const chips=[{id:'all',label:'All stories'},...memeCategories].map(cat=>{
    const size=cat.id==='all'?memeHistories.length:memeHistories.filter(s=>memeCategoryFor(s.id)===cat.id).length
    const item=el('button','mh-category-chip',`${cat.label} · ${size}`);item.type='button';item.dataset.category=cat.id;item.setAttribute('aria-pressed',String(cat.id==='all'));categories.append(item);return item
  })
  const chain=el('select','mh-filter mh-chain-filter');chain.setAttribute('aria-label','Filter by network')
  const allChains=[...new Set(memeHistories.flatMap(s=>memeNetworks[s.id]?.map(x=>x.chain)??[]))].filter(c=>c!=='Solana').sort()
  for(const label of ['All networks',...allChains]){const option=el('option','',label);option.value=label==='All networks'?'':label;chain.append(option)}
  node.append(galleryDirectory('memes'),field,categories,chain,count)
  const group = el('section', 'mh-group')
  group.append(el('h3', 'mh-group-heading', 'Meme coins'))
  node.append(group)
  const filters: { panel: HTMLElement; terms: string; category:string; chains:string[] }[] = []
  for (const story of memeHistories) {
    if (!story.token) continue
    const panel = memeHistoryPanel(story.id)
    if (!panel) continue
    const title = panel.querySelector('.mh-trigger span')
    if (title) {
      title.textContent = story.name
      if(['dogs','ponke','coq'].includes(story.id)){const mark=el('span','mh-logo mh-lettermark',story.symbol.slice(0,3));mark.style.backgroundColor=story.color;title.before(mark)}else{
      const logo = el('img', 'mh-logo')
      logo.src = `/coins/${story.id}.png`
      logo.alt = ''
      logo.width = logo.height = 30
      logo.loading = 'lazy'
      logo.decoding = 'async'
      title.before(logo)
      }
    }
    const source = story.sources.find(({ url }) => new URL(url).hostname === 'knowyourmeme.com')
    if (source) {
      const link = el('a', 'mh-kym', 'Read the original meme story ↗')
      link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'
      panel.querySelector('.mh-era')?.append(link)
    }
    group.append(panel)
    const chains = memeNetworks[story.id]?.map(item => item.chain) ?? []
    filters.push({ panel, category:memeCategoryFor(story.id),chains:chains.filter(c=>c!=='Solana'),terms: [story.name,story.symbol,story.hook,story.culture,story.network,...chains].join(' ').toLowerCase() })
  }
  const refresh = () => {
    const terms = field.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    let found = 0
    for (const item of filters) {
      item.panel.hidden = !terms.every(term => item.terms.includes(term)) || (selected!=='all'&&item.category!==selected) || (!!chain.value&&!item.chains.includes(chain.value))
      if (!item.panel.hidden) found++
    }
    group.hidden = !found
    count.textContent = found ? `${found} ${found === 1 ? 'story' : 'stories'}` : 'No matches. Try a name, ticker or chain.'
  }
  for(const chip of chips)chip.onclick=()=>{selected=chip.dataset.category||'all';chips.forEach(b=>b.setAttribute('aria-pressed',String(b===chip)));refresh()}
  chain.onchange=refresh;field.addEventListener('input', refresh); refresh()
  return node
}


/** Two ways into the city's meme collection. Visiting the hub is always optional. */
export function memeCollection(openGallery: () => void, startWithTemplates = false, story?: string, openPractice?:()=>void): HTMLElement {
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
  switcher.append(history, templates);
  if(openPractice){const practice=el('button','','Meme market practice');practice.type='button';practice.onclick=openPractice;switcher.append(practice)}
  root.append(switcher, originals, cards); choose(startWithTemplates)
  if (story && /^[a-z0-9-]+$/.test(story)) requestAnimationFrame(() => {
    const selected = originals.querySelector<HTMLDetailsElement>(`[data-meme-history="${story}"]`)
    if (selected) { selected.open = true; selected.scrollIntoView({block: 'nearest'}) }
  })
  return root
}
