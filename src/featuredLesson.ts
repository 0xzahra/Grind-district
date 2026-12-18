// One shortcut to the next *unlocked* Campus lesson. Nothing is earned until
// the existing assessment is passed. No wallet, tracking or notification calls.
import { t } from './i18n.ts'
import { SKILL_META } from './logic.ts'
import { nextMission } from './worlds.ts'
import './featuredLesson.css'

const INVITED = 'gd.featuredLesson.invited'

export function mountFeaturedLesson(online: HTMLButtonElement) {
  const group = document.createElement('div')
  group.id = 'city-status-row'
  group.setAttribute('role', 'group')
  group.setAttribute('aria-label', 'Campus and city status')
  const lesson = document.createElement('button')
  lesson.type = 'button'
  lesson.id = 'featured-lesson'
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.setAttribute('viewBox', '0 0 24 24')
  icon.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(icon.namespaceURI, 'path')
  path.setAttribute('d', 'M12 6c-2-2-6-2-9-1v13c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1Zm0 0v13')
  icon.append(path)
  const label = document.createElement('span')
  lesson.append(icon, label)
  group.append(lesson,online)
  document.body.append(group)
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let fold = 0, inviteTimer = 0
  function paint(expanded = false) {
    const id = nextMission()
    lesson.hidden = !id
    if (!id) return
    const name = t(SKILL_META[id].title)
    const detail = id === 'internet' ? t('Start your first lesson') : name
    const concise = t('Lessons')
    const text = expanded ? detail : concise
    if (label.textContent !== text) label.textContent = text
    lesson.title = name
    lesson.setAttribute('aria-label', concise + ': ' + name)
    lesson.classList.toggle('inviting', expanded)
  }
  function invite() {
    if (reduced.matches || document.hidden || !lesson.getClientRects().length ||
        document.body.matches('.online-open,.mentor-on') || group.contains(document.activeElement)) return
    // Once per tab session, including reloads. Private mode still shows it
    // at most once per page because the reveal listener is one-shot.
    try {
      if (sessionStorage.getItem(INVITED)) return
      sessionStorage.setItem(INVITED, '1')
    } catch { /* transient storage unavailable */ }
    paint(true)
    fold = window.setTimeout(() => paint(), 5500)
  }
  function cancel() {
    window.clearTimeout(fold); window.clearTimeout(inviteTimer)
    paint()
  }
  paint()
  // The single invitation shares the same button; it never opens a panel.
  window.addEventListener('gd:revealed', () => {
    inviteTimer = window.setTimeout(invite, 7500)
  }, {once: true})
  window.addEventListener('gd:lang', () => paint())
  reduced.addEventListener('change', cancel)
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel() })
  group.addEventListener('focusin', () => paint())
  lesson.addEventListener('click', () => {
    cancel()
    const id = nextMission()
    if (id) window.dispatchEvent(new CustomEvent('gd:course', {detail: id}))
  })
  return () => paint()
}
