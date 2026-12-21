import type { SkillId } from './logic.ts'
import { isEnglish } from './i18n.ts'
import { courseArt } from './courseArt.ts'
import { mentorCover } from './mentorAppearance.ts'
import './studioCampusPosters.css'

const hooks: Partial<Record<SkillId, [string, string]>> = {
  internet: ['Where does', 'a tap go?'],
  money: ['What makes', 'money work?'],
  webEras: ['Read. Write.', 'Then own?'],
  chainBlocks: ['What goes', 'in a block?'],
  custody: ['Who holds', 'the keys?'],
  web2Skill: ['Your skills.', 'A new career.'],
  scams: ['Spot the trap.', 'Keep walking.'],
  tradeCandles: ['Read between', 'the candles.'],
  aiReview: ['Good answer?', 'Check first.'],
}

export function studioCampusPoster(id: SkillId, title: string): HTMLElement | undefined {
  if (!__STUDIO_TITLE__) return
  const art = isEnglish() ? hooks[id] : undefined
  const poster = document.createElement('span')
  poster.className = 'lx-art studio-course-poster'
  poster.dir = 'auto'
  poster.setAttribute('aria-hidden', 'true') // The button already names the lesson.
  const topic = courseArt(id, 'studio-course-topic')
  const scene = document.createElement('img')
  scene.className = 'studio-course-scene'
  scene.src = mentorCover
  scene.alt = ''
  scene.loading = 'lazy'
  scene.decoding = 'async'
  scene.width = 440
  scene.height = 520
  const copy = document.createElement('span')
  copy.className = 'studio-course-lockup'
  const chapter = document.createElement('small')
  chapter.textContent = 'CAMPUS'
  const hook = document.createElement('span')
  hook.className = 'studio-course-hook' + (art ? '' : ' studio-course-title')
  hook.textContent = art?.[0] ?? title
  if (art) {
    const accent = document.createElement('span')
    accent.className = 'studio-course-accent'
    accent.textContent = art[1]
    hook.append(accent)
  }
  copy.append(chapter, hook)
  const logo = document.createElement('img')
  logo.src = '/brand/logo-new.webp'
  logo.alt = ''
  logo.loading = 'lazy'
  logo.className = 'studio-course-mark'
  poster.append(topic, scene, copy, logo)
  return poster
}
