import { node } from './fieldExercise.ts'
import { voicesOn, speechBusy } from './speech.ts'
import { rehearsals, type Rehearsal } from './speakingRehearsalScenes.ts'
import './speakingRehearsal.css'

type Mode = 'quiet' | 'speak' | 'write'
const iconPath = {
  note: 'M4 10v4m4-7v10m4-13v16m4-12v8m4-6v4',
  room: 'M8 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4ZM7 8h10M7 12h7',
  interview: 'M12 12a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm-7 8a7 7 0 0 1 14 0',
  panel: 'M12 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm-5 8a5 5 0 0 1 10 0M7 6a2.7 2.7 0 0 0 0 5m10-5a2.7 2.7 0 0 1 0 5M3 18a4 4 0 0 1 3-4m15 4a4 4 0 0 0-3-4',
  voice: 'M3 9h4l5-5v16l-5-5H3Zm12-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16',
  back: 'M14.5 6 8 12l6.5 6',
} as const
function icon(id: keyof typeof iconPath) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  const p = document.createElementNS(ns, 'path')
  p.setAttribute('d', iconPath[id])
  p.setAttribute('fill', 'none')
  p.setAttribute('stroke', 'currentColor')
  p.setAttribute('stroke-width', '1.7')
  p.setAttribute('stroke-linejoin', 'round')
  p.setAttribute('stroke-linecap', 'round')
  svg.append(p)
  return svg
}
function btn(copy: string, fn: () => void, style = 'sr-key') {
  const key = node('button', copy, style)
  key.onclick = fn
  return key
}

function localEnglish(): SpeechSynthesisVoice | undefined {
  try { return speechSynthesis.getVoices().find(v => v.localService === true && /^en(?:[-_]|$)/i.test(v.lang)) }
  catch { return undefined }
}

/** Nested in Human interactions. An entirely local synthesis or text-only
 *  scene. Offers neither a microphone nor a way to send player input. */
