import { courseVisual } from './courseArt.ts'
import type { SkillId } from './logic.ts'

// Pick illustrations for the whole section so adjacent clips never reuse a cover.
const subjects: [RegExp, SkillId][] = [
  [/wallet|keys?|password|custody/i, 'custody'], [/block|ledger/i, 'chainBlocks'],
  [/scam|steal|phish/i, 'redFlags'], [/coins?|trade|price/i, 'spot'],
  [/internet|web|browser/i, 'internet'], [/community|vote/i, 'daos'],
  [/income|earn|payment/i, 'moneyPaths'], [/app|game/i, 'apps'],
  [/swap|fees?/i, 'swapFees'], [/risk|lose|loss/i, 'risk'], [/reward/i, 'staking'],
  [/dollar|cash|money/i, 'money'], [/supply/i, 'marketCaps'], [/history/i, 'chainHistory'],
  [/send|receive|transfer/i, 'stables'], [/market|volume/i, 'flowRead'],
]
const illustrations: SkillId[] = ['useCases', 'building', 'records', 'webEras', 'chainTypes', 'trilemma', 'layers', 'web2Skill', 'agents', 'earnWays']

export function clipVisuals(id: SkillId, cards: string[]) {
  const used = new Set<SkillId>()
  const sequence = cards.map((text, i) => {
    const subject = subjects.find(([test, topic]) => !used.has(topic) && test.test(text))?.[1]
    const choice = i === 0 ? id : subject ?? illustrations.find(topic => !used.has(topic))
      ?? subjects.find(([, topic]) => !used.has(topic))?.[1] ?? id
    used.add(choice)
    return choice
  })
  return (i: number) => {
    if (id === 'internet' && i < 5) return networkScene(i)
    return courseVisual(sequence[i] ?? id, 'lx-stage-art')
  }
}

function networkScene(i: number) {
  const art = document.createElement('div')
  art.className = 'network-scene'
  const phone = `<rect x="-29" y="-51" width="58" height="102" rx="11" fill="#152630" stroke="#b3ffec" stroke-width="3"/>
    <rect x="-23" y="-43" width="46" height="83" rx="6" fill="url(#screen)"/>
    <path d="M-7 -39H7M-5 45H5" stroke="#102b35" stroke-width="4" stroke-linecap="round"/>
    <path d="M-10 0l8 8 15-18" fill="none" stroke="#083e44" stroke-width="5" stroke-linecap="round"/>`
  const servers = [-34, 0, 34].map(y => `<g transform="translate(0 ${y})"><rect x="-54" y="-15" width="108" height="30" rx="6" fill="url(#metal)" stroke="#88bac8"/>
    <path d="M-41 -4h36M-41 4h36" stroke="#203850" stroke-width="4"/><circle cx="36" r="4" fill="#66ffd6"/><circle cx="22" r="4" fill="#ffc470"/></g>`).join('')
  const node = (x: number, y: number, s: number, drawing: string) => `<g transform="translate(${x} ${y}) scale(${s})">${drawing}</g>`
  const globe = '<g fill="none" stroke="#6ce4dc" stroke-width="3"><circle r="59"/><ellipse rx="28" ry="59"/><ellipse rx="59" ry="21"/><path d="M0-59V59M-59 0H59"/></g>'
  const packet = '<rect x="-10" y="-10" width="20" height="20" fill="#ffcb80" rx="5"/>'
  const link = '<path class="data-link" d="M64 139H256" stroke="#73ffdb" stroke-width="4" stroke-dasharray="5 7"/>'
  const people = '<circle r="25" fill="#355074" stroke="#8be1fa"/><circle cy="-7" r="7" fill="#fff"/><path d="M-13 13Q0-10 13 13Z" fill="#fff"/>'
  const scenes = [
    node(183, 119, 1.42, globe) + node(89, 163, 1.17, phone),
    node(160, 144, 1.88, servers),
    link + node(57, 139, 1, phone) + node(238, 139, 1.05, servers) + node(117, 139, .72, packet) + node(149, 139, .72, packet),
    '<path class="data-link" d="M65 185L160 65L255 185Z" fill="none" stroke="#9de9ce" stroke-dasharray="8 6" stroke-width="3"/>' +
      node(65, 185, 1.25, people) + node(160, 65, 1.25, people) + node(255, 185, 1.25, people) + node(160, 151, .55, globe),
    link + node(61, 139, .84, phone) + node(257, 139, .8, servers) + node(154, 139, .75, globe),
  ]
  art.innerHTML = `<svg viewBox="0 0 320 272" aria-hidden="true"><defs>
    <linearGradient id="screen" x2=".8" y2="1"><stop stop-color="#92f7d6"/><stop offset="1" stop-color="#49b6db"/></linearGradient>
    <linearGradient id="metal" x2=".1" y2="1"><stop stop-color="#6087a9"/><stop offset="1" stop-color="#1e3453"/></linearGradient>
    </defs><g class="ca-body">${scenes[i]}</g></svg>`
  return art
}
