// Keep grading and progression in the players. The audio key receives only
// authored display copy, never the correct index, a pick or typed information.
import { coachBar } from './releasedQuizCoach.ts'
import { coachCues } from './coachCues.ts'
import { questionLine } from './mentorLines.ts'
import { isEnglish, speechLang, t } from './i18n.ts'

type CompactQuizVoice = { host:HTMLElement; question:HTMLElement }
export function quizFeedback(root: HTMLElement, retry: boolean, prompt: string, choices: readonly string[], compact?:CompactQuizVoice) {
  const guide = coachBar(retry ? coachCues.check : coachCues.popQuiz, false, true)
  const bar = guide.bar
  bar.classList.add('st-quiz-guide')
  ;(compact?.host ?? root).append(bar)
  let audioNote:HTMLElement|undefined
  if (compact) {
    // The existing guide still drives the real audio. Its extra visual controls
    // and duplicate status are replaced by the one visible Hear quiz button.
    bar.setAttribute('aria-hidden','true')
    const row=bar.querySelector<HTMLElement>('.gd-coach-row')
    if(row)row.hidden=true
    audioNote=bar.querySelector<HTMLElement>('.gd-coach-note') ?? undefined
    if(audioNote)audioNote.hidden=true
  }
  const lifetime = new AbortController()
  const { signal } = lifetime
  let timer = 0, generation = 0
  const readKey = document.createElement('button')
  readKey.type = 'button'
  readKey.className = 'st-quiz-read'
  const readLabel = 'Read question and choices'
  const paintRead = () => {
    const reading = bar.classList.contains('gd-reading')
    readKey.textContent = reading ? 'Stop reading' : 'Hear quiz'
    readKey.setAttribute('aria-label', reading ? 'Stop reading the quiz' : readLabel)
  }
  paintRead()
  const activity = new MutationObserver(paintRead)
  activity.observe(bar, { attributes: true, attributeFilter: ['class'] })
  const read = () => {
    if (readKey.disabled || signal.aborted || !bar.isConnected) return
    const visible = { prompt: t(prompt), choices: choices.map(t) }
    const translated = visible.prompt !== prompt || visible.choices.some((text, i) => text !== choices[i])
    guide.read(questionLine(visible), !isEnglish() && translated ? speechLang() : 'en')
  }
  readKey.onclick = () => { if(audioNote)audioNote.hidden=false; generation++; read() }
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !bar.matches('.gd-buffering, .gd-speaking')) return
    generation++
    event.preventDefault()
    event.stopPropagation()
    guide.dismiss()
  }, {capture:true,signal})

  // A pointer press or keyboard focus is earlier than click. Silence even a
  // still-loading introduction as soon as the player starts to answer.
  function quiet(event: Event) {
    // Finishing a scored response is different from the welcome: pressing or
    // focusing navigation during the handoff must not cut off the result.
    if(timer)return
    if(event.type==='focusin'&&event.target===compact?.question)return
    if (event.target instanceof Node && !bar.contains(event.target) && !readKey.contains(event.target)) { generation++; guide.dismiss() }
  }
  root.addEventListener('pointerdown', quiet, {capture:true,signal})
  root.addEventListener('focusin', quiet, {capture:true,signal})
  // A question stops the clip clock in both players. Run exactly one welcome
  // then its authored question and choices, without waiting for an extra tap.
  // A retry omits the welcome. A hidden or replaced quiz never starts a line.
  const initial = generation
  queueMicrotask(() => {
    if (initial !== generation || signal.aborted || !bar.isConnected) return
    const next = () => {
      if (initial === generation && !signal.aborted && !document.hidden && !readKey.disabled) read()
    }
    if (!retry) guide.play(false, undefined, next)
    else if (navigator.userActivation?.hasBeenActive) next()
  })

  function stop() {
    generation++
    lifetime.abort()
    clearTimeout(timer)
    activity.disconnect()
    guide.dismiss()
  }

  function announce(text: string, status = '') {
    generation++
    guide.dismiss()
    // Keep one visible result beside the answer. Guided lessons already set
    // a live region there; other lessons use the guide's pre-existing region.
    guide.say(text, true, { status })
  }
  function resume(next: () => void, minimum: number) {
    const deadline = performance.now() + 5500
    function settle() {
      if (signal.aborted || !bar.isConnected) return
      if (document.hidden) {
        document.addEventListener('visibilitychange', settle, { once: true, signal })
        return
      }
      if (performance.now() < deadline && bar.matches('.gd-buffering, .gd-speaking')) {
        timer = window.setTimeout(settle, 80)
        return
      }
      stop()
      next()
    }
    timer = window.setTimeout(settle, minimum)
  }

  function result(choice: HTMLButtonElement, correct: boolean, solved: number, total: number, next: () => void) {
    if (signal.aborted || timer || !bar.isConnected) return
    root.querySelectorAll<HTMLButtonElement>('.st-panel button, .st-foot button').forEach(b => b.disabled = true)
    choice.classList.add(correct ? 'st-go' : 'st-missed')
    const line = correct ? coachCues.correct : coachCues.rewatch
    // Keep the result beside the tapped option even if the portrait has
    // scrolled off a small phone. Announce the same text via an existing
    // live region, so assistive tech can hear this newly inserted result.
    const reward = document.createElement('div')
    reward.className = 'st-reward'
    const result = correct ? line : 'Not quite. Watch again, then retry.'
    const progress = correct ? solved + ' / ' + total + ' decisions solved' : ''
    reward.textContent = result
    if (progress) {
      const count = document.createElement('span')
      count.textContent = progress
      reward.append(count)
    }
    choice.after(reward)
    announce(line, progress ? result + ' ' + progress : result)
    reward.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    // Show the outcome even with sound off. Allow a real recording to finish,
    // but never strand the learner if playback stalls or the OS loses an event.
    resume(next, correct ? 950 : 1450)
  }
  return { result, stop, readKey, announce, resume, audioNote }
}
