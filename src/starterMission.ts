// The existing Internet course, presented as a small playable city problem.
// The controller still grades and saves the canonical course. No new rewards.
import type { Course } from './courses.ts'
import type { Film } from './studio.ts'
import './starterMission.css'

type Options = {
  course: Course
  film: Film
  back: () => void
  backLabel?: string
  watch: () => void
  track: (index: number) => void
  finish: (picks: number[], missed: Set<number>) => void
}

const scenes = [
  { name: 'Find the server', story: 'McGrind’s ordering page is blank. A customer wants lunch, but the tablet still needs to request the menu.', icon: '01', consequence: 'Request delivered to the menu server.' },
  { name: 'Get the reply', story: 'The server has the menu. Now send it back across the network so the tablet can put the page together.', icon: '02', consequence: 'Packets received. The tablet reassembles the menu.' },
  { name: 'Connect the network', story: 'The tablet and the café server use different networks. What makes the exchange possible?', icon: '03', consequence: 'The shared rules worked. The menu opens!' },
]

function element<K extends keyof HTMLElementTagNameMap>(tag: K, css = '', text = '') {
  const el = document.createElement(tag)
  el.className = css
  el.textContent = text
  return el
}
function button(label: string, action: () => void, css = '') {
  const el = element('button', css, label)
  el.type = 'button'
  el.onclick = action
  return el
}

/** Keep the original course/film accessible and grade only canonical decisions. */
export function starterMission(o: Options): HTMLElement {
  const root = element('section', 'gd-starter-mission')
  root.setAttribute('aria-label', 'Campus mission: Restore the ordering page')
  const nav = element('nav', 'sm-nav')
  nav.setAttribute('aria-label', 'Lesson options')
  nav.append(button(o.backLabel ?? '‹ Lobby', o.back), button('Watch full lesson', o.watch))
  const title = element('h1', 'sm-title', 'Restore the ordering page')
  const subtitle = element('p', 'sm-eyebrow', 'CAMPUS / MISSION 01 · THE INTERNET')
  const progress = element('ol', 'sm-progress')
  progress.setAttribute('aria-label', 'Mission progress')
  const cards = scenes.map(s => {
    const item = element('li', '', s.name)
    item.prepend(element('span', '', s.icon))
    progress.append(item)
    return item
  })
  const panel = element('div', 'sm-panel st-panel')
  const reading = element('details', 'sm-reading')
  reading.append(element('summary', '', 'Full lesson explanation & sources'))
  const readingContent = element('div', '')
  const fullText = [...o.course.paragraphs, ...o.film.beats.filter(b => b.level.endsWith('Applied') || b.level.endsWith('Advanced') || b.level === 'INTERLUDE').map(b => b.text)]
  for (const text of [...new Set(fullText)]) readingContent.append(element('p', '', text))
  reading.append(readingContent)
  if (!fullText.includes(o.film.sources)) readingContent.append(element('p', '', o.film.sources))
  root.append(nav, subtitle, title, progress, panel, reading)

  const picks: number[] = [], missed = new Set<number>()
  let index = 0, complete = false
  function render() {
    panel.replaceChildren()
    cards.forEach((card, n) => {
      card.dataset.state = n < index ? 'done' : n === index ? 'current' : 'waiting'
      if (n === index) card.setAttribute('aria-current', 'step')
      else card.removeAttribute('aria-current')
    })
    if (index === o.course.questions.length) {
      if (complete) return
      complete = true
      const h = element('h2', 'sm-question', 'Menu online')
      h.tabIndex = -1
      const menu = element('div', 'sm-restored-menu')
      menu.append(element('span', '', 'MCGRIND · ORDERING TERMINAL'), element('strong', '', 'Menu received'), element('span', '', '🍔  Burger     🥤  Juice'))
      menu.setAttribute('aria-label','Simulated café menu received')
      panel.append(element('span', 'sm-terminal sm-terminal-success', '● CONNECTION RESTORED'), h, menu,
        element('p', '', 'You delivered the request, reassembled the reply and connected different networks using shared protocols.'),
        element('strong', 'sm-result', picks.length + ' / ' + o.course.questions.length + ' decisions solved'),
        element('p', 'sm-footnote', 'Practice only. No real payment or order was made.'))
      o.finish([...picks], missed)
      h.focus({preventScroll:true})
      return
    }
    const scene = scenes[index]!, question = o.course.questions[index]!
    const prompt = question.prompt.replace(/^Connect it: /i, '')
    const h = element('h2', 'sm-question', prompt.charAt(0).toUpperCase() + prompt.slice(1))
    h.tabIndex = -1
    const status = element('p', 'sm-feedback')
    status.setAttribute('role', 'status')
    status.setAttribute('aria-live', 'polite')
    const choices = element('div', 'sm-choices')
    choices.setAttribute('role', 'group')
    choices.setAttribute('aria-label', 'Answer choices')
    let answered = false
    const diagram = element('div', 'sm-network')
    diagram.setAttribute('aria-hidden','true')
    const labels = index === 0 ? ['Tablet','Request','?'] : index === 1 ? ['Server','Packets','Tablet'] : ['Network A','Shared rules?','Network B']
    labels.forEach((label, n) => diagram.append(element('span', n === 1 ? 'sm-link' : 'sm-device', label)))
    panel.append(element('span', 'sm-terminal', '● ' + scene.name.toUpperCase()), element('p', 'sm-story', scene.story), diagram, h, choices, status)
    question.choices.forEach((label, n) => {
      const pick = button(label, () => {
        if (answered) return
        if (n !== question.answer) {
          missed.add(index)
          pick.dataset.answer = 'retry'
          status.textContent = 'Not yet. ' + question.hint
          return
        }
        answered = true
        picks.push(n)
        pick.dataset.answer = 'correct'
        choices.querySelectorAll('button').forEach(el => el.disabled = true)
        status.textContent = scene.consequence + ' ' + question.hint
        const next = button(index + 1 === o.course.questions.length ? 'Restore menu & finish lesson' : 'Continue mission', () => {
          index++
          render()
        }, 'sm-primary')
        panel.append(next)
        next.focus({preventScroll:true})
      })
      choices.append(pick)
    })
    o.track(index)
    if (index > 0) h.focus({preventScroll:true})
  }
  render()
  return root
}
