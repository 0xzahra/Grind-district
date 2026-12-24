// Upgrade #2: one clear first-lesson card when a player with 0 lessons passed enters the city.
// Shows only while the city itself is on screen (no lesson, Campus, Playground or other sheet open),
// stays dismissed for the rest of this tab session, and never returns once a lesson is passed.
import { getSave } from './state.ts'
import { t } from './i18n.ts'
import './firstLessonCard.css'

const DISMISSED = 'gd.firstLessonCard.dismissed'
const CARD_ID = 'first-lesson-card'

const noLessonPassed = () => !Object.values(getSave().skills ?? {}).some((s) => s?.passed)
const dismissed = () => { try { return sessionStorage.getItem(DISMISSED) === '1' } catch { return false } }
const rememberDismissed = () => { try { sessionStorage.setItem(DISMISSED, '1') } catch { /* private mode */ } }

const shown = (el: Element | null) => {
  if (!(el instanceof HTMLElement) || el.hidden) return false
  const s = getComputedStyle(el)
  return s.display !== 'none' && s.visibility !== 'hidden'
}

// True while anything other than the open city is in front of the player.
function cityBusy(): boolean {
  const menu = document.getElementById('menu')
  if (document.documentElement.classList.contains('title-on') || (menu && !menu.hidden)) return true
  if (document.querySelector('dialog[open]')) return true
  const b = document.body.classList
  if (['sheet-open', 'cc-sheet-on', 'mentor-on', 'online-open', 'selfie-mode', 'drone-mode'].some((c) => b.contains(c))) return true
  const sheet = document.getElementById('sheet')
  if (sheet && !sheet.hidden && sheet.childElementCount > 0) return true
  if (document.getElementById('cert-dlg') || document.getElementById('login-dlg') || document.getElementById('gd-modal')) return true
  if (shown(document.getElementById('city-guide'))) return true
  return false
}

let mounted = false

export function mountFirstLessonCard(): void {
  if (mounted || typeof document === 'undefined') return
  mounted = true
  let card: HTMLElement | null = null
  let gone = false // dismissed this session, or started the lesson from the card

  const remove = () => { card?.remove(); card = null }
  const build = () => {
    const el = document.createElement('aside')
    el.id = CARD_ID
    el.setAttribute('role', 'complementary')
    el.setAttribute('aria-label', t('Start your first lesson'))
    el.innerHTML = '<button type="button" class="flc-close" aria-label="Dismiss">&times;</button>'
      + '<p class="flc-title"></p><p class="flc-sub"></p>'
      + '<button type="button" class="flc-start"></button>'
    el.querySelector('.flc-title')!.textContent = t('Start your first lesson')
    el.querySelector('.flc-sub')!.textContent = t('What the internet is') + ' · 2 min'
    el.querySelector('.flc-start')!.textContent = 'Start Lesson'
    el.querySelector('.flc-close')!.addEventListener('click', () => { gone = true; rememberDismissed(); remove() })
    el.querySelector('.flc-start')!.addEventListener('click', () => {
      gone = true
      rememberDismissed()
      remove()
      void import('./track.ts').then((m) => m.track('step', { step: 'first_lesson_card_start', from: 'city' })).catch(() => undefined)
      window.dispatchEvent(new CustomEvent('gd:course', { detail: 'internet' }))
    })
    // The non-WebGL fallback has a persistent scrollable control centre,
    // not a free 3D viewport. Put the lesson prompt inside its menu instead
    // of covering the Learn/Playground buttons at the bottom of the screen.
    const fallbackMenu = document.body.classList.contains('flat')
      ? document.querySelector('#nav .cc-grid') : null
    if (fallbackMenu) {
      const heading = fallbackMenu.querySelector('.cc-heading')
      if (heading) heading.after(el)
      else fallbackMenu.prepend(el)
    } else document.body.append(el)
    card = el
  }

  const tick = () => {
    if (!noLessonPassed()) { remove(); window.clearInterval(timer); return }
    if (gone || dismissed()) { remove(); return }
    if (cityBusy()) { remove(); return }
    if (!card) build()
  }
  const timer = window.setInterval(tick, 600)
  window.addEventListener('gd:revealed', () => window.setTimeout(tick, 900))
  window.setTimeout(tick, 1200)
}
