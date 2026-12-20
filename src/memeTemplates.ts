import { recordMemeShare } from './state.ts'
import './memeTemplates.css'
import { cityMemes, makeCityMeme, type CityMeme } from './memeTemplateCollection.ts'

const GAME = 'https://www.grinddistrict.app/'
const ORIGINAL: CityMeme[] = [
  {"id":"one-lesson","category":"Campus","title":"One lesson, allegedly","format":"POV","frames":[["campus","Them: ‘Are you free in ten?’"],["class","Me: ‘I can’t. I’m in class.’"]],"joke":"Them: ‘Are you free in ten?’ / Me: ‘I can’t. I’m in class.’","caption":"Nobody told my group chat it was a browser game."},
  {"id":"paper-hands","category":"Chart Lab","title":"Emotional support candle","format":"CHART LAB","frames":[["zahra","Zahra: ‘The doji is undecided.’"],["chart","Me: ‘Finally, representation.’"]],"joke":"Zahra: ‘The doji is undecided.’ / Me: ‘Finally, representation.’","caption":"I didn’t expect the candlestick to describe me."},
  {"id":"touch-grass","category":"City Life","title":"Touch grass","format":"EXPECTATION / REALITY","frames":[["walk","My friend: ‘Please go outside.’"],["plaza","Me taking that extremely literally in another tab:"]],"joke":"My friend: ‘Please go outside.’ / Me taking that extremely literally in another tab:","caption":"Technically outside. Still on Wi-Fi."},
  {"id":"urgent-dm","category":"Wallet Safety","title":"Keep the change","format":"WALLET SAFETY","frames":[["wallet","‘Support’: ‘Can you send your 12 words?’"],["zahra","Me: ‘No.’ Keep the other eleven."]],"joke":"‘Support’: ‘Can you send your 12 words?’ / Me: ‘No.’ Keep the other eleven.","caption":"Shortest support ticket of my life."},
]
export const GD_MEMES: readonly CityMeme[] = [...ORIGINAL, ...cityMemes]

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = text
  return node
}
const pic = (id: string) => '/memes/' + id + '.jpg'
const shareCaption = (caption: string) => caption + '\n\n' + GAME
const saveLink = (id: string) => {
  const a = el('a', 'gd-meme-link', 'Download')
  a.href = pic(id)
  a.download = 'grind-district-' + id + '.jpg'
  return a
}
export function memeTemplates(standalone = false): HTMLElement {
  const host = el('section', 'gd-meme-kit')
  const toggle = el('details')
  const summary = el('summary', '', 'Share a Grind District meme')
  const content = el('div', 'gd-meme-body')
  const gallery = el('div', 'gd-meme-grid')
  const filter = el('select', 'gd-meme-filter'); filter.setAttribute('aria-label', 'Filter templates by topic')
  for (const name of ['All topics', 'Campus', 'Chart Lab', 'Wallet Safety', 'City Life']) {
    const option = el('option', '', name); option.value = name === 'All topics' ? '' : name; filter.append(option)
  }
  const count = el('span', 'gd-meme-count'); count.setAttribute('role', 'status')
  const filters = el('div', 'gd-meme-tools'); filters.append(filter, count)
  const cards: { tag: string; node: HTMLElement }[] = []
  const applyFilter = () => {
    const category = filter.value
    let shown = 0
    cards.forEach(({ tag, node }) => { node.hidden = !!category && category !== tag; if (!node.hidden) shown++ })
    count.textContent = shown + ' templates'
  }
  filter.onchange = applyFilter
  toggle.append(summary, content)
  if (standalone) { host.classList.add('gd-meme-standalone'); host.append(content) }
  else host.append(toggle)
  content.append(el('p', 'gd-meme-note', 'Pick a meme for the group chat. Sharing or downloading one counts toward today’s quest.'), filters, gallery)
  let built = false
  const fill = () => {
    if ((!standalone && !toggle.open) || built) return
    built = true
    for (const meme of GD_MEMES) {
      const item = el('article', 'gd-meme-tile')
      const img = el('img')
      img.alt = meme.joke
      if (!meme.frames) img.src = pic(meme.id)
      img.width = 1080
      img.height = 1350
      img.loading = 'lazy'
      img.decoding = 'async'
      const actions = el('div', 'gd-meme-actions')
      const status = el('p', 'gd-meme-status')
      status.setAttribute('role', 'status')
      const manualCopy = el('textarea', 'gd-meme-manual')
      manualCopy.readOnly = true
      manualCopy.hidden = true
      manualCopy.setAttribute('aria-label', 'Caption to copy')
      const share = el('button', 'gd-meme-link gd-meme-primary', 'Share meme')
      share.type = 'button'
      share.hidden = !(typeof navigator.canShare === 'function' && typeof navigator.share === 'function')
      const copy = el('button', 'gd-meme-link', 'Copy caption')
      copy.type = 'button'
      const finishQuest = () => recordMemeShare() ? ' · Daily quest done' : ''
      const loadImage = async () => {
        if (meme.frames) return new File([await makeCityMeme(meme)], 'grind-district-' + meme.id + '.jpg', { type: 'image/jpeg' })
        const response = await fetch(pic(meme.id))
        if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'image/jpeg') throw new Error('Image unavailable')
        return new File([await response.blob()], 'grind-district-' + meme.id + '.jpg', { type: 'image/jpeg' })
      }
      let file: File | undefined, request: Promise<File> | undefined
      const prepare = () => {
        if (file) return Promise.resolve(file)
        return request ??= loadImage().then(f => { file = f; return f }).catch(error => { request = undefined; throw error })
      }
      const preview = async () => {
        try {
          const picture = await prepare()
          if (!meme.frames) return
          const url = URL.createObjectURL(picture)
          img.addEventListener('load', () => URL.revokeObjectURL(url), { once: true })
          img.addEventListener('error', () => URL.revokeObjectURL(url), { once: true })
          img.src = url
        } catch { status.textContent = 'Image could not load. Try Download to retry.' }
      }
      if (meme.frames || !share.hidden) {
        if (typeof IntersectionObserver === 'function') {
          const observer = new IntersectionObserver(results => {
            if (results.some(r => r.isIntersecting)) { observer.disconnect(); void preview() }
          }, { rootMargin: '200px' })
          observer.observe(item)
        } else void preview()
      }
      share.onclick = async () => {
        manualCopy.hidden = true
        if (!file) {
          status.textContent = 'Preparing picture…'
          try { await prepare(); status.textContent = 'Ready. Tap Share meme again.' }
          catch { status.textContent = 'Use Download to retry or copy the caption.' }
          return
        }
        const data = { title: meme.title + ' · Grind District', text: shareCaption(meme.caption), files: [file] }
        try {
          if (!navigator.canShare(data)) { status.textContent = 'Use Download and Copy caption to post the meme from this browser.'; return }
          await navigator.share(data)
          status.textContent = 'Shared ' + meme.title + '.' + finishQuest()
        } catch (error) {
          if (!(error instanceof DOMException && error.name === 'AbortError'))
            status.textContent = 'Use Download and Copy caption if your share app doesn’t accept pictures.'
        }
      }
      copy.onclick = async () => {
        manualCopy.hidden = true
        const text = shareCaption(meme.caption)
        try { await navigator.clipboard.writeText(text); status.textContent = 'Caption copied for ' + meme.title + '.' }
        catch { manualCopy.value = text; manualCopy.hidden = false; manualCopy.focus(); manualCopy.select(); status.textContent = 'Caption ready to copy below.' }
      }
      const save = meme.frames ? el('button', 'gd-meme-link', 'Download') : saveLink(meme.id)
      if (save instanceof HTMLButtonElement) {
        save.type = 'button'
        save.onclick = async () => {
          save.disabled = true
          try {
            const f = await prepare(), url = URL.createObjectURL(f)
            const a = el('a'); a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove()
            window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
            status.textContent = 'Download started.' + finishQuest()
          } catch { status.textContent = 'Could not make the image. Try again.' }
          finally { save.disabled = false }
        }
      }
      else save.addEventListener('click', () => { status.textContent = 'Download started.' + finishQuest() })
      actions.append(share, save, copy)
      item.append(img, el('span', 'gd-meme-category', meme.category), el('strong', '', meme.title), el('p', '', meme.caption), actions, status, manualCopy)
      gallery.append(item); cards.push({ tag: meme.category, node: item })
    }
    applyFilter()
  }
  if (standalone) fill()
  else toggle.addEventListener('toggle', fill)
  return host
}
