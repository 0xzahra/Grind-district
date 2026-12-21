import { mentorIcon } from './mentorAppearance.ts'
import { getSave } from './state.ts'
import { LINES } from './mentorLines.ts'
import { clipKey, voiceForLesson } from './speech.ts'
import { ZAHRA_CLIPS } from './zahraVoice.ts'
import { chooseStudioLearningPath, studioLearningPath, type StudioLearningPath } from './studioLearningPath.ts'
import { nextMission } from './worlds.ts'
import type { SkillId } from './logic.ts'
import './studioWelcome.css'

type Routes = { lesson: (id: SkillId) => void; browse: () => void }

export function startStudioLesson(routes: Routes, chooseAfterTrial = false): void {
  if (!__STUDIO_TITLE__) { routes.lesson(nextMission() ?? 'internet'); return }
  if (studioLearningPath() === 'browse') { routes.browse(); return }
  if (studioLearningPath() || (!chooseAfterTrial && Object.values(getSave().skills).some(skill => skill?.passed))) {
    const id = nextMission()
    if (id) routes.lesson(id)
    else routes.browse()
    return
  }
  if (document.querySelector('.studio-campus-welcome[open]')) return

  const card = document.createElement('dialog')
  card.className = 'studio-campus-welcome'
  card.setAttribute('aria-labelledby', 'studio-campus-welcome-title')
  card.setAttribute('aria-describedby', 'studio-campus-welcome-about')
  card.innerHTML = `
    <div class="studio-campus-welcome-mentor"><img src="${mentorIcon}" alt="" width="52" height="52"><span>Zahra Mentor</span></div>
    <h2 id="studio-campus-welcome-title">Welcome to Grind District</h2>
    <p id="studio-campus-welcome-about">I’m Zahra, your city guide. At <strong>Campus</strong>, we learn through short lessons and decisions. At <strong>Playground</strong>, you can practise with play money. No wallet needed.</p>
    <p>Use the joystick or WASD to move. Drag to look around.</p>
    <!-- The old greeting control stays hidden; Studio plays the recording when this opens. -->
    <button type="button" data-hear hidden>Hear Zahra’s greeting</button>
    <h3>How familiar are you with blockchain?</h3>
    <div class="studio-campus-welcome-paths">
      <button type="button" data-guided><b>I’m new to blockchain</b><small>Start with The Internet and unlock lessons as you go</small></button>
      <button type="button" data-browse><b>I know the basics</b><small>Pick a Campus lesson or get a refresher</small></button>
    </div>
    <button type="button" data-skip>Skip welcome</button>`
  let voice: HTMLAudioElement | undefined
  const line = LINES.hello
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
  // The player has interacted with the title/age gate. Sound preferences still win, and
  // browsers that block delayed autoplay get the complete written welcome without a second step.
  if (ZAHRA_CLIPS.has(clipKey(line)) && voiceForLesson(line, { voice: 'zahra' }) === 'clip') {
    voice = new Audio('/assets/voice/zahra/' + clipKey(line) + '.mp3')
    void voice.play().catch(() => {})
  }
}
