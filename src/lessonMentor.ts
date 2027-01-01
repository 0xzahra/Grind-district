import { coachBar, mentorMark } from './coachBar.ts'
import { draggableGuide } from './draggableGuide.ts'
import { coachCues } from './coachCues.ts'
// The mentor receives only a stage and an authored course ID. Never pass quiz
// choices, answer keys, typed questions or account information here.
import { practical, type Practical } from '../api/_practice.ts'
import { projects } from './labScenarios.ts'
import { node, safetyCheck } from './fieldExercise.ts'
import './practiceLab.css'
import './zahraGuide.css'

type Stage = 'watch' | 'retry' | 'check' | 'end'
// Keep guidance relevant to the topic even when the course follows the
// direct quiz route. This mapping selects examples, not completion rules.
const examples: Record<string, Practical> = {
  webEras: 'agents', building: 'agents', apps: 'agents',
  money: 'p2pSharks', stables: 'p2pSharks', records: 'p2pSharks', swapFees: 'p2pSharks',
  redFlags: 'scams', wallets: 'scams', custody: 'scams', w2Boss: 'scams', explorer: 'scams',
  solCheck: 'scams', quantumKeys: 'scams', challenge: 'scams',
  chainBlocks: 'airdrops', chainTypes: 'airdrops', staking: 'airdrops', layers: 'airdrops',
  chainTraits: 'daos', trilemma: 'daos', chainHistory: 'daos', w4Boss: 'daos',
  carbon: 'community', content: 'community', marketing: 'community', speaking: 'community',
  listening: 'community', conversation: 'community', ethics: 'community', timePaths: 'community',
  defi: 'risk', liquidity: 'risk', stockTokens: 'risk', spot: 'risk', marketCaps: 'risk',
  topDown: 'risk', moneyPaths: 'risk', memes: 'risk', flowRead: 'risk', cycleRisk: 'risk',
}

export function lessonMentor(id: string, stage: Stage, pause: () => void) {
  const button = node('button', '', 'gd-lesson-guide')
  button.setAttribute('aria-label', 'Zahra · lesson guide')
  button.title = 'Zahra'
  button.setAttribute('aria-expanded', 'false')
  mentorMark(button, stage === 'check' ? 'Help with this decision'
    : stage === 'end' ? 'Review the lesson' : stage === 'retry' ? 'Try again' : 'Help with this clip')
  if (stage === 'retry') button.classList.add('gd-guide-retry')
  const dock = __STUDIO_TITLE__ ? node('div', '', 'gd-lesson-bubble') : null
  if (dock) {
    if (stage === 'watch') {
      // A help control, not a second floating portrait over the presenter.
      button.replaceChildren(document.createTextNode('Lesson help'))
      button.classList.add('gd-lesson-help-inline')
      dock.classList.add('gd-lesson-help-dock')
      button.setAttribute('aria-label','Open lesson help')
    } else button.classList.add('gd-study-bubble')
    dock.append(button)
  }
  const cue = coachCues[stage === 'retry' ? 'replay' : stage]
  const guide = coachBar(cue, true)
  const panel = guide.bar
  panel.classList.add('gd-lesson-advice')
  let owner: Element | null = null
  let changes: MutationObserver | undefined
  const stopWatching = () => {
    owner?.removeEventListener('click', onAction, true)
    owner?.removeEventListener('play', onMediaPlay, true)
    changes?.disconnect()
    owner = null
  }
  const onMediaPlay = (e: Event) => {
    if (e.target instanceof HTMLVideoElement) close()
  }
  const onAction = (e: Event) => {
    if (e.target instanceof Element && !panel.contains(e.target) && !button.contains(e.target)
        && e.target.closest('button,canvas,input,select,summary')) close()
  }
  const close = () => {
    stopWatching()
    guide.dismiss()
    panel.remove()
    button.setAttribute('aria-expanded','false')
  }
  // Help stays in the lesson flow. The artboard, play controls and choices
  // remain reachable, with no modal, extra exam or answer inspection.
  const open = (manual: boolean) => {
    if (!button.isConnected) return
    if (manual) pause()
    button.after(panel)
    owner = button.closest('.studio')
    if (owner) {
      owner.addEventListener('click', onAction, true)
      if (dock) owner.addEventListener('play', onMediaPlay, true)
      changes = new MutationObserver(() => { if (!button.isConnected) stopWatching() })
      changes.observe(owner,{childList:true})
    }
    button.setAttribute('aria-expanded','true')
    if (manual && !dock) panel.scrollIntoView({block:'nearest'})
    guide.play(manual)
  }
  const done = node('button','Hide','gd-coach-key')
  done.onclick = () => { close(); button.focus({preventScroll:true}) }
  panel.addEventListener('keydown', e => {
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); done.click() }
  })
  if (stage === 'watch' || stage === 'end') {
    // The first clip is about a phone and a server, before bots or wallets.
    const example: Pick<typeof projects[Practical], 'plain' | 'technical' | 'surprise'> = id === 'internet' ? {
      plain: 'Draw what happens when you tap a timetable link on your phone.',
      technical: 'Trace the request and reply. What would you show if the server timed out?',
      surprise: ['A timetable link asks for your password on an unfamiliar site. What now?',
        'Close it. Open the school portal yourself and check the address before signing in.'],
    } : projects[practical(id) ? id : examples[id] ?? 'builderPaths']
    const role = node('section', '', 'gd-field')
    role.hidden = true
    const learn = node('button', 'Try a skill', 'gd-coach-key')
    learn.setAttribute('aria-expanded','false')
    learn.onclick = () => {
      role.hidden = !role.hidden
      learn.textContent = role.hidden ? 'Try a skill' : 'Less'
      learn.setAttribute('aria-expanded',String(!role.hidden))
    }
    guide.add(learn)
    role.append(node('strong', 'Non-technical'),
      node('p', example.plain), node('strong', 'Technical'), node('p', example.technical), safetyCheck(example.surprise))
    panel.append(role)
  }
  guide.add(done)
  const dragged = dock ? draggableGuide(dock,button,'gd.lessonGuide.position.v1',48) : ()=>false
  button.onclick = () => { if(dragged())return; panel.isConnected ? close() : open(true) }
  // Keep the lesson's own narration uninterrupted. At a decision the clip
  // has stopped, so Zahra can speak one short cue beside the question.
  queueMicrotask(() => {
    if (!button.isConnected) return
    if (dock?.parentElement) dock.parentElement.append(dock)
    else if (stage === 'check') open(false)
  })
  return dock ?? button
}
