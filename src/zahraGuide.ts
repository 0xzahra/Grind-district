import { coachBar, mentorMark } from './coachBar.ts'
import { draggableGuide } from './draggableGuide.ts'
import { coachCues, areaCues } from './coachCues.ts'
import './zahraGuide.css'
import { projects } from './labScenarios.ts'
import { practicePicker, runLab } from './practiceLab.ts'
import { spaceForLab } from './playgroundHome.ts'
import type { Practical } from '../api/_practice.ts'
import type { Desk } from './lessonLinks.ts'

export type ZahraArea = 'campus' | 'career' | 'builders' | 'radar' | 'community' | 'creator' | 'robot' | 'governance' | 'market' | 'climate' | 'atlas' | Desk
type Tip = { text: string; check?: [prompt: string, answer: string] }
export const ZAHRA_TIPS: Record<ZahraArea, Tip> = {
  campus: { text: 'Pick one short lesson and try its quick checks. Your first pass goes on your CV. You do not need a wallet.' },
  community: { text: 'Write for one student. What can they do after reading the post? Get permission before publishing a name or a photo.' },
  creator: { text: 'The item and the rights to its artwork are different things. Try a small exhibition budget before you choose a collection.' },
  robot: { text: 'Start with a task the helper can draft but cannot send. In the lab, see what happens when two people book the last seat.' },
  governance: { text: 'Look for the rule that decides who can vote, then check whether a minority can control the outcome.' },
  climate: { text: 'Ask what was measured and who checked it. Compare the claim with what would have happened without the project.' },
  atlas: { text: 'Compare how two networks record the same kind of activity. Fast blocks alone do not tell you who can verify them.' },
  market: { text: 'Compare the cost of a sale with the amount you actually keep. Shoppers see your price, not your margin.' },
  career: { text: 'Plan a work sample and its review. Use your CV to show a finished lesson alongside your own portfolio.' },
  builders: { text: 'Try both sides of a project: write a welcome message for a new player, or sketch how a developer could test the signup flow. Both are useful skills.' },
  radar: { text: 'Compare several clues. Missing or conflicting data means you do not know enough. A green flag is not a guarantee.', check: ['A stranger sends a limited-time reward link. What do you check first?', 'Use the project’s known official channel to verify it. Do not connect your wallet or enter a recovery phrase from that message.'] },
  spot: { text: 'Try one small simulated order. Then look at the price you saw before the order and the price shown after it fills.' },
  perps: { text: 'Use play money to compare how the same price move affects the result at two different leverage settings.' },
  convert: { text: 'Look at how much the preview says you will receive before confirming a practice conversion.' },
  p2p: { text: 'This is a practice desk. Take your time and keep the whole exercise on the desk.', check: ['A practice seller asks for your verification code in a separate chat. What do you do?', 'Stop the deal. Never send a one-time code, password, or recovery phrase to another person.'] },
  stake: { text: 'Compare when your play money becomes available again, not just the displayed reward.' },
  defi: { text: 'Before trying a simulation, say what goes in, what could change, and how you would exit.' },
  sol: { text: 'Try comparing two indicators. When a token check leaves something unknown, treat that as missing evidence.' },
  base: { text: 'Check what the asset represents before looking at its chart. A token that tracks a price is not the same as holding the underlying asset.' },
}

const labs: Record<ZahraArea, Practical> = {
  campus:'builderPaths', career:'builderPaths', builders:'agents', radar:'scams', spot:'risk', perps:'risk',
  convert:'p2pSharks', p2p:'p2pSharks', stake:'airdrops', defi:'risk', sol:'scams', base:'nfts',
  climate:'community', atlas:'airdrops', community:'community', creator:'nfts', robot:'agents', governance:'daos', market:'p2pSharks',
}

/** Local guidance only. Listen for explicit desk actions, not private text,
 * payment details or global input. The listener belongs to the desk's DOM. */
