// Campus and the Learn tab share the same feed, exercises and certificate flow.
import { COURSES } from './courses.ts'
import { speak, stopSpeaking } from './speech.ts'
import { getSave, slotKey } from './state.ts'
import { type SkillId } from './logic.ts'
import { nextMission } from './worlds.ts'
import { TOUR, LINES, biteCards, CAPTION_ONLY_LINES } from './mentorLines.ts'
export { biteCards }

export type Level = 'normie' | 'homie'
const levelKey = () => `${slotKey()}.level`
export function getLevel(): Level | null { try { const v = localStorage.getItem(levelKey()); return v === 'homie' || v === 'normie' ? v : null } catch { return null } }
export function advancedNext(): SkillId | undefined { return nextMission() }


const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n
}

export type MentorHooks = {
  /** Turn the camera so Zahra is in view while she talks. */
  face?: () => void
  toast: (m: string) => void
  onRank: () => void
  fullLesson: (id: SkillId) => void
  next: () => void
  /** Walk the player to Campus (the tour's last step). */
  toCampus?: () => void
  /** Zahra's face, rendered from her figure in the city (data URL), for her card. */
  face3d?: () => string | null
  /** After a pass: open the CV with the new course on it and show the certificate on top. */
  showProof?: (id: SkillId, first: boolean) => void
}

// Zahra's welcome tour: Web3 in two lines, then how to play. Spoken in her voice (speech.ts) as each card shows;
// the joystick and menu glow when she talks about them. Shown once on this device (Settings > Tour with Zahra
// replays it). Skippable at every step.
const TOUR_KEY = 'gd.tour.v1'
/** Someone who has already played (a lesson passed, reputation earned): never welcomed again as if new, even on a
 *  new phone or after clearing the browser (owner, 2 Dec: the tour started again for an existing player). */
const played = (): boolean => { try { const s = getSave(); return Object.values(s.skills).some((x) => x?.passed) || (Number(s.reputation) || 0) > 0 || (Number(s.xp) || 0) > 0 } catch { return false } }
export const tourSeen = (): boolean => { if (played()) return true; try { return localStorage.getItem(TOUR_KEY) === '1' } catch { return true } }