export function openSpeakingRehearsal(owner: HTMLDialogElement, opener: HTMLElement) {
  if (owner.querySelector('dialog.gd-rehearsal[open]')) return
  const room = node('dialog', '', 'gd-rehearsal')
  room.lang = 'en'
  room.dir = 'ltr'
  room.translate = false
  room.setAttribute('aria-label', 'Private speaking room')
  room.addEventListener('keydown', event => event.stopPropagation())
  const head = node('div', '', 'sr-head')
  const title = node('div')
  title.append(node('small', 'Human interactions'), node('strong', 'Private speaking room'))
  const close = btn('Close', closeRoom)
  close.setAttribute('aria-label', 'Close private speaking room')
  head.append(title, close)
  const view = node('section', '', 'sr-view')
  const foot = node('footer', '', 'sr-foot')
  const mentor = node('aside', '', 'sr-coach')
  mentor.setAttribute('aria-label','Zahra’s guidance')
  const portrait = node('img')
  portrait.alt = ''; portrait.src='/notify/zahra-icon.png'
  const guidance = node('span')
  guidance.setAttribute('aria-live','polite')
  mentor.append(portrait, guidance)
  room.append(head, view, mentor, foot)

  let scene: Rehearsal | null = null, turn = 0, mode: Mode = 'quiet', result = false
  let hintOpen = false, starterChoice: number | null = null
  function resetHint() { hintOpen = false; starterChoice = null }
  let draft: HTMLTextAreaElement | null = null
  let spoken: SpeechSynthesisUtterance | null = null, stopAfter = 0, stopNotice: (() => void) | null = null
  function forgetDraft() {
    // The DOM control is the only memory for a draft. Never read its value
    // or subscribe to input events. Replace the control rather than retain it.
    if (!draft) return
    draft.value = ''
    draft.remove()
    draft = null
  }
  function stopVoice() {
    clearTimeout(stopAfter)
    if (spoken) {
      spoken.onend = spoken.onerror = spoken.onstart = null
      // Don't cancel a different game panel that has since taken the voice.
      if (!speechBusy()) try { speechSynthesis.cancel() } catch { /* text is still visible */ }
      spoken = null
    }
    const reset = stopNotice
    stopNotice = null
    reset?.()
  }
  function voiceKey(line: string) {
    // Only this authored constant enters synthesis. No typed or spoken player content.
    const key = btn('', () => {
      if (spoken) { stopVoice(); return }
      const installed = localEnglish()
      if (!installed || !voicesOn() || document.hidden || !room.open) { paint(); return }
      if (speechBusy()) { note.textContent = 'Another game voice is playing. Read along, or try this prompt again in a moment.'; return }
      try {
        const utterance = new SpeechSynthesisUtterance(line)
        utterance.voice = installed
        utterance.lang = installed.lang
        utterance.rate = 0.92
        spoken = utterance
        key.setAttribute('aria-label', 'Stop prompt audio')
        key.title = 'Stop prompt audio'
        key.dataset.speaking = 'yes'
        note.textContent = 'Starting device voice…'
        stopNotice = paint
        utterance.onstart = () => { if (spoken === utterance) note.textContent = 'Playing on this device.' }
        utterance.onend = () => { if (spoken === utterance) stopVoice() }
        utterance.onerror = () => { if (spoken === utterance) { stopVoice(); note.textContent = 'Couldn’t play the prompt. You can still read it.' } }
        stopAfter = window.setTimeout(() => {
          if (spoken === utterance) { stopVoice(); note.textContent = 'Audio stopped. The prompt is still here to read.' }
        }, 16000)
        speechSynthesis.speak(utterance)
      } catch {
        stopVoice()
        note.textContent = 'Couldn’t play the prompt. You can still read it.'
      }
    }, 'sr-key sr-sound')
    key.append(icon('voice'))
    const note = node('small', '', 'sr-voice-note')
    note.setAttribute('role', 'status')
    function paint() {
      const available = !!localEnglish() && voicesOn()
      key.hidden = !available
      key.removeAttribute('data-speaking')
      key.setAttribute('aria-label', 'Hear NPC prompt')
      key.title = 'Hear NPC prompt'
      note.textContent = available ? '' : 'Read the prompt. Optional audio needs an installed English voice and game voices on.'
    }
    const refresh = () => { if (!spoken) paint() }
    try { speechSynthesis.addEventListener('voiceschanged', refresh) } catch { /* always offer text */ }
    paint()
    return { key, note, dispose: () => { try { speechSynthesis.removeEventListener('voiceschanged', refresh) } catch { /* */ } } }
  }
  let disposeVoiceKey: (() => void) | undefined
  function heading(text: string) {
    const h = node('h2', text, 'sr-title')
    h.tabIndex = -1
    return h
  }
  function render(focus?: string) {
    disposeVoiceKey?.()
    disposeVoiceKey = undefined
    forgetDraft()
    stopVoice()
    view.replaceChildren()
    foot.replaceChildren()
    let target: HTMLElement
    if (!scene) {
      guidance.textContent = 'Zahra: Choose an interview or audio room. You can pass any turn.'
      const hero = node('div', '', 'sr-cover')
      const tagline = node('small', 'Private rehearsal')
      const words = heading('Practise one thing you want to say.')
      const intro = node('p', 'Just you and a game character. Listen, say a line out loud, or plan in writing. Nothing is recorded.')
      hero.append(tagline, words, intro)
      const cards = node('div', '', 'sr-cards')
      for (const exercise of rehearsals) {
        const key = btn('', () => { scene = exercise; turn = 0; mode = 'quiet'; result = false; resetHint(); render() }, 'sr-choice')
        const mark = node('span'); mark.append(icon(exercise.id))
        const text = node('span')
        text.append(node('strong', exercise.title), node('small', exercise.brief))
        key.append(mark, text)
        cards.append(key)
      }
      view.append(hero, cards)
      foot.append(node('small', 'No mic, no calls, no timer, no grades.'))
      target = words
    } else if (result) {
      guidance.textContent = 'Zahra: Pick one line you would want to use in a real conversation.'
      const reflection = heading('Keep one useful line.')
      view.append(node('small', scene.title, 'sr-eyebrow'), reflection, node('p', scene.takeaway),
        node('p', 'The rehearsal didn’t listen to or read your answers. No draft was kept.', 'sr-muted'))
      foot.append(btn('Choose another scene', () => { scene = null; render() }),
        btn('Try this scene again', () => { turn = 0; mode = 'quiet'; result = false; resetHint(); render() }, 'sr-key sr-primary'))
      target = reflection
    } else {
      const line = scene.turns[turn]!
      guidance.textContent = 'Zahra: '+line.nudge
      const crumb = node('div', '', 'sr-crumb')
      const back = btn('Scenes', () => { scene = null; render() }, 'sr-key sr-back')
      back.prepend(icon('back'))
      crumb.append(back, node('small', scene.title + ' · ' + (turn + 1) + ' / 2'))
      const card = node('div', '', 'sr-prompt')
      card.dataset.scene = scene.id
      const face = node('span', line.who[0], 'sr-face')
      face.setAttribute('aria-hidden', 'true')
      const caption = node('div')
      const words = heading('“' + line.line + '”')
      caption.append(node('small', line.who + ' · ' + line.role, 'sr-eyebrow'), words)
      const audio = voiceKey(line.line)
      disposeVoiceKey = audio.dispose
      card.append(face, caption, audio.key)
      const pause = node('details', '', 'sr-pause')
      pause.open = hintOpen
      const hint = node('p', 'Take your time. Try a starter below, or use your own words.')
      const starters = node('div', '', 'sr-starters')
      const starter = node('p', starterChoice === null ? '' : 'Try saying: “' + line.starters[starterChoice] + '”', 'sr-starter')
      starter.setAttribute('role', 'status')
      for (const [i, text] of line.starters.entries()) {
        const suggest = btn(text, () => {
          starterChoice = i
          starter.textContent = 'Try saying: “' + text + '”'
          starters.querySelectorAll('button').forEach((key, k) => key.setAttribute('aria-pressed', String(k === i)))
        }, 'sr-key sr-text-choice')
        suggest.setAttribute('aria-pressed',String(starterChoice === i))
        starters.append(suggest)
      }
      pause.append(node('summary', 'Need a moment?'), hint, starters, starter)
      // Quiet by default. Opening support also stops any optional audio.
      pause.addEventListener('toggle', () => {
        if (!pause.isConnected) return
        hintOpen = pause.open
        if (hintOpen) stopVoice()
      })
      const ways = node('div', '', 'sr-modes')
      ways.setAttribute('role', 'group')
      ways.setAttribute('aria-label', 'How to practise')
      const speak = btn('Speak out loud', () => { mode = mode === 'speak' ? 'quiet' : 'speak'; render('speak') })
      speak.dataset.srMode = 'speak'
      speak.setAttribute('aria-pressed', String(mode === 'speak'))
      const type = btn('Type privately', () => { mode = mode === 'write' ? 'quiet' : 'write'; render('write') })
      type.dataset.srMode = 'write'
      type.setAttribute('aria-pressed', String(mode === 'write'))
      ways.append(speak, type)
      view.append(crumb, card, audio.note, pause, ways)
      if (mode === 'speak') {
        view.append(node('p', 'Say it out loud when ready, or just think it through. Your microphone stays off; this character can’t hear you.', 'sr-mode-note'))
      } else if (mode === 'write') {
        const label = node('label', 'Private notes', 'sr-write')
        draft = node('textarea')
        draft.rows = 3
        draft.maxLength = 700
        draft.placeholder = 'A few words are enough.'
        draft.autocomplete = 'off'
        draft.spellcheck = false
        draft.setAttribute('autocorrect', 'off')
        draft.setAttribute('autocapitalize', 'off')
        draft.setAttribute('aria-describedby', 'gd-speaking-notes-private')
        draft.translate = false
        const note = node('small', 'Only in this box. Cleared when you change mode, move on or leave.', 'sr-muted')
        note.id = 'gd-speaking-notes-private'
        label.append(draft, note)
        view.append(label)
      }
      const advance = () => {
        if (turn) result = true
        else turn++
        mode = 'quiet'
        resetHint()
        render()
      }
      foot.append(btn('Pass', advance), btn(turn ? 'Finish practice' : 'Next prompt', advance, 'sr-key sr-primary'))
      target = focus === 'speak' ? speak : focus === 'write' ? type : words
    }
    if (focus) target.focus()
    else { view.scrollTop = 0; target.focus({ preventScroll: true }) }
  }

  const visible = () => { if (document.hidden) stopVoice() }
  function closeRoom() {
    forgetDraft()
    stopVoice()
    if (room.open) room.close()
  }
  // Cancel fires before the browser hides the dialog. Do not leave a draft
  // waiting for the asynchronous close event between Escape and disposal.
  room.addEventListener('cancel', event => { event.preventDefault(); closeRoom() })
  const leavePage = closeRoom
  const parentClose = closeRoom
  document.addEventListener('visibilitychange', visible)
  window.addEventListener('pagehide', leavePage)
  owner.addEventListener('close', parentClose)
  room.onclose = () => {
    forgetDraft()
    stopVoice()
    disposeVoiceKey?.()
    document.removeEventListener('visibilitychange', visible)
    window.removeEventListener('pagehide', leavePage)
    owner.removeEventListener('close', parentClose)
    room.remove()
    if (owner.open && opener.isConnected) opener.focus({ preventScroll: true })
  }
  owner.append(room)
  room.showModal()
  render()
}
