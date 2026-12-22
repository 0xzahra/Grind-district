import type { clipPlayback } from './clipPlayback.ts'

type Clip = ReturnType<ReturnType<typeof clipPlayback>['play']>

// One shared dock for Campus, Life Skills, Marketing and shared clips.
// The caller still owns navigation, eligibility, narration and the quiz route.
export function lessonActions(root: HTMLElement, clip: Clip, back: HTMLButtonElement, next: HTMLButtonElement) {
  const { transport, toggle, voice, pause } = clip
  const dock = document.createElement('div')
  dock.className = 'st-dock'
  const controls = document.createElement('div')
  controls.className = 'st-controls'
  back.classList.add('st-icon', 'st-back')
  back.setAttribute('aria-label', back.title)
  toggle.classList.add('st-icon', 'st-toggle')
  transport.row.dir = 'ltr'
  controls.append(back, toggle, next)
  if(__STUDIO_TITLE__){next.title=next.textContent||'Next';next.setAttribute('aria-label',next.title);next.classList.add('st-compact-next')}
  const tools = document.createElement('details')
  tools.className = 'st-tools'
  const title = document.createElement('summary')
  title.textContent = 'Tools'
  title.setAttribute('aria-label', 'Lesson tools')
  const settings = document.createElement('div')
  settings.className = 'st-play-settings'
  if(__STUDIO_TITLE__){
    voice.classList.add('st-compact-narration')
    controls.append(voice)
    settings.append(transport.forward, transport.speed)
  }else settings.append(voice, transport.forward, transport.speed)
  settings.onkeydown = e => e.stopPropagation()
  settings.onwheel = e => e.stopPropagation()
  tools.append(title, settings)
  tools.ontoggle = () => {
    if (!tools.open) return
    pause()
    tools.scrollIntoView({ block: tools.scrollHeight > root.clientHeight ? 'start' : 'nearest' })
  }
  // Explicitly resuming the clip closes the tray. A settings change by
  // itself must never dismiss a question or start a different clip.
  toggle.addEventListener('click', () => { tools.open = false })
  voice.addEventListener('click', () => {
    if (voice.getAttribute('aria-pressed') === 'true') {
      tools.open = false
      toggle.focus({ preventScroll: true })
    }
  })
  dock.append(transport.row, controls, tools)
  root.append(dock)
  return tools
}