export function createMentorCard(hooks: MentorHooks) {
  const root = h('div', 'mentor')
  root.hidden = true
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', 'Zahra, Campus mentor')
  document.body.append(root)
  let open = false
  // Zahra's voice: each new line on her card is spoken (a woman's voice; Settings > Voices turns it off).
  let said = ''
  new MutationObserver(() => {
    const line = root.hidden ? '' : root.querySelector('.mentor-say')?.textContent?.trim() ?? ''
    if (!line) { if (root.hidden && said) { said = ''; stopSpeaking(); window.dispatchEvent(new CustomEvent('gd:talk', { detail: { who: 'zahra', ms: 0 } })) } return }
    if (line !== said) {
      said = line
      if (CAPTION_ONLY_LINES.has(line)) stopSpeaking()
      else speak(line, { gender: 'f', seed: 3, voice: 'zahra' })
      // Her mouth and hands move for about the time the line takes to say (voice on or off).
      window.dispatchEvent(new CustomEvent('gd:talk', { detail: { who: 'zahra', ms: Math.min(12000, 600 + line.length * 62) } }))
    }
  }).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] })
  // Her face on the card lights up while she speaks.
  window.addEventListener('gd:voice', (e) => { const d = (e as CustomEvent<{ who: string; on: boolean }>).detail; if (d.who === 'zahra') root.classList.toggle('speaking', d.on) })

  let faceUrl: string | null | undefined
  const close = () => { open = false; root.hidden = true; root.replaceChildren(); document.body.classList.remove('mentor-on') }
  // X means "not now": once the player closes Zahra, she does not pop up again by herself this visit (no tour
  // straight after, no card each time they pass Campus). Tapping her or choosing Learn in the city menu still brings her.
  let dismissed = false
  const dismiss = () => { dismissed = true; close() }
  const shell = (step: string, total: number, at: number) => {
    const head = h('div', 'mentor-head')
    const face = h('span', 'mentor-face', 'Z'); face.setAttribute('aria-hidden', 'true')
    if (faceUrl === undefined) faceUrl = hooks.face3d?.() ?? null
    if (faceUrl) { face.style.backgroundImage = `url(${faceUrl})`; face.classList.add('has-photo') }
    face.append(h('i', 'mentor-wave'))
    const who = h('div', 'mentor-who'); who.append(h('b', '', 'Zahra'), h('small', '', step))
    const x = h('button', 'mentor-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = dismiss
    head.append(face, who, x)
    const dots = h('div', 'mentor-dots')
    for (let i = 0; i < total; i++) dots.append(h('i', i < at ? 'on' : i === at ? 'now' : ''))
    return [head, dots] as const
  }
  const btn = (text: string, cls: string, on: () => void) => { const b = h('button', `mentor-btn ${cls}`, text); b.type = 'button'; b.onclick = on; return b }

  const start = (id: SkillId) => {
    if (getSave().skills[id]?.passed) return
    close()
    hooks.fullLesson(id)
  }
  /** `from` is the card to start on: 1 skips the welcome card when the intro card has already welcomed the player. */
  const tour = (from = 0) => {
    if (open) return
    open = true
    hooks.face?.()
    root.hidden = false
    document.body.classList.add('mentor-on')
    let lit: Element | null = null
    const light = (sel?: string) => { lit?.classList.remove('tour-spot'); lit = sel ? document.querySelector(sel) : null; lit?.classList.add('tour-spot') }
    // Seen only once the player finishes or skips it (a tour cut short by a reload shows again next time).
    // The tour moves on by itself (owner, 3 Dec: the card stayed up too long): each step stays for its reading time,
    // the last one closes itself, and walking off (keys or joystick) after the first step ends it too.
    let auto = 0
    const stopAuto = () => { window.clearTimeout(auto); auto = 0 }
    const walk = (e: Event) => {
      if (e.type === 'keydown' && !/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright)$/i.test((e as KeyboardEvent).key)) return
      if (!root.querySelector('.mentor-timer')) { window.removeEventListener('keydown', walk); stick?.removeEventListener('pointerdown', walk); return }
      if (Number(root.dataset.tourStep || 0) < 1) return
      end(true)
    }
    const stick = document.getElementById('stick')
    window.addEventListener('keydown', walk)
    stick?.addEventListener('pointerdown', walk)
    const end = (_done: boolean) => {
      stopAuto(); window.removeEventListener('keydown', walk); stick?.removeEventListener('pointerdown', walk); delete root.dataset.tourStep
      try { localStorage.setItem(TOUR_KEY, '1') } catch { /* private mode */ } light(); root.classList.remove('tour-up'); close()
    }
    const readMs = (say: string) => Math.min(8000, Math.max(4500, 1800 + say.split(/\s+/).length * 230))
    const show = (i: number) => {
      stopAuto()
      root.dataset.tourStep = String(i)
      const step = TOUR[i]!
      const [head, dots] = shell(`Welcome tour \u00b7 ${i + 1} of ${TOUR.length}`, TOUR.length, i)
      head.querySelector('.mentor-x')?.addEventListener('click', () => { dismissed = true; end(false) })
      light(step.spot)
      if (step.spot) window.dispatchEvent(new CustomEvent('gd:gesture', { detail: 'point' })) // she points out what she is showing
      root.classList.toggle('tour-up', step.spot === '#stick') // keep the joystick she points at in view
      const nav = h('div', 'mentor-nav')
      const last = i === TOUR.length - 1
      if (last) nav.append(btn('Explore first', 'ghost', () => end(true)), btn('Take me to Campus', 'primary', () => { end(true); hooks.toCampus?.() }))
      else {
        nav.append(i ? btn('Back', 'ghost', () => show(i - 1)) : btn('Skip tour', 'ghost', () => end(false)))
        nav.append(btn('Next', 'primary', () => show(i + 1)))
      }
      const ms = readMs(step.say) + (last ? 2500 : 0)
      const bar = h('div', 'mentor-timer'); const fill = h('i'); bar.append(fill)
      fill.style.transitionDuration = `${ms}ms`
      root.replaceChildren(head, dots, h('p', 'mentor-say', step.say), nav, bar)
      requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = '100%' }))
      // Any tap on the card (a button, or reading closely) hands control back: the timer stops.
      root.addEventListener('pointerdown', stopAuto, { once: true })
      auto = window.setTimeout(() => { if (!root.isConnected || root.hidden) return; if (last) end(true); else show(i + 1) }, ms)
      ;(nav.lastElementChild as HTMLButtonElement | null)?.focus({ preventScroll: true })
    }
    show(Math.min(Math.max(0, from), TOUR.length - 1))
  }
  /** Tapping Zahra (or walking up to her) at Campus: she says hello and offers the tour or the next lesson. */
  const hello = () => {
    if (open) return
    open = true
    hooks.face?.()
    window.dispatchEvent(new CustomEvent('gd:gesture', { detail: 'wave' })) // she waves hello
    root.hidden = false
    document.body.classList.add('mentor-on')
    const next = nextMission()
    const due = next && !getSave().skills[next]?.passed && COURSES.some((c) => c.id === next)
    const fresh = !Object.values(getSave().skills).some((x) => x?.passed)
    const [head] = shell(fresh ? 'Campus guide · start here' : 'Campus guide', 0, 0)
    const nav = h('div', 'mentor-nav')
    nav.append(btn('Show me around', 'ghost', () => { close(); tour() }))
    if (due) nav.append(btn(fresh ? 'Start my first lesson' : 'Start my lesson', 'primary', () => { close(); start(next) }))
    else nav.append(btn('What next?', 'primary', () => { close(); hooks.next() }))
    root.replaceChildren(head, h('p', 'mentor-say', due ? (fresh ? LINES.helloNew : LINES.hello) : LINES.helloDone), nav)
    ;(nav.lastElementChild as HTMLButtonElement | null)?.focus({ preventScroll: true })
  }
  // Asking for her at Campus or through Learn clears "not now": the lesson opens when the player reaches Campus.
  return { start, tour, hello, close, isOpen: () => open, dismissed: () => dismissed, undismiss: () => { dismissed = false } }
}
