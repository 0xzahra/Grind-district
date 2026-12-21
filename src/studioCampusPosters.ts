import type { SkillId } from './logic.ts'
import { isEnglish } from './i18n.ts'
import './studioCampusPosters.css'

// Painted from stills of the released Campus films. Never attach a card to a playing video.
const starter: Partial<Record<SkillId, { file: string; lead: string; accent: string; mark: string }>> = {
  internet: { file: 'internet', lead: 'Where does', accent: 'a tap go?', mark: '01  /  NETWORKS' },
  money: { file: 'money', lead: 'What makes', accent: 'money work?', mark: '02  /  EXCHANGE' },
  webEras: { file: 'web-eras', lead: 'Read. Write.', accent: 'Then own?', mark: '03  /  THE WEB' },
}

export function studioCampusPoster(id: SkillId): HTMLElement | undefined {
  const art = __STUDIO_TITLE__ && isEnglish() ? starter[id] : undefined
  if (!art) return
  const poster = document.createElement('span')
  poster.className = 'lx-art studio-course-poster'
  poster.setAttribute('aria-hidden', 'true') // The surrounding button already names the lesson and its action.
  const scene = document.createElement('img')
  scene.className = 'studio-course-scene'
  scene.src = '/campus/posters/' + art.file + '.webp'
  scene.alt = ''
  scene.loading = 'lazy'
  scene.decoding = 'async'
  scene.width = 590
  scene.height = 580
  const copy = document.createElement('span')
  copy.className = 'studio-course-lockup'
  const chapter = document.createElement('small')
  chapter.textContent = art.mark
  const hook = document.createElement('span')
  hook.className = 'studio-course-hook'
  hook.textContent = art.lead
  const accent = document.createElement('em')
  accent.textContent = art.accent
  hook.append(accent)
  copy.append(chapter, hook)
  const logo = document.createElement('img')
  logo.src = '/brand/logo-new.webp'
  logo.alt = ''
  logo.loading = 'lazy'
  logo.className = 'studio-course-mark'
  poster.append(scene, copy, logo)
  return poster
}
