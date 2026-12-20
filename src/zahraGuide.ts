import { coachIcon } from './coachIcons.ts'
import { coachBar } from './coachBar.ts'
import { coachCues, areaCues, careerCues } from './coachCues.ts'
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
export function createZahraGuide(area: ZahraArea, desk?: HTMLElement, careerView = 'overview') {
  const rail = document.createElement('div')
  rail.className = 'gd-guide-rail'
  const line = (where: ZahraArea) => where === 'career' ? careerCues[careerView] ?? careerCues.overview! : where === 'campus' ? coachCues.campus : areaCues[where]
  const coach = coachBar(line(area))
  const play = document.createElement('button')
  play.type = 'button'
  play.className = 'gd-coach-key gd-coach-labs'
  coachIcon(play, 'lab', 'Playground')
  play.setAttribute('aria-haspopup','dialog')
  coach.add(play)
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
  el.append(title, picker, tip, check)
  rail.append(coach.bar, el)
  let current: ZahraArea | undefined, actions = 0
  play.onclick = () => {
    coach.dismiss()
    const id = labs[current ?? area]
    void runLab(id, true, area === 'campus' ? {} : area === 'career' ? undefined : { space: spaceForLab(id) }).then(coach.paint)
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
    title.textContent = 'Tips & all labs'
    tip.textContent = info.text
    check.open = false
    el.append(check)
    const [cue, reason] = info.check ?? projects[labs[where]].surprise
    prompt.textContent = cue
    answer.textContent = reason
    coach.say(line(where))
  }
  show(area)
  coach.welcome()
  // Observe only explicit desk buttons. No input, recording or saved history.
  const action = (e: Event) => {
    if (!rail.isConnected || !(e.target instanceof Element) || rail.contains(e.target) || !e.target.closest('button,summary')) return
    if (current === 'career' || ++actions !== 2) return
    title.textContent = 'Safety check'
    title.after(check)
    if (el.open) check.open = false
    else el.classList.add('gd-has-cue')
    coach.say(coachCues.safety)
  }
  if (desk) desk.addEventListener('click', action)
  else queueMicrotask(() => rail.parentElement?.querySelector('.xch-body')?.addEventListener('click', action))
  el.addEventListener('toggle', () => {
    if (!el.open) return
    if (!el.classList.contains('gd-has-cue')) { coach.say(coachCues.select); return }
    el.classList.remove('gd-has-cue')
    check.open = false
  })
  return { el: rail, show }
}
