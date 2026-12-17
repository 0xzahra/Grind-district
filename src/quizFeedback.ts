// The players keep their own grading, anchors and progression. This presenter
// hears only the outcome, never a question, answer, account or typed value.
import { coachBar } from './coachBar.ts'
import { coachCues } from './coachCues.ts'

export function quizFeedback(root: HTMLElement, retry: boolean) {
  const guide = coachBar(retry ? coachCues.check : coachCues.popQuiz)
  const bar = guide.bar
  bar.classList.add('st-quiz-guide')
  root.append(bar)
  const lifetime = new AbortController()
  const { signal } = lifetime
  let timer = 0

  // A pointer press or keyboard focus is earlier than click. Silence even a
  // still-loading introduction as soon as the player starts to answer.
  function quiet(event: Event) {
    if (event.target instanceof Node && !bar.contains(event.target)) guide.dismiss()
  }
  root.addEventListener('pointerdown', quiet, {capture:true,signal})
  root.addEventListener('focusin', quiet, {capture:true,signal})
  if (!retry) guide.play()

  function stop() {
    lifetime.abort()
    clearTimeout(timer)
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
  return { result, stop }
}
