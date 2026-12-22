// Share a picture with its link, from anywhere in the game (the city stats card, McGrind posters, any flyer later).
// The picture is made in the game, shown in a preview, and goes out with the post: on phones the system share sheet
// gets the image file itself plus the link (no saving to the gallery first); on computers "Copy picture" puts the
// image on the clipboard, and the X and Farcaster buttons post the link, whose page shows the same picture as its
// preview card. Links always point at the live site and say where they were posted (?src=x and so on).
export const SITE = 'https://www.grinddistrict.app'

export type StatsShareTheme = 'light' | 'dark'

/** The stats sheet is light unless the player actually selected dark panels. */
export function statsShareTheme(): StatsShareTheme {
  const current = document.documentElement.dataset.ui
  if (current === 'light' || current === 'dark') return current
  try { return localStorage.getItem('gd.ui') === 'dark' ? 'dark' : 'light' } catch { return 'light' }
}

export type ShareJob = {
  /** Opts the city stats sheet into its themed layout. Poster sharing is unchanged. */
  statsTheme?: StatsShareTheme
  returnFocus?: HTMLElement
  /** The finished picture. */
  canvas: HTMLCanvasElement
  /** File name without extension, e.g. "grind-district-city-stats". */
  name: string
  /** Heading over the preview, e.g. "Share the city stats". */
  heading: string
  /** The words for a post on X or Farcaster (short; the link is added after them). */
  text: string
  /** The full caption: with the picture on a phone's share sheet, and what Copy caption copies. Defaults to `text`. */
  caption?: string
  /** The public page for this picture (its preview card is the picture). */
  url: string
  toast: (m: string) => void
}

const tagged = (url: string, via: string) => { const u = new URL(url); u.searchParams.set('src', via); u.searchParams.delete('utm_source'); return u.toString() }
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }

let dismissOpen: (() => void) | null = null

