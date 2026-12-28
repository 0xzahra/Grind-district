import { t } from './i18n.ts'
import type { RoomId } from './interiors.ts'
import type { AreaId } from './homes.ts'
import { directions, places, type Place } from './cityCues.ts'
import './cityMentor.css'

const paths = {
  next: 'M5 12h14m-6-6 6 6-6 6',
  ask: 'M4 4h16v12H9l-5 4zM10 9a2 2 0 1 1 3 1.7q-1 .4-1 1M12 14h.01',
  close: 'M6 6l12 12M18 6 6 18',
  metas: 'M3 17l5-5 4 3 8-8m-5 0h5v5',
}
function key(name: keyof typeof paths, label: string) {
  const b = document.createElement('button')
  b.type = 'button'
  b.title = t(label)
  b.setAttribute('aria-label', b.title)
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
  return b
}

/** Local captions only: authored destinations, never player text, credentials, or history. */
export function cityMentor(flat = false) {
  // Reuse the old optional Ask portrait rather than having two launchers.
  const face = document.querySelector<HTMLButtonElement>('#ask-zahra')!
  const menu = document.getElementById('menu')!
  const sheet = document.getElementById('sheet')!
  const anchor = document.querySelector<HTMLElement>('#nav .cc-heading')!
  const panel = document.createElement('section')
  panel.id = 'city-mentor'
  panel.setAttribute('aria-label', t('Zahra, your city guide'))
  panel.hidden = true
  const title = document.createElement('strong')
  const caption = document.createElement('p')
  caption.setAttribute('role', 'status')
  const keys = document.createElement('div')
  const next = key('next', 'Another tip')
  const ask = key('ask', 'Ask Zahra about the city or lessons')
  const close = key('close', 'Close guide')
  ask.hidden = true
  keys.append(next, ask, close)
  panel.append(title, caption, keys)
  face.classList.add('gd-city-face')
  face.title = t('Zahra · Mentor')
  face.setAttribute('aria-label', face.title)
  face.setAttribute('aria-controls', panel.id)
  face.setAttribute('aria-expanded', 'false')
  face.querySelector('.azh-tag')!.textContent = t('Mentor')
  if (flat) anchor.append(face)
  face.after(panel)
  const metas = flat || __STUDIO_TITLE__ ? null : key('metas', 'Web3 Metas')
  if (metas) {
    metas.id = 'city-metas'
    metas.hidden = true
    metas.setAttribute('aria-haspopup', 'dialog')
    const label = document.createElement('span')
    label.textContent = t('Metas')
    metas.append(label)
    face.after(metas)
  }

  let room: Place = flat ? 'map' : 'street'
  let tip = 0
  let housePanel = false
  const blocked = () => document.hidden || !menu.hidden
    || (!flat && !document.body.classList.contains('rail-shut'))
    || (!sheet.hidden && !housePanel)
    || document.body.matches('.cc-sheet-on,.mentor-on,.selfie-mode,.drone-mode,.glass-mode,.riding,.on-metro,.online-open,.car-drive,.cab-ride')
    || !!document.querySelector('dialog[open],#gd-modal,.studio,.wallet-dlg:not([hidden]),.gdesk,#sk-bar,#cam-panel:not([hidden])')
  const lines = () => [places[room][1], ...(flat ? [directions.map] : [
    document.body.classList.contains('touch') ? directions.touch : directions.desktop,
    room === 'street' ? directions.home : directions.learn,
  ])]
  const paint = () => {
    const current = lines()
    title.textContent = 'Zahra · ' + t(places[room][0]) + '  ' + (tip + 1) + '/' + current.length
    caption.textContent = t(current[tip]!)
  }
  const collapse = () => {
    panel.hidden = true
    face.setAttribute('aria-expanded', 'false')
  }
  const dismiss = () => { collapse(); face.focus({ preventScroll: true }) }
  const arrive = (place: Place) => {
    if (room === place) return
    collapse()
    room = place
    tip = 0
  }
  const refresh = () => {
    if (flat) {
      const head = housePanel && !sheet.hidden ? sheet.querySelector('.sheet-head') : null
      if (!head) housePanel = false
      const host = head || anchor
      if (host !== face.parentElement) { host.append(face, panel); arrive(head ? 'door' : 'map') }
    }
    const away = blocked()
    if (away && !panel.hidden) collapse()
    if (face.hidden !== away) face.hidden = away
    // While its own modal is open, keep a focus-return point in the DOM.
    const hideMetas = away && !document.querySelector('.meta-exhibit[open]')
    if (metas && metas.hidden !== hideMetas) metas.hidden = hideMetas
  }
  if (metas) metas.onclick = async (e) => {
    e.stopPropagation()
    if (blocked() || metas.disabled) return
    metas.disabled = true
    try {
      const { openWeb3Metas } = await import('./web3Metas.ts')
      if (!blocked()) { collapse(); openWeb3Metas(metas) }
    } catch {
      const label = metas.querySelector('span')!
      label.textContent = t('Retry')
      metas.setAttribute('aria-label', t('Could not open Web3 Metas. Try again.'))
    } finally { metas.disabled = false }
  }
  face.onclick = e => {
    e.stopPropagation()
    if (blocked()) return
    if (!panel.hidden) { collapse(); return }
    paint()
    panel.hidden = false
    face.setAttribute('aria-expanded', 'true')
  }
  if (!flat) {
    ask.hidden = false
    ask.onclick = () => { collapse(); void import('./askZahra.ts').then(m => m.openAskZahra()) }
  }
  close.onclick = dismiss
  next.onclick = () => { tip = (tip + 1) % lines().length; paint() }
  const escape = (e: KeyboardEvent) => {
    if (panel.hidden || e.key !== 'Escape') return
    e.stopPropagation()
    e.preventDefault()
    dismiss()
  }
  face.addEventListener('keydown', escape)
  panel.addEventListener('keydown', escape)
  if (flat) window.addEventListener('gd:did', e => {
    const key = (e as CustomEvent).detail
    if (typeof key === 'string' && key.startsWith('panel:')) housePanel = key === 'panel:house'
  })
  // Observe overlay state only, with no input hooks or saved behaviour.
  const view = new MutationObserver(refresh)
  view.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true })
  for (const id of ['menu', 'sheet', 'cc-sheet', 'cam-panel']) {
    const el = document.getElementById(id)
    if (el) view.observe(el, { attributes: true, attributeFilter: ['hidden'], childList: flat && el === sheet })
  }
  document.addEventListener('visibilitychange', refresh)
  document.addEventListener('toggle', e => { if (e.target instanceof HTMLDialogElement) refresh() }, true)
  refresh()
  return {
    room: (place: RoomId | 'street') => arrive(place),
    area: (area: AreaId) => arrive(area === 'park' ? 'park' : ['duplex', 'mansion', 'penthouse', 'skyhouse'].includes(area) ? 'residence' : 'venue'),
    /** Existing optional Ask feature stays separate from the offline Help captions. */
    enableAsk: (openAsk: () => void) => {
      ask.hidden = false
      ask.onclick = () => { collapse(); openAsk() }
    },
  }
}
