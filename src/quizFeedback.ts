// Keep grading and progression in the players. The audio key receives only
// authored display copy, never the correct index, a pick or typed information.
import { coachBar } from './coachBar.ts'
import { coachCues } from './coachCues.ts'
import { questionLine } from './mentorLines.ts'
import { isEnglish, speechLang, t } from './i18n.ts'

export function quizFeedback(root: HTMLElement, retry: boolean, prompt: string, choices: readonly string[], autoplay = true) {
  const guide = coachBar(retry ? coachCues.check : coachCues.popQuiz, false, true)
  const bar = guide.bar
  bar.classList.add('st-quiz-guide')
  root.append(bar)
  const lifetime = new AbortController()
  const { signal } = lifetime
  let timer = 0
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
  readKey.onclick = () => {
    if (readKey.disabled) return
    const visible = { prompt: t(prompt), choices: choices.map(t) }
    const translated = visible.prompt !== prompt || visible.choices.some((text, i) => text !== choices[i])
    guide.read(questionLine(visible), !isEnglish() && translated ? speechLang() : 'en')
  }
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !bar.classList.contains('gd-reading')) return
    event.preventDefault()
    event.stopPropagation()
    guide.dismiss()
  }, {capture:true,signal})

  // A pointer press or keyboard focus is earlier than click. Silence even a
  // still-loading introduction as soon as the player starts to answer.
  function quiet(event: Event) {
    if (event.target instanceof Node && !bar.contains(event.target) && !readKey.contains(event.target)) guide.dismiss()
  }
  root.addEventListener('pointerdown', quiet, {capture:true,signal})
  root.addEventListener('focusin', quiet, {capture:true,signal})
  if (!retry && autoplay) guide.play()

  function stop() {
    lifetime.abort()
    clearTimeout(timer)
    activity.disconnect()
    guide.dismiss()
  }

  function result(choice: HTMLButtonElement, correct: boolean, solved: number, total: number, next: () => void) {
    if (signal.aborted || timer || !bar.isConnected) return
    root.querySelectorAll<HTMLButtonElement>('.st-panel button, .st-foot button').forEach(b => b.disabled = true)
    choice.classList.add(correct ? 'st-go' : 'st-missed')
    const line = correct ? coachCues.correct : coachCues.rewatch
    // Keep the result beside the tapped option even if the portrait has
    // scrolled off a small phone. The guide already has a live transcript.
    const reward = document.createElement('div')
    reward.className = 'st-reward'
    reward.textContent = correct ? line : 'Not quite. Watch again, then retry.'
    if (correct) {
      const count = document.createElement('span')
      count.textContent = solved + ' / ' + total + ' decisions solved'
      reward.append(count)
    }
    choice.after(reward)
    reward.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    guide.say(line)
    // Show the outcome even with sound off. Allow a real recording to finish,
    // but never strand the learner if playback stalls or the OS loses an event.
    const deadline = performance.now() + 4000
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
    timer = window.setTimeout(settle, correct ? 950 : 1450)
  }
  return { result, stop, readKey, silence: () => guide.dismiss() }
}
