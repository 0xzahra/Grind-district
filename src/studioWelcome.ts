import { getSave } from './state.ts'
import { TOUR } from './mentorLines.ts'
import { clipKey, voiceForLesson } from './speech.ts'
import { ZAHRA_CLIPS } from './zahraVoice.ts'
import { chooseStudioLearningPath, studioLearningPath, type StudioLearningPath } from './studioLearningPath.ts'
import { nextMission } from './worlds.ts'
import type { SkillId } from './logic.ts'
import './studioWelcome.css'

type Routes = { lesson: (id: SkillId) => void; browse: () => void }

export function startStudioLesson(routes: Routes): void {
  if (!__STUDIO_TITLE__) { routes.lesson(nextMission() ?? 'internet'); return }
  if (studioLearningPath() === 'browse') { routes.browse(); return }
  if (studioLearningPath() || Object.values(getSave().skills).some(skill => skill?.passed)) {
    const id = nextMission()
    if (id) routes.lesson(id)
    else routes.browse()
    return
  }
  if (document.querySelector('.studio-welcome[open]')) return

  const card = document.createElement('dialog')
  card.className = 'studio-welcome'
  card.setAttribute('aria-labelledby', 'studio-welcome-title')
  card.setAttribute('aria-describedby', 'studio-welcome-about')
  card.innerHTML = `
    <div class="studio-welcome-mentor"><img src="/notify/zahra-icon.png" alt="" width="52" height="52"><span>Zahra Mentor</span></div>
    <h2 id="studio-welcome-title">Welcome to Grind District</h2>
    <p id="studio-welcome-about">I’m Zahra, your city guide. At <strong>Campus</strong>, we learn through short lessons and decisions. At <strong>Playground</strong>, you can practise with play money. No wallet needed.</p>
    <p data-controls>Use the joystick or WASD to move. Drag to look around.</p>
    <button type="button" data-hear hidden>Hear the movement tip</button>
    <h3>How familiar are you with blockchain?</h3>
    <div class="studio-welcome-paths">
      <button type="button" data-guided><b>I’m new to blockchain</b><small>Start with The Internet and unlock lessons as you go</small></button>
      <button type="button" data-browse><b>I know the basics</b><small>Pick a Campus lesson or get a refresher</small></button>
    </div>
    <button type="button" data-skip>Skip welcome</button>`
  let voice: HTMLAudioElement | undefined
  const line = TOUR[1]!.say
  const hear = card.querySelector<HTMLButtonElement>('[data-hear]')!
  if (ZAHRA_CLIPS.has(clipKey(line)) && voiceForLesson(line, { voice: 'zahra' }) === 'clip') {
    hear.hidden = false
    card.querySelector('[data-controls]')!.textContent = line
    hear.onclick = () => {
      if (!voice) voice = new Audio('/assets/voice/zahra/' + clipKey(line) + '.mp3')
      if (!voice.paused) { voice.pause(); return }
      void voice.play().catch(() => { hear.textContent = 'Audio unavailable. Read the tip above.' })
    }
  }
  const finish = (path: StudioLearningPath) => {
    chooseStudioLearningPath(path)
    voice?.pause()
    card.close()
    card.remove()
    if (path === 'browse') routes.browse()
    else routes.lesson(nextMission() ?? 'internet')
  }
  card.querySelector<HTMLButtonElement>('[data-guided]')!.onclick = () => finish('guided')
  card.querySelector<HTMLButtonElement>('[data-browse]')!.onclick = () => finish('browse')
  card.querySelector<HTMLButtonElement>('[data-skip]')!.onclick = () => finish('guided')
  card.addEventListener('cancel', event => { event.preventDefault(); finish('guided') })
  document.body.append(card)
  card.showModal()
}