/** Show the share sheet for a picture. Every button acts in the tap itself (phones only share files from a tap). */
export async function sharePicture(job: ShareJob): Promise<void> {
  const jpeg = await new Promise<Blob | null>((res) => job.canvas.toBlob(res, 'image/jpeg', 0.92))
  if (!jpeg) { job.toast('Could not make the picture on this device.'); return }
  const file = new File([jpeg], `${job.name}.jpg`, { type: 'image/jpeg' })
  // Clipboards take PNG only; made now so "Copy picture" needs no wait inside the tap.
  const png = await new Promise<Blob | null>((res) => job.canvas.toBlob(res, 'image/png'))
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  const canFiles = !!nav.canShare?.({ files: [file] })

  dismissOpen?.()
  const returnTo = job.returnFocus ?? document.activeElement
  const back = el('div', 'shr')
  const compact = __STUDIO_TITLE__ && job.name==='grind-district-city-stats'
  if(compact)back.classList.add('shr-studio')
  if (job.statsTheme) {
    back.classList.add('shr-stats')
    back.dataset.shareTheme = job.statsTheme
  }
  back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-label', job.heading)
  const card = el('div', 'shr-card')
  const head = el('div', 'shr-head')
  head.append(el('strong', '', job.heading))
  const x = el('button', 'shr-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close')
  head.append(x)
  const pic = el('img', 'shr-pic')
  const objUrl = URL.createObjectURL(jpeg)
  pic.src = objUrl; pic.alt = job.heading
  const keys = el('div', 'shr-keys')
  const iconPaths:Record<string,string>={
    'Share picture':'M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2',
    'Post on X':'M4 4h4l12 16h-4L4 4Zm16 0L4 20',
    'Cast on Farcaster':'M3 4h18v16h-4v-4H7v4H3V4Zm4 12V9h10v7M8 4v5m8-5v5',
    'Copy picture':'M4 4h14v14H4V4Zm3 11 4-5 3 3 4-5M8 7h.01M8 18v3h13V8h-3',
    'Copy caption':'M8 4h12v16H8V4ZM4 7v14h12M11 8h6m-6 4h6m-6 4h4',
    'Copy link':'M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1.5 1.5M14 11a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1.5-1.5',
  }
  const shortLabels:Record<string,string>={'Share picture':'Share','Post on X':'X','Cast on Farcaster':'Farcaster','Copy picture':'Picture','Copy caption':'Caption','Copy link':'Link'}
  const key = (label: string, cls: string, run: () => void) => {
    const b = el('button', `shr-key ${cls}`); b.type = 'button'; b.onclick = run
    if(compact){b.setAttribute('aria-label',label);b.title=label
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',iconPaths[label]??'');svg.append(path);b.append(svg,el('span','shr-short-label',shortLabels[label]??label))
    }else b.textContent=label
    keys.append(b);return b
  }
  const feedback=(b:HTMLButtonElement,label:string)=>{if(compact){b.setAttribute('aria-label',label);b.title=label;const text=b.querySelector('.shr-short-label');if(text)text.textContent='Copied'}else b.textContent=label}
  const close = () => {
    URL.revokeObjectURL(objUrl); back.remove(); document.removeEventListener('keydown', onKey, true)
    if (dismissOpen === close) dismissOpen = null
    if (returnTo instanceof HTMLElement && returnTo.isConnected) returnTo.focus({ preventScroll: true })
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return }
    if (!job.statsTheme || e.key !== 'Tab') return
    const buttons = [...card.querySelectorAll('button')]
    const first = buttons[0], last = buttons.at(-1)
    if (first && last && (!card.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last))) {
      e.preventDefault(); (e.shiftKey ? last : first).focus()
    }
  }
  x.onclick = close
  back.addEventListener('pointerdown', (e) => { if (e.target === back) close() })
  document.addEventListener('keydown', onKey, true)

  if (canFiles) {
    key('Share picture', 'gold', () => {
      void nav.share({ files: [file], title: job.heading, text: `${job.caption ?? job.text}\n${tagged(job.url, 'image')}` }).catch(() => undefined)
    })
  }
  key('Post on X', 'x', () => { window.open(`https://x.com/intent/post?text=${encodeURIComponent(job.text)}&url=${encodeURIComponent(tagged(job.url, 'x'))}`, '_blank', 'noopener') })
  key('Cast on Farcaster', 'fc', () => { window.open(`https://warpcast.com/~/compose?text=${encodeURIComponent(job.text)}&embeds[]=${encodeURIComponent(tagged(job.url, 'farcaster'))}`, '_blank', 'noopener') })
  const ClipItem = (window as unknown as { ClipboardItem?: typeof ClipboardItem }).ClipboardItem
  if (png && ClipItem && navigator.clipboard?.write) {
    const b = key('Copy picture', 'ghost', () => {
      navigator.clipboard.write([new ClipItem({ 'image/png': png })]).then(() => { feedback(b,'Picture copied'); job.toast('Picture copied: paste it into your post.') }, () => job.toast('This browser would not copy the picture.'))
    })
  }
  const cap = key('Copy caption', 'ghost', () => {
    navigator.clipboard?.writeText(`${job.caption ?? job.text}\n${tagged(job.url, 'caption')}`).then(() => { feedback(cap,'Caption copied') }, () => job.toast('This browser would not copy the caption.'))
  })
  const l = key('Copy link', 'ghost', () => {
    const link = tagged(job.url, 'link')
    navigator.clipboard?.writeText(link).then(() => { feedback(l,'Link copied') }, () => job.toast(link))
  })
  const note = el('p', 'shr-note', canFiles ? 'The picture goes with your post, with the link to play.'
    : job.statsTheme ? 'To attach this exact picture, copy it and paste it into your post.' : 'Your post shows this picture as its preview, with the link to play.')
  // The caption that goes with it, so you see exactly what is posted.
  const words = el('p', 'shr-cap', job.caption ?? job.text)
  if(compact){const disclosure=el('details','shr-cap-fold');disclosure.append(el('summary','','Caption'),words);card.append(head,pic,keys,disclosure,note)}
  else if (job.statsTheme) card.append(head, pic, keys, words, note)
  else card.append(head, pic, words, keys, note)
  back.append(card)
  document.body.append(back)
  dismissOpen = close
  if (job.statsTheme) x.focus({ preventScroll: true })
}

/** Load a picture from the site for drawing (null when it cannot load). */
export function loadPicture(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => res(img)
    img.onerror = () => res(null)
    img.src = src
  })
}
