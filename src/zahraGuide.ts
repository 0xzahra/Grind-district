import './zahraGuide.css'
import { practicePicker } from './practiceLab.ts'
import type { Practical } from '../api/_practice.ts'
import type { Desk } from './lessonLinks.ts'

export type ZahraArea = 'campus' | 'career' | 'builders' | 'radar' | Desk
type Tip = { text: string; check?: [prompt: string, answer: string] }
export const ZAHRA_TIPS: Record<ZahraArea, Tip> = {
  campus: { text: 'Pick one short lesson and try its quick checks. Your first pass goes on your CV. You do not need a wallet.' },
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

/** Authored, local help. No audio autoplay, AI request, save, or reward. */
export function createZahraGuide(area: ZahraArea) {
  const el = document.createElement('details')
  el.className = 'zahra-guide'
  const title = document.createElement('summary')
  title.textContent = 'Zahra’s tip'
  const tip = document.createElement('p')
  const check = document.createElement('details')
  const prompt = document.createElement('summary')
  const answer = document.createElement('p')
  check.append(prompt, answer)
  const labs: Record<ZahraArea, Practical> = {
    campus:'builderPaths', career:'builderPaths', builders:'agents', radar:'scams', spot:'risk', perps:'risk',
    convert:'p2pSharks', p2p:'p2pSharks', stake:'airdrops', defi:'risk', sol:'scams', base:'nfts',
  }
  const picker = practicePicker(labs[area])
  el.append(title, tip, check, picker)
  const show = (where: ZahraArea) => {
    const info = ZAHRA_TIPS[where]
    picker.querySelector('select')!.value = labs[where]
    title.textContent = where === 'spot' || where === 'defi' || where === 'perps' ? 'Zahra’s tip · Quantum AI' : 'Zahra’s tip · Practice'
    tip.textContent = info.text
    check.hidden = !info.check
    check.open = false
    prompt.textContent = info.check?.[0] ?? ''
    answer.textContent = info.check?.[1] ?? ''
  }
  show(area)
  return { el, show }
}
