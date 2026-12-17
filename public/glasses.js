/** A standalone, in-memory practice. No device input beyond keys/touch, no network or player account. */
(() => {
  'use strict'
  const lessons = [
    {
      title: 'Recovery words',
      story: 'A support message asks for your wallet’s 12 recovery words.',
      options: ['Share the words', 'Close the message'],
      right: 1,
      lesson: 'Recovery words can give someone control of your wallet. Real support does not need them.',
    },
    {
      title: 'The payment receipt',
      story: 'A buyer sends a receipt, but your own account shows no payment.',
      options: ['Check your account directly', 'Release the item now'],
      right: 0,
      lesson: 'A receipt does not prove the payment arrived. Check your own account before releasing an item.',
    },
    {
      title: 'A last-minute reward',
      story: 'A group chat says you have two minutes to claim a reward using its new link.',
      options: ['Follow the chat link', 'Open the official site yourself'],
      right: 1,
      lesson: 'Urgency is a reason to pause. Look up the announcement through a source you already trust.',
    },
  ]
  const scene = document.getElementById('practice')
  if (!scene) return
  let step = 0
  let score = 0
  const item = (tag, value, className = '') => {
    const n = document.createElement(tag)
    n.className = className
    n.textContent = value
    return n
  }
  const action = (label, run, kind = '') => {
    const b = item('button', label, kind)
    b.type = 'button'
    b.addEventListener('click', run)
    return b
  }
  const exit = () => action('Stop practice', start, 'exit')
  function view(label, heading, message, buttons, prompt = '', warning = false) {
    const intro = item('p', label, warning ? 'kicker warning' : 'kicker')
    intro.id = 'practice-stage'
    const title = item('h1', heading)
    const body = item('p', message, 'lede')
    body.id = 'practice-context'
    const actions = document.createElement('div')
    actions.className = 'actions'
    actions.append(...buttons)
    scene.replaceChildren(intro, title, body)
    if (prompt) scene.append(item('p', prompt, 'question'))
    scene.append(actions)
    buttons[0].setAttribute('aria-describedby', intro.id + ' ' + body.id)
    if (prompt && buttons.length > 2) buttons[1].setAttribute('aria-describedby', intro.id + ' ' + body.id)
    buttons[0].focus({ preventScroll: true })
  }
  function start() {
    step = 0
    score = 0
    view('3 practice decisions', 'Scam check', 'Spot the warning sign before you act. All examples are fictional.', [
      action('Start practice', decision, 'primary'),
    ], 'No sign-in. Nothing is saved.')
  }
  function decision() {
    const c = lessons[step]
    view(`Decision ${step + 1} of ${lessons.length}`, c.title, c.story, [
      ...c.options.map((s, i) => action(s, () => feedback(i === c.right))),
      exit(),
    ], 'What would you do first?')
  }
  function feedback(safe) {
    const c = lessons[step]
    if (safe) score++
    const last = step + 1 === lessons.length
    view(safe ? 'Safer choice' : 'Pause and check', c.title, c.lesson, [
      action(last ? 'See result' : 'Next decision', () => { step++; if (last) finish(); else decision() }, 'primary'),
      exit(),
    ], '', !safe)
  }
  function finish() {
    view('Practice finished', `${score} of ${lessons.length} safer choices`, 'Pause, verify through a trusted source, and keep recovery words to yourself.', [
      action('Practice again', start, 'primary'),
    ], 'Practice only. No reward or saved record.')
  }
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const buttons = [...scene.querySelectorAll('button')]
    const active = buttons.indexOf(document.activeElement)
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key) && buttons.length) {
      event.preventDefault()
      const delta = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1
      buttons[active < 0 ? 0 : (active + delta + buttons.length) % buttons.length].focus({ preventScroll: true })
    } else if (event.key === 'Enter' && buttons.length) {
      // Use native focused button activation for Enter; recover focus when opening from a device launcher.
      if (event.repeat) event.preventDefault()
      else if (active < 0) { event.preventDefault(); buttons[0].click() }
    } else if (event.key === 'Escape' && buttons.length > 1) {
      event.preventDefault()
      start()
    }
  })
  start()
})()
