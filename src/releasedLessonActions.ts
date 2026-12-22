import type { clipPlayback } from './releasedClipPlayback.ts'
import { lessonIcon } from './lessonIcons.ts'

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
  const playback = document.createElement('div')
  playback.className = 'st-transport'
  playback.setAttribute('role', 'group')
  playback.setAttribute('aria-label', 'Playback controls')
  voice.append(lessonIcon('sound'), lessonIcon('mute'), lessonIcon('captions'))
  playback.append(transport.row, voice, transport.speed, transport.forward)
  playback.onkeydown = e => e.stopPropagation()
  playback.onwheel = e => e.stopPropagation()
  tools.append(title)
  tools.ontoggle = () => {
    if (!tools.open) return
    pause()
    tools.scrollIntoView({ block: tools.scrollHeight > root.clientHeight ? 'start' : 'nearest' })
  }
  // Explicitly resuming the clip closes the tray. A settings change by
  // itself must never dismiss a question or start a different clip.
  toggle.addEventListener('click', () => { tools.open = false })
  voice.addEventListener('click', () => {
    if (voice.getAttribute('aria-pressed') === 'true') tools.open = false
  })
  dock.append(playback, controls, tools)
  root.append(dock)
  return tools
}
