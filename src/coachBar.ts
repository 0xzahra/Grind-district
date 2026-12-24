import { mentorIcon, mentorFigure } from './mentorAppearance.ts'
import { node } from './fieldExercise.ts'
import { speakGuide, voiceFor, isSpeaking } from './speech.ts'
import './coachBar.css'

// Only short, authored interface cues reach speech. We neither inspect fields
// nor use chat, answers or player information to choose words.
let muted = false
let active: (() => void) | null = null
const quiet = () => {
  try { return localStorage.getItem('gd.voices') === 'off' || localStorage.getItem('gd.lessonVoice') === 'off' }
  catch { return false }
}
const action = (name: string) => {
  const b = node('button', '', 'gd-coach-key')
  b.setAttribute('aria-label', name)
  b.title = name
  return b
}

// The initial remains behind the bundled portrait if it is still loading or unavailable.
export function mentorMark(button: HTMLButtonElement, detail: string) {
  button.classList.add('gd-guide-face')
  const portrait = node('span', 'Z', 'gd-coach-photo')
  portrait.setAttribute('aria-hidden', 'true')
  const photo = node('img')
  photo.alt = ''
  photo.onerror = () => photo.remove()
  photo.src = __STUDIO_TITLE__ ? mentorFigure : mentorIcon
  portrait.append(photo)
  const label = node('span', '', 'gd-coach-name')
  label.append(node('span', 'Zahra'), node('span', detail))
  button.append(portrait, label, node('i'))
}

export function coachBar(line: string, inline = false) {
  const bar = node('div', '', 'gd-coach')
  bar.setAttribute('role', 'region')
  bar.setAttribute('aria-label', 'Zahra, your guide')
  const row = node('div', '', 'gd-coach-row')
  const face = action('Show or hide Zahra’s advice')
  if (!inline) mentorMark(face, 'Your guide')
  face.setAttribute('aria-expanded', 'true')
  const listen = action('Replay Zahra’s voice')
  listen.classList.add('gd-listen')
  const mute = action('Mute guidance')
  const caption = node('div', line, 'gd-coach-copy')
  caption.setAttribute('role', 'status')
  const note = node('span', '', 'gd-coach-note')
  note.setAttribute('role', 'status')
  let current = line, speaking = false, pending = false, loading = false
  let stopAudio: (() => void) | undefined
  let disconnect: MutationObserver | undefined
  let delay = 0, notice = 0
  const paint = () => {
    const off = quiet()
    const canStop = speaking || pending
    listen.textContent = canStop ? 'Stop' : 'Listen'
    listen.setAttribute('aria-label', canStop ? 'Stop Zahra’s voice' : 'Replay Zahra’s voice')
    listen.title = listen.getAttribute('aria-label')!
    listen.disabled = off || muted
    mute.disabled = off
    mute.textContent = off || muted ? 'Unmute' : 'Mute'
    mute.title = off ? 'Turn on voices in Settings and lesson sound first' : muted ? 'Unmute guidance' : 'Mute guidance'
    mute.setAttribute('aria-label', mute.title)
    mute.setAttribute('aria-pressed', String(off || muted))
    note.textContent = off ? 'Check Voices in Settings and lesson sound to listen.' : loading ? 'Loading voice…' : ''
    bar.classList.toggle('gd-buffering', pending)
    bar.classList.toggle('gd-speaking', speaking)
  }
  const clearWait = () => {
    clearTimeout(delay)
    clearTimeout(notice)
    pending = loading = false
  }
  const dismiss = () => {
    if (active !== dismiss) return
    clearWait()
    active = null
    document.removeEventListener('visibilitychange', dismiss)
    window.removeEventListener('gd:voice', onVoice)
    disconnect?.disconnect()
    const stop = stopAudio
    stopAudio = undefined
    stop?.()
    speaking = false
    paint()
  }
  const onVoice = (event: Event) => {
    const { who, on } = (event as CustomEvent).detail
    if (who !== 'zahra' || !on) { dismiss(); return }
    clearWait()
    speaking = true
    paint()
  }
  const play = (explicit = false) => {
    paint()
    if (quiet() || muted || !bar.isConnected || document.hidden || bar.closest('[hidden], [inert]') || !bar.getClientRects().length) return
    if (!explicit && (!navigator.userActivation?.hasBeenActive || caption.hidden || (isSpeaking() && !active))) return
    if (voiceFor(current, { voice: 'zahra' }) === 'none') { note.textContent = 'Voice unavailable. You can still read the tip.'; return }
    active?.()
    active = dismiss
    pending = true
    paint()
    // Do not interrupt a lesson, another character or a newly opened desk on exit.
    stopAudio = speakGuide(current)
    window.addEventListener('gd:voice', onVoice)
    document.addEventListener('visibilitychange', dismiss)
    disconnect = new MutationObserver(() => {
      if (!bar.isConnected || bar.closest('[hidden], [inert]') || bar.closest('dialog:not([open])')) dismiss()
    })
    for (let el: HTMLElement | null = bar; el; el = el.parentElement) {
      disconnect.observe(el, { childList: true, attributes: true, attributeFilter: ['hidden', 'inert', 'open'] })
    }
    // Avoid flashing a status on fast connections. A slow clip can be stopped
    // immediately, and only the current cue can start or report a timeout.
    notice = window.setTimeout(() => {
      if (pending && active === dismiss) { loading = true; paint() }
    }, 1500)
    delay = window.setTimeout(() => {
      if (pending && active === dismiss) {
        dismiss()
        note.textContent = 'Audio unavailable. Tap Listen to retry.'
      }
    }, 30000)
  }
  face.onclick = () => {
    caption.hidden = !caption.hidden
    face.setAttribute('aria-expanded', String(!caption.hidden))
    if (caption.hidden) dismiss()
  }
  mute.onclick = () => {
    muted = !muted
    if (muted) active?.()
    else play(true)
    document.querySelectorAll('.gd-coach').forEach(el => el.dispatchEvent(new Event('gd:guide-mute')))
  }
  listen.onclick = () => speaking || pending ? dismiss() : play(true)
  if (!inline) row.append(face)
  row.append(listen, mute)
  if (inline) bar.append(caption, row, note)
  else bar.append(row, caption, note)
  bar.addEventListener('gd:guide-mute', paint)
  paint()
  return {
    bar, dismiss, play, paint,
    add: (child: HTMLElement) => listen.before(child),
    say(text: string, force = false) {
      const same = text === current
      current = text
      if (!same) caption.textContent = text
      if (force || !same) play()
    },
    // A newly mounted guide gets one greeting, not a running loop.
    welcome() { queueMicrotask(() => { if (bar.isConnected) play() }) },
  }
}
