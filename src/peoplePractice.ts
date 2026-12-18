import { coachBar } from './coachBar.ts'
import { node } from './fieldExercise.ts'
import { lifeArt } from './lifeArt.ts'
import { gestures, scenes, type Beat } from './peopleScenes.ts'
import type { mountActor } from './peopleActor.ts'
import { openSpeakingRehearsal } from './speakingRehearsal.ts'
import './peoplePractice.css'

// A local rehearsal, deliberately disconnected from quiz attempts, the CV,
// recording devices and multiplayer. Closing it leaves the caller paused.
export function openPeoplePractice(lesson: string) {
  const opener = document.activeElement
  const dlg = node('dialog', '', 'gd-people')
  dlg.lang = 'en'
  dlg.dir = 'ltr'
  dlg.setAttribute('aria-label', 'Human interactions')
  dlg.addEventListener('keydown', event => event.stopPropagation())
  const header = node('div', '', 'pp-head')
  const title = node('div')
  title.append(node('small', 'Life Skills · Practice only'), node('strong', 'Human interactions'))
  const close = node('button', 'Close', 'pp-btn pp-close')
  close.onclick = () => dlg.close()
  header.append(title, close)

  let scene = scenes.find(item => item.id === lesson) ?? scenes[0]
  let beat: Beat = scene.start
  const guide = coachBar(scene.tip, false, true)
  const tabs = node('div', '', 'pp-switch')
  tabs.setAttribute('role', 'group')
  tabs.setAttribute('aria-label', 'Choose a scene')
  const page = node('div', '', 'pp-page')
  const stage = node('div', '', 'pp-stage')
  const portrait = node('div', '', 'pp-portrait')
  const canvas = node('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const replay = node('button', 'Replay gesture', 'pp-btn pp-replay')
  replay.setAttribute('aria-label', 'Replay gesture')
  replay.hidden = canvas.hidden = true
  let actor: ReturnType<typeof mountActor>
  const lastReply = node('p', '', 'pp-last-reply')
  const script = node('div', '', 'pp-script')
  const who = node('small'), quote = node('p', '', 'pp-quote'), cue = node('p', '', 'pp-cue')
  script.tabIndex = -1
  script.setAttribute('role', 'group')
  script.append(who, quote, cue)
  stage.append(portrait, script)
  const round = node('div', '', 'pp-round')
  const step = node('small')
  round.append(step, replay)
  const actions = node('div', '', 'pp-actions')
  const rehearse = node('button', 'Private speaking room', 'pp-btn pp-rehearse')
  rehearse.setAttribute('aria-haspopup','dialog')
  // Both activities load with the Human Interactions workshop. The private
  // room can open after the connection drops; it doesn't need another chunk.
  rehearse.onclick = () => {
    if (!dlg.open || !rehearse.isConnected) return
    guide.dismiss()
    rehearse.focus({ preventScroll:true })
    openSpeakingRehearsal(dlg, rehearse)
  }
  page.append(rehearse, lastReply, stage, round, actions)
  dlg.append(header, tabs, page, guide.bar)

  const switches = scenes.map(item => {
    const button = node('button', item.tab, 'pp-btn')
    button.onclick = () => {
      if (item === scene) return
      scene = item
      show(scene.start)
    }
    tabs.append(button)
    return button
  })

  function show(next: Beat, previous?: Beat) {
    beat = next
    switches.forEach((button, index) => button.setAttribute('aria-pressed', String(scenes[index] === scene)))
    if (portrait.dataset.scene !== scene.id) {
      portrait.dataset.scene = scene.id
      portrait.replaceChildren(lifeArt(scene.id, 'pp-art'), canvas)
    }
    lastReply.hidden = !('choice' in beat)
    lastReply.textContent = 'choice' in beat ? 'You chose: ' + beat.choice : ''
    actor?.show(scene.model, beat.gesture)
    who.textContent = scene.speaker + ' · ' + scene.place
    quote.textContent = '“' + beat.line + '”'
    cue.textContent = gestures[beat.gesture]
    script.setAttribute('aria-label', [who.textContent, quote.textContent, cue.textContent].join(' '))
    actions.replaceChildren()
    if ('options' in beat) {
      step.textContent = beat === scene.start ? 'Turn 1 of 2' : 'Turn 2 of 2'
      actions.append(node('p', beat.prompt, 'pp-question'))
      for (const response of beat.options) {
        const choice = node('button', response.choice, 'pp-btn pp-choice')
        choice.onclick = () => show(response, next)
        actions.append(choice)
      }
      if (beat !== scene.start) {
        const reset = node('button', 'Change first reply', 'pp-btn pp-back')
        reset.onclick = () => show(scene.start)
        actions.append(reset)
      }
    } else {
      step.textContent = 'After your reply'
      const pair = node('div', '', 'pp-pair')
      const back = node('button', 'Try another reply', 'pp-btn')
      back.onclick = () => show(previous ?? scene.start)
      const advance = node('button', 'Next scene', 'pp-btn pp-next')
      advance.onclick = () => {
        scene = scenes[(scenes.indexOf(scene) + 1) % scenes.length]
        show(scene.start)
      }
      pair.append(back, advance)
      actions.append(node('p', beat.lesson, 'pp-result'), pair)
    }
    page.scrollTop = 0
    if (dlg.open) {
      script.focus({ preventScroll: true })
      guide.say('lesson' in beat ? 'Try another reply to see how '+scene.speaker+' responds.' : 'guide' in beat ? beat.guide : scene.tip)
    }
  }
  dlg.onclose = () => {
    actor?.dispose()
    guide.dismiss()
    dlg.remove()
    if (opener instanceof HTMLElement && opener.isConnected && !document.querySelector('dialog.gd-people[open]')) {
      opener.focus({ preventScroll: true })
    }
  }
  show(beat)
  document.body.append(dlg)
  dlg.showModal()
  guide.welcome()

  // Caption and lesson illustration are already usable while a local rig
  // loads, and remain available in the overhead fallback or on GPU failure.
  if (!document.body.classList.contains('flat') && 'WebGL2RenderingContext' in window) {
    void import('./peopleActor.ts').then(({ mountActor }) => {
      if (!dlg.open) return
      actor = mountActor(canvas, replay)
      actor?.show(scene.model, beat.gesture)
    }).catch(() => actor?.dispose())
  }
}
