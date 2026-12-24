import { musicOn, setMusic } from './music.ts'
import { setUiLight } from './playControls.ts'
import './studioPhoneMenu.css'

type Routes = {
  play: () => void; lesson: () => string | null; playground: () => void; needs: () => void
  profile: () => void; wallet: () => void; settings: () => void; close: () => void; soundBlocked: () => void
}

const paths = {
  campus: 'M3 9l9-5 9 5v1H3V9Zm2 11h14M7 11v6m5-6v6m5-6v6M4 18h16',
  practice: 'M3 18h18M5 18l13-12v12M5 13 18 3l2 2-13 11',
  needs: 'M12 21s-9-5.3-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5.7-9 11-9 11Zm-6-8h3l1.5-3 2 6 1.5-3H18',
  profile: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 20c1.5-7 14.5-7 16 0',
  wallet: 'M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h15v9H6a3 3 0 0 1-3-3V7m18 6h-5a2 2 0 0 0 0 4h5',
  light: 'M12 2v2m0 16v2m10-10h-2M4 12H2m17-7-2 2M7 17l-2 2m14 0-2-2M7 7 5 5m12 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  moon: 'M20.4 15.1A8.7 8.7 0 0 1 8.9 3.6a9 9 0 1 0 11.5 11.5Z',
  muted: 'M4 9h4l5-4v14l-5-4H4V9Zm12 1 5 5m0-5-5 5',
  sound: 'M4 9h4l5-4v14l-5-4H4V9Zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10',
  settings: 'm10 3-.5 2.5-1.8.8-2.2-1.4-2 2 1.4 2.2-.8 1.9-2.1.5v3l2.1.5.8 1.8-1.4 2.2 2 2 2.2-1.4 1.8.8.5 2.6h3l.5-2.6 1.8-.8 2.2 1.4 2-2-1.4-2.2.8-1.8 2.1-.5v-3l-2.1-.5-.8-1.9 1.4-2.2-2-2-2.2 1.4-1.8-.8L13 3Zm1.5 6a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z',
  close: 'm6 6 12 12M18 6 6 18',
  chevron: 'm6 9 6 6 6-6',
  play: 'm9 5 11 7-11 7Z',
}
const icon = (name: keyof typeof paths) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`

export function mountStudioPhoneMenu(nav: HTMLElement, routes: Routes): (open: boolean) => void {
  const grid = nav.querySelector<HTMLElement>('.cc-grid')!
  const card = document.createElement('section')
  card.className = 'studio-phone-menu'
  card.setAttribute('aria-labelledby', 'studio-menu-title')
  card.innerHTML = `
    <div class="spm-head"><img src="/brand/logo-new.webp" width="733" height="453" alt="Grind District"><h2 id="studio-menu-title">Menu</h2>
      <button type="button" data-spm="close" aria-label="Close menu">${icon('close')}</button></div>
    <button type="button" class="spm-campus" data-spm="play">
      <span class="spm-medallion">${icon('campus')}</span><span><strong>Campus</strong><small></small></span>
      <span class="spm-play">${icon('play')}</span></button>
    <div class="spm-tiles">
      <button type="button" data-spm="playground">${icon('practice')}Playground</button>
      <button type="button" data-spm="needs">${icon('needs')}<span class="spm-needs-label">Needs<small class="spm-needs-state" hidden></small></span></button>
      <button type="button" data-spm="profile">${icon('profile')}Profile</button>
      <button type="button" data-spm="wallet">${icon('wallet')}Wallet</button></div>
    <div class="spm-strip" aria-label="Quick settings">
      <button type="button" data-spm="light" aria-pressed="false">${icon('light')}Light</button>
      <button type="button" data-spm="sound" aria-label="Sound: background music" aria-pressed="false">${icon('sound')}Sound</button>
      <button type="button" data-spm="settings">${icon('settings')}Settings</button></div>
    <button type="button" class="spm-tools" data-spm="tools" aria-expanded="false" aria-controls="studio-all-city-tools">More city tools <span aria-hidden="true">${icon('chevron')}</span></button>`
  grid.id = 'studio-all-city-tools'
  // Reuse the real keys, their state, and listeners inside the mobile disclosure.
  // Put the grid back in its original place for the existing desktop layout.
  const desktopSlot = document.createComment('Desktop city tools')
  grid.before(card, desktopSlot)
  const mobile = window.matchMedia('(max-width: 799px)')
  // The next-day case is a specific return activity, not a generic city tool.
  // Move its existing button (and click handler) into the primary phone menu.
  const scamKey = grid.querySelector<HTMLButtonElement>('#cc-scam-resume')
  const scamSlot = document.createComment('Desktop Scam Inbox')
  scamKey?.before(scamSlot)
  const syncLayout = () => {
    if (mobile.matches) {
      if (scamKey) card.querySelector('.spm-strip')?.before(scamKey)
      card.append(grid)
    } else {
      if (scamKey) scamSlot.after(scamKey)
      desktopSlot.after(grid)
    }
  }
  mobile.addEventListener('change', syncLayout)
  syncLayout()
  nav.dataset.studioTools = 'closed'
  const buttons = (name: string) => card.querySelector<HTMLButtonElement>(`[data-spm="${name}"]`)!
  const tools = buttons('tools')
  const lessonName = card.querySelector('small')!
  const prefs = () => {
    const light = document.documentElement.dataset.ui === 'light', sound = musicOn()
    const themeKey=buttons('light'), soundKey=buttons('sound')
    themeKey.innerHTML=icon(light?'moon':'light')+(light?'Dark':'Light')
    themeKey.title=light?'Switch to dark mode':'Switch to light mode'
    themeKey.setAttribute('aria-label',themeKey.title)
    themeKey.setAttribute('aria-pressed',String(light))
    soundKey.innerHTML=icon(sound?'sound':'muted')+'Sound'
    soundKey.title=sound?'Mute background music':'Play background music'
    soundKey.setAttribute('aria-label',soundKey.title)
    soundKey.setAttribute('aria-pressed',String(sound))
  }
  const setTools = (open: boolean) => {
    nav.dataset.studioTools = open ? 'open' : 'closed'
    tools.setAttribute('aria-expanded', String(open))
  }
  const clicks: Record<string, () => void> = {
    close: routes.close, play: routes.play, playground: routes.playground, needs: routes.needs,
    profile: routes.profile, wallet: routes.wallet, settings: routes.settings,
    tools: () => setTools(tools.getAttribute('aria-expanded') !== 'true'),
    light: () => { setUiLight(document.documentElement.dataset.ui !== 'light'); prefs() },
    sound: () => { void setMusic(!musicOn()).then(ok => { prefs(); if (!ok) routes.soundBlocked() }) },
  }
  card.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-spm]')
    if (!button) return
    event.stopPropagation() // The existing nav dismisses on unrelated actions. Our routes own their close/back.
    clicks[button.dataset.spm!]?.()
  })
  return (open: boolean) => {
    if (!open) { setTools(false); card.scrollTop = 0; return }
    const title = routes.lesson()
    lessonName.textContent = title ?? 'CV and certificates'
    buttons('play').setAttribute('aria-label', title ? `Play lesson: ${title}` : 'Campus: CV and certificates')
    const state=card.querySelector<HTMLElement>('.spm-needs-state')!
    const mood=nav.querySelector('#cc-needs .nd-head small')?.textContent?.trim() ?? ''
    state.textContent=mood;state.hidden=!mood
    buttons('needs').setAttribute('aria-label',mood?'Needs and mood: '+mood:'Needs and mood')
    prefs()
  }
}
