import { memeHistoryCaption, memeHistoryFor, memeHistories } from './memeHistoryData.ts'
import './memeHistory.css'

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
    section('The internet meme', story.cultureDate, story.culture),
    section('The on-chain asset', `${story.tokenDate} · ${story.network}`, story.token))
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
        await tools.sharePicture({ canvas, name: `grind-district-meme-history-${story.id}`, heading: `${story.symbol} meme history`,
          text: `${story.name}: ${story.hook.toLowerCase()}. Internet culture and its on-chain history, with Grind District.`,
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
  for (const story of memeHistories) {
    const panel = memeHistoryPanel(story.id)
    if (!panel) continue
    const title = panel.querySelector('.mh-trigger span')
    if (title) title.textContent = story.name
    const source = story.sources.find(({ url }) => new URL(url).hostname === 'knowyourmeme.com')
    if (source) {
      const link = el('a', 'mh-kym', 'Read the original meme story ↗')
      link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'
      panel.querySelector('.mh-era')?.append(link)
    }
    node.append(panel)
  }
  return node
}
