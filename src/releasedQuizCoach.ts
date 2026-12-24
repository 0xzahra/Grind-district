import { mentorIcon, mentorFigure } from './mentorAppearance.ts'
import { lang, t } from './i18n.ts'
import { coachIcon } from './coachIcons.ts'
import { node } from './fieldExercise.ts'
import { speakLessonGuide as speakGuide, voiceForLesson as voiceFor, isSpeaking, speechBusy } from './speech.ts'
import './releasedQuizCoach.css'

// Only short, authored interface cues reach speech. We neither inspect fields
// nor use chat, answers or player information to choose words.
let muted = false, nextCoach = 0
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
  const chevron = node('i')
  chevron.setAttribute('aria-hidden','true')
  label.firstElementChild!.append(chevron)
  button.append(portrait, label)
}

export function coachBar(line: string, inline = false, localOnly = false, manual = false) {
  const bar = node('div', '', 'gd-coach')
  bar.setAttribute('role', 'region')
  bar.setAttribute('aria-label', 'Zahra, your guide')
  const row = node('div', '', 'gd-coach-row')
  const face = action('Zahra · guidance controls')
  const listen = action('Replay Zahra’s voice')
  listen.classList.add('gd-listen')
  const mute = action('Mute guidance')
  mute.classList.add('gd-coach-mute')
  const caption = node('span', line, 'gd-coach-copy')
  caption.id = 'gd-tip-' + ++nextCoach
  const transcript = node('span', '', 'gd-coach-announcement')
  if (inline) caption.setAttribute('role', 'status')
  transcript.setAttribute('role', 'status')
  // The face doubles as the disclosure. A short cue is readable even with
  // controls closed; opening it shows the full transcript and sound options.
  if (!inline) {
    mentorMark(face, 'Your guide')
    face.setAttribute('aria-expanded', 'false')
    face.setAttribute('aria-describedby', caption.id)
    mute.id = 'gd-voice-' + nextCoach
    face.setAttribute('aria-controls', mute.id)
  }
  const note = node('span', '', 'gd-coach-note')
  note.setAttribute('role', 'status')
  let current = line, speaking = false, pending = false, loading = false, reading = false
  let stopAudio: (() => void) | undefined
  let disconnect: MutationObserver | undefined
  let delay = 0, notice = 0
  const paint = () => {
    const off = quiet()
    const canStop = speaking || pending
    coachIcon(listen, canStop ? 'stop' : muted && mute.hidden ? 'quiet' : 'listen',
      canStop ? 'Stop Zahra’s voice' : muted && mute.hidden ? 'Unmute guidance' : 'Replay Zahra’s voice')
    listen.disabled = off || (muted && !mute.hidden)
    mute.disabled = off
    coachIcon(mute, off || muted ? 'quiet' : 'sound',
      off ? 'Turn on voices in Settings and lesson sound first' : muted ? 'Unmute guidance' : 'Mute guidance')
    mute.setAttribute('aria-pressed', String(off || muted))
    note.textContent = off ? 'Check Voices in Settings and lesson sound to listen.' : loading ? 'Loading voice…' : ''
    bar.classList.toggle('gd-buffering', pending)
    bar.classList.toggle('gd-speaking', speaking)
    bar.classList.toggle('gd-reading', reading && canStop)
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
    speaking = reading = false
    paint()
  }
  const onVoice = (event: Event) => {
    const { who, on } = (event as CustomEvent).detail
    if (who !== 'zahra' || !on) { dismiss(); return }
    clearWait()
    speaking = true
    paint()
  }
  const play = (explicit = false, read?: { text: string; language: string }, after?: () => void) => {
    paint()
    if (!bar.isConnected || document.hidden || bar.closest('[hidden], [inert]') || !bar.getClientRects().length) return
    if (quiet() || muted) {
      if (read) note.textContent = quiet() ? 'Check Voices in Settings and lesson sound to listen.' : 'Guidance is muted. Open Zahra’s controls to unmute.'
      return
    }
    if (!explicit && (!navigator.userActivation?.hasBeenActive || (isSpeaking() && !active))) return
    if (manual && (!explicit || (speechBusy() && !active))) return
    const text = read?.text ?? (lang() === 'ha' ? t(current) : current)
    const route = { localLang: read?.language ?? (localOnly ? 'en' : undefined) }
    if (voiceFor(text, { voice: 'zahra', ...route }) === 'none') {
      // A caption-only step must not keep reading this guide's previous step.
      dismiss()
      note.textContent = read ? 'Audio unavailable. You can still read the question and choices.' : 'Voice unavailable. You can still read the tip.'
      if (after) queueMicrotask(after)
      return
    }
    active?.()
    active = dismiss
    pending = true
    reading = !!read
    paint()
    // Do not interrupt a lesson, another character or a newly opened desk on exit.
    stopAudio = speakGuide(text, {
      ...route,
      completed: after ? () => queueMicrotask(after) : undefined,
      // A rejected recording may report immediately, before observation has
      // started. Defer cleanup; a cancelled older clip cannot close a new one.
      unavailable: () => queueMicrotask(() => {
        if (active !== dismiss || !pending) return
        dismiss()
        note.textContent = read ? 'Audio unavailable. You can still read the question and choices.' : 'Voice unavailable. You can still read the tip.'
        after?.()
      }),
    })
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
        note.textContent = 'Audio unavailable. Tap the sound wave to retry.'
        after?.()
      }
    }, __STUDIO_TITLE__ ? 10000 : 30000)
  }
  if (!inline) {
    const label = face.querySelector('.gd-coach-name')!
    const detail = label.lastElementChild as HTMLElement
    const fold = (open: boolean) => {
      face.setAttribute('aria-expanded', String(open))
      bar.classList.toggle('gd-coach-open',open)
      detail.hidden = mute.hidden = !open
      if (open) row.after(caption)
      else label.append(caption)
      paint()
    }
    face.onclick = () => fold(!!mute.hidden)
    bar.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || mute.hidden) return
      e.stopPropagation()
      e.preventDefault()
      fold(false)
      face.focus({preventScroll:true})
    })
    row.append(face)
    fold(false)
  }
  mute.onclick = () => {
    muted = !muted
    if (muted) active?.()
    else play(true)
    document.querySelectorAll('.gd-coach').forEach(el => el.dispatchEvent(new Event('gd:guide-mute')))
  }
  listen.onclick = () => speaking || pending ? dismiss() : muted ? mute.click() : play(true)
  row.append(listen, mute)
  if (inline) bar.append(caption, row, note)
  else bar.append(row, note, transcript)
  bar.addEventListener('gd:guide-mute', paint)
  paint()
  return {
    bar, dismiss, play, paint,
    add: (child: HTMLElement) => listen.before(child),
    read(text: string, language: string) {
      if (reading) dismiss()
      else play(true, {text, language})
    },
    say(text: string, force = false, answer?: { status: string }) {
      const same = text === current
      current = text
      if (answer) {
        caption.textContent = ''
        transcript.textContent = answer.status
      } else if (!same || !caption.textContent) caption.textContent = transcript.textContent = text
      if (manual) { if (!same) dismiss() }
      else if (force || !same) play()
    },
    // A newly mounted guide gets one greeting, not a running loop.
    welcome() { if (!manual) queueMicrotask(() => { if (bar.isConnected) play() }) },
  }
}
