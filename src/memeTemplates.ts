import './memeTemplates.css'

const GAME = 'https://www.grinddistrict.app/'
export const GD_MEMES = [
  { id: 'one-lesson', title: 'One lesson', joke: 'You said “one lesson.” Anyway, meet my graduating class.', caption: 'One quick Campus lesson, I said. Now I’m in the class photo.' },
  { id: 'paper-hands', title: 'Emotional support candle', joke: '“I don’t get attached to a trade.” Me, replaying the same candle for emotional closure.', caption: 'Bar Replay is cheaper than texting the trade back.' },
  { id: 'touch-grass', title: 'Touch grass', joke: '“Close the chart. Go touch grass.” Me: closes Chart Lab, takes one lap around the plaza.', caption: 'Technically, I did go outside.' },
  { id: 'urgent-dm', title: 'The urgent DM', joke: '“Quick, verify your wallet.” Me, after one Campus lesson: Quick, verify this block button.', caption: 'First Campus lesson paid for itself. It was free, but still.' },
] as const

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
export function memeTemplates(): HTMLElement {
  const host = el('section', 'gd-meme-kit')
  const toggle = el('details')
  const summary = el('summary', '', 'Share a Grind District meme')
  const content = el('div', 'gd-meme-body')
  const gallery = el('div', 'gd-meme-grid')
  toggle.append(summary, content)
  host.append(toggle)
  content.append(el('p', 'gd-meme-note', 'Pick a ready-made card and share it with its caption. No editor needed.'), gallery)
  let built = false
  const fill = () => {
    if (!toggle.open || built) return
    built = true
    for (const meme of GD_MEMES) {
      const item = el('article', 'gd-meme-tile')
      const img = el('img')
      img.alt = meme.joke
      img.src = pic(meme.id)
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
      const loadImage = async () => {
        const response = await fetch(pic(meme.id))
        if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== 'image/jpeg') throw new Error('Image unavailable')
        return new File([await response.blob()], 'grind-district-' + meme.id + '.jpg', { type: 'image/jpeg' })
      }
      let file: File | undefined
      if (!share.hidden) loadImage().then(f => { file = f }).catch(() => {})
      share.onclick = async () => {
        manualCopy.hidden = true
        if (!file) { status.textContent = 'Picture is still loading. Try again, or use Download and Copy caption.'; return }
        const data = { title: meme.title + ' · Grind District', text: shareCaption(meme.caption), files: [file] }
        try {
          if (!navigator.canShare(data)) { status.textContent = 'Use Download and Copy caption to post the meme from this browser.'; return }
          await navigator.share(data)
          status.textContent = 'Share sheet opened for ' + meme.title + '.'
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
      actions.append(share, saveLink(meme.id), copy)
      item.append(img, el('strong', '', meme.title), el('p', '', meme.caption), actions, status, manualCopy)
      gallery.append(item)
    }
  }
  toggle.addEventListener('toggle', fill)
  return host
}