export function createZahraGuide(area: ZahraArea, desk?: HTMLElement, bubble = false) {
  const rail = document.createElement('div')
  rail.className = 'gd-guide-rail'
  const compactContext = __STUDIO_TITLE__ && bubble && area !== 'campus'
  if (compactContext) rail.classList.add('gd-context-bubble')
  const line = (where: ZahraArea) => where === 'campus' || where === 'career' ? coachCues.campus : areaCues[where]
  const coach = coachBar(line(area))
  const play = document.createElement('button')
  play.type = 'button'
  play.className = 'gd-coach-key gd-coach-labs'
  play.textContent = 'Playground'
  play.setAttribute('aria-haspopup','dialog')
  if (!compactContext) coach.add(play)
  const el = document.createElement('details')
  el.className = 'zahra-guide'
  const title = document.createElement('summary')
  const tip = document.createElement('p')
  const check = document.createElement('details')
  const prompt = document.createElement('summary')
  const answer = document.createElement('p')
  check.append(prompt, answer)
  const picker = practicePicker(labs[area])
  // Put the chooser and its action together above the extra reading on short screens.
  el.append(title, ...(!compactContext ? [picker] : []), tip, check)
  rail.append(coach.bar, el)
  if (bubble) {
    rail.classList.add('gd-campus-bubble')
    const toggle = document.createElement('button')
    toggle.type = 'button'
    toggle.className = 'gd-study-bubble'
    const guideLabel = area === 'atlas' ? 'Chain Atlas guide' : area === 'radar' ? 'Rug Radar guide' : area === 'builders' ? 'Builders Hub guide' : area === 'campus' ? 'Campus guide' : 'Trading guide'
    toggle.setAttribute('aria-label', `Zahra · ${guideLabel}`)
    toggle.setAttribute('aria-expanded', 'false')
    mentorMark(toggle, guideLabel)
    const contents = document.createElement('div')
    contents.className = 'gd-campus-bubble-panel'
    contents.hidden = true
    contents.append(coach.bar, el)
    const close = () => {
      contents.hidden = true
      toggle.setAttribute('aria-expanded', 'false')
      coach.dismiss()
    }
    const dragged = __STUDIO_TITLE__ && area === 'campus' ? draggableGuide(rail,toggle,'gd.campusGuide.position.v1',48) : ()=>false
    toggle.onclick = () => {
      if (dragged()) return
      if (!contents.hidden) { close(); return }
      contents.hidden = false
      toggle.setAttribute('aria-expanded', 'true')
      coach.play(true)
    }
    rail.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || contents.hidden) return
      event.preventDefault()
      event.stopPropagation()
      close()
      toggle.focus()
    })
    desk?.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('button,summary')) close()
    }, true)
    if (area === 'campus' && desk) {
      new MutationObserver(() => { if (!desk.querySelector('.lx')) close() })
        .observe(desk, { childList: true })
    }
    rail.append(toggle, contents)
  }
  let current: ZahraArea | undefined, actions = 0
  play.onclick = () => {
    coach.dismiss()
    const lab = labs[current ?? area]
    void runLab(lab, true, area === 'campus' ? {} : { space: spaceForLab(lab) }).then(coach.paint)
  }
  const show = (where: ZahraArea) => {
    if (current === where) return
    el.classList.remove('gd-has-cue')
    current = where
    actions = 0
    const info = ZAHRA_TIPS[where]
    const select = picker.querySelector('select')!
    select.value = labs[where]
    select.dispatchEvent(new Event('change'))
    title.textContent = compactContext ? 'Local tip & safety check' : 'Tips & all labs'
    tip.textContent = info.text
    check.open = false
    el.append(check)
    const [cue, reason] = info.check ?? projects[labs[where]].surprise
    prompt.textContent = cue
    answer.textContent = reason
    coach.say(line(where))
  }
  show(area)
  if (!bubble) coach.welcome()
  // Observe only explicit desk buttons. No input, recording or saved history.
  const action = (e: Event) => {
    if (!rail.isConnected || !(e.target instanceof Element) || rail.contains(e.target) || !e.target.closest('button,summary')) return
    if (++actions !== 2) return
    title.textContent = 'Safety check'
    title.after(check)
    if (el.open) check.open = true
    else el.classList.add('gd-has-cue')
    coach.say(coachCues.safety)
  }
  if (desk && !bubble) desk.addEventListener('click', action)
  else if (!desk && !bubble) queueMicrotask(() => rail.parentElement?.querySelector('.xch-body')?.addEventListener('click', action))
  el.addEventListener('toggle', () => {
    if (!el.open) return
    if (!el.classList.contains('gd-has-cue')) { coach.say(coachCues.select); return }
    el.classList.remove('gd-has-cue')
    check.open = true
  })
  return { el: rail, show }
}
