import { t } from './i18n.ts'
import type { RoomId } from './interiors.ts'
import { directions, places, type Place } from './cityCues.ts'
import type { AreaId } from './homes.ts'
import { scenePlaying } from './music.ts'
import { speakGuide, speechBusy, voiceFor, voicesOn } from './speech.ts'
import './cityMentor.css'

// Only the current, authored destination is used. No field contents, answers,
// messages, positions, player identifiers or visit history enter this guide.
const paths = {
  voice: 'M11 5 6 9H3v6h3l5 4zM15 9q3 3 0 6m3-9q6 6 0 12',
  next: 'M5 12h14m-6-6 6 6-6 6',
  ask: 'M4 4h16v12H9l-5 4zM10 9a2 2 0 1 1 3 1.7q-1 .4-1 1M12 14h.01',
  close: 'M6 6l12 12M18 6 6 18',
  metas: 'M3 17l5-5 4 3 8-8m-5 0h5v5',
}
function icon(name: keyof typeof paths, label: string) {
  const b = document.createElement('button')
  b.type = 'button'
  b.title = t(label)
  b.setAttribute('aria-label', b.title)
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`
  return b
}
export function cityMentor(flat = false) {
  const face = document.querySelector<HTMLButtonElement>('#ask-zahra')!
  const sheet = document.getElementById('sheet')!
  const anchor = document.querySelector<HTMLElement>('#nav .cc-heading')!
  const panel = document.createElement('section')
  panel.id = 'city-mentor'
  panel.setAttribute('aria-label', t('Zahra, your city guide'))
  panel.hidden = true
  const title = document.createElement('strong')
  const caption = document.createElement('p')
  caption.setAttribute('role', 'status')
  const note = document.createElement('small')
  note.setAttribute('role', 'status')
  const bar = document.createElement('div')
  const speaker = icon('voice', flat ? 'Read this tip aloud' : 'Speak on room changes')
  const next = icon('next', 'Another tip')
  const ask = icon('ask', 'Ask Zahra about Web3')
  const close = icon('close', 'Close guide')
  ask.hidden = true
  bar.append(speaker, next, ask, close)
  panel.append(title, caption, bar, note)
  face.classList.add('gd-city-face')
  face.title = t('Zahra · Mentor')
  face.setAttribute('aria-label', face.title)
  face.setAttribute('aria-controls', panel.id)
  face.setAttribute('aria-expanded', 'false')
  face.querySelector('.azh-tag')!.textContent = t('Mentor')
  if (flat) anchor.append(face)
  face.after(panel)
  const metas = flat ? null : icon('metas', 'Web3 Metas')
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
  let tip = 0, playOnArrival = false, inHousePanel = false
  let pending = 0, timer = 0, loading = 0, stopCue: (() => void) | undefined
  const quietPlace = (place: Place) => place === 'park' || place === 'mosque' || place === 'barakah'
  const quiet = () => {
    try { return !voicesOn() || localStorage.getItem('gd.lessonVoice') === 'off' }
    catch { return true }
  }
  const blocked = () => document.hidden || !document.getElementById('menu')?.hidden
    || (!flat && !document.body.classList.contains('rail-shut'))
    || (!sheet.hidden && !inHousePanel)
    || document.body.matches('.cc-sheet-on,.mentor-on,.selfie-mode,.drone-mode,.glass-mode,.riding,.on-metro,.online-open,.car-drive,.cab-ride')
    || !!document.querySelector('dialog[open],#gd-modal,.studio,.wallet-dlg:not([hidden]),.gdesk,#sk-bar,#cam-panel:not([hidden])')

  const lines = () => {
    const extra = flat ? [directions.map] : [
      document.body.classList.contains('touch') ? directions.touch : directions.desktop,
      room === 'street' ? directions.home : directions.learn,
    ]
    return [places[room][1], ...extra]
  }
  const paint = () => {
    title.textContent = 'Zahra · ' + t(places[room][0]) + '  ' + (tip + 1) + '/' + lines().length
    caption.textContent = t(lines()[tip]!)
    const quietHere = quietPlace(room)
    speaker.hidden = quietHere
    const active = !quietHere && (playOnArrival || !!stopCue)
    speaker.setAttribute('aria-pressed', String(active))
    speaker.title = t(active ? 'Stop voice guidance' : flat ? 'Read this tip aloud' : 'Speak on room changes')
    speaker.setAttribute('aria-label', speaker.title)
    note.textContent = quietHere ? t('This is a quiet space. You can read the tip here.')
      : !flat && playOnArrival ? t('Voice guide on · tap the speaker to mute') : ''
  }
  const stop = () => {
    clearTimeout(pending)
    clearTimeout(timer)
    clearTimeout(loading)
    face.classList.remove('gd-city-speaking')
    const cancel = stopCue
    stopCue = undefined
    cancel?.()
  }
  const collapse = () => {
    stop()
    panel.hidden = true
    face.setAttribute('aria-expanded', 'false')
  }
  const open = () => {
    if (blocked()) return
    paint()
    panel.hidden = false
    face.setAttribute('aria-expanded', 'true')
  }
  const read = () => {
    if (blocked() || panel.hidden || !face.getClientRects().length) return
    const text = t(lines()[tip]!)
    if (quiet() || quietPlace(room)) {
      playOnArrival = false
      paint()
      note.textContent = t(quietPlace(room) ? 'This is a quiet space. You can read the tip here.' : 'Text only while voices are off or in a quiet room.')
    } else if (scenePlaying() || speechBusy()) {
      note.textContent = t('I’ll wait. Tap again after the other voice finishes.')
    } else if (voiceFor(text, { voice: 'zahra' }) === 'none') {
      note.textContent = t('No voice available here. You can still read the tip.')
    } else {
      playOnArrival = !flat
      stopCue = speakGuide(text)
      paint()
      // A slow first 3D frame can defer even a cached clip. Match the bounded
      // lesson wait; dismissal or a new panel still cancels immediately.
      loading = window.setTimeout(() => { note.textContent = t('Loading voice…') }, 1500)
      timer = window.setTimeout(() => {
        playOnArrival = false
        stop(); paint()
        note.textContent = t('Audio didn’t start. Tap the speaker to retry.')
      }, 30000)
    }
  }
  window.addEventListener('gd:voice', (event) => {
    if (!stopCue) return
    const { on, who } = (event as CustomEvent).detail
    clearTimeout(timer)
    clearTimeout(loading)
    if (on && who === 'zahra') {
      paint()
      face.classList.add('gd-city-speaking')
      timer = window.setTimeout(() => { stop(); paint() }, 25000)
    } else {
      stopCue = undefined
      face.classList.remove('gd-city-speaking')
      paint()
    }
  })
  const arrive = (place: Place) => {
    if (room === place) return
    collapse()
    room = place
    tip = 0
    if (!playOnArrival || quietPlace(place)) return
    // Opt-in for this visit only. Never queue a line behind dialogue or a lesson.
    pending = window.setTimeout(() => {
      if (blocked() || quiet() || scenePlaying() || speechBusy()) return
      open(); read()
    }, 1200)
  }
  const refresh = () => {
    if (flat) {
      const head = inHousePanel && !sheet.hidden ? sheet.querySelector('.sheet-head') : null
      if (!head) inHousePanel = false
      const host = head || anchor
      if (host !== face.parentElement) { host.append(face, panel); arrive(head ? 'door' : 'map') }
    }
    const away = blocked()
    if (away) collapse()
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
  face.onclick = (e) => {
    e.stopPropagation()
    if (panel.hidden) open()
    else { playOnArrival = false; collapse() }
  }
  close.onclick = () => { playOnArrival = false; collapse(); face.focus({ preventScroll: true }) }
  speaker.onclick = () => {
    if (stopCue || playOnArrival) { playOnArrival = false; stop(); paint() }
    else read()
  }
  next.onclick = () => {
    stop()
    tip = (tip + 1) % lines().length
    paint()
    if (playOnArrival) read()
  }
  if (!flat) {
    // Keep the existing optional question service separate from local guidance.
    void import('./askZahra.ts').then(m => m.askZahraOn()).then(on => { ask.hidden = !on }).catch(() => {})
    ask.onclick = () => { collapse(); void import('./askZahra.ts').then(m => m.openAskZahra()) }
  }
  // Watch only overlay visibility, not chat, controls, text or form changes.
  const view = new MutationObserver(refresh)
  view.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true })
  for (const id of ['menu', 'sheet', 'cc-sheet', 'cam-panel']) {
    const el = document.getElementById(id)
    if (el) view.observe(el, { attributes: true, attributeFilter: ['hidden'], childList: flat && el === sheet })
  }
  document.addEventListener('visibilitychange', refresh)
  document.addEventListener('toggle', (e) => { if (e.target instanceof HTMLDialogElement) refresh() }, true)
  if (flat) window.addEventListener('gd:did', e => {
    const panelKey = (e as CustomEvent).detail
    if (typeof panelKey === 'string' && panelKey.startsWith('panel:')) inHousePanel = panelKey === 'panel:house'
  })
  refresh()
  return {
    room: (place: RoomId | 'street') => arrive(place),
    area: (area: AreaId) => arrive(area === 'park' ? 'park' : ['duplex', 'mansion', 'penthouse', 'skyhouse'].includes(area) ? 'residence' : 'venue'),
  }
}
