import { lessonMentor } from './lessonMentor.ts'
import { node } from './fieldExercise.ts'

type Frame = {
  id: string
  title: string
  clip: number
  length: number
  stage: 'watch' | 'retry' | 'check' | 'end'
  complete: (index: number) => boolean
  path?: () => void
  leave: () => void
  pause: () => void
  junior?: boolean
}

// Keep the two players visually identical without combining their distinct
// progression rules. The frame only reads a marker per clip, never quiz data.
export function studyFrame(root: HTMLElement, frame: Frame) {
  const nav = node('div', '', 'st-nav')
  if (frame.path) {
    const path = node('button', '‹ Path', 'st-path')
    path.onclick = frame.path
    nav.append(path)
  }
  const place = node('span', '', 'st-place')
  place.append('Grind District / ', node('span', 'Campus'))
  const exit = node('button', frame.path ? 'Exit' : 'City', 'st-exit')
  exit.setAttribute('aria-label', frame.path ? 'Exit lesson' : 'Visit the city')
  exit.onclick = frame.leave
  nav.append(place, exit)

  const heading = node('div', '', 'st-heading')
  const title = node('h2', frame.title, 'st-title')
  title.dir = 'auto'
  const counter = node('span', '', 'st-counter')
  const pad = (n: number) => String(n).padStart(2, '0')
  const count = node('bdi', pad(frame.clip + 1) + ' / ' + pad(frame.length))
  count.dir = 'ltr'
  counter.append(node('span', 'Clip'), count)
  heading.append(title, counter)
  const progress = node('div', '', 'st-meter')
  progress.setAttribute('aria-hidden', 'true')
  for (let j = 0; j < frame.length; j++) {
    progress.append(node('i', '', j === frame.clip ? 'current' : frame.complete(j) ? 'done' : ''))
  }
  const masthead = node('div', '', 'st-masthead')
  masthead.append(nav, heading, progress)
  root.append(masthead)
  const guide = () => {
    if (frame.path && !frame.junior) root.append(lessonMentor(frame.id, frame.stage, frame.pause))
  }
  return { meter: progress.querySelector<HTMLElement>('.current')!, guide }
}
