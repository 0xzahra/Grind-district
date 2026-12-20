import { practicalCourses } from '../api/_practice.ts'
import { PATH_LESSONS } from './worlds.ts'
import { campusDisplaySections } from './campusSections.ts'
import './about.css'

// This is the founder's public receiving address, not a top-up destination.
// Nothing here needs a wallet provider, a balance, a signature or a game save.
const TIP_ADDRESS = '0xb022b646724e3db39ec7b725de95b37e2a971a27'
const PORTFOLIO = 'https://0xzahra.github.io'

const paths = {
  campus: 'M2 9l10-5 10 5-10 5L2 9Zm4 2v5c3 3 9 3 12 0v-5m4-2v6',
  lab: 'M8 3h8m-6 0v6L4 18a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M7 14h10',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16',
  cv: 'M5 3h10l4 4v14H5V3Zm9 0v5h5M9 12h6m-6 4h4',
  heart: 'M12 21 3.8 13C-2 7 6 0 12 6c6-6 14 1 8.2 7L12 21Z',
  arrow: 'M9 6l6 6-6 6',
  link: 'M5 19 19 5M6 5h13v13',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
}
function icon(id: keyof typeof paths) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const path = document.createElementNS(svg.namespaceURI!, 'path')
  path.setAttribute('d', paths[id])
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.append(path)
  return svg
}

function node<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = '') {
  const n = document.createElement(tag)
  n.className = className
  if (text) n.textContent = text
  return n
}

// Used only in Full city, both on Settings → Support and on the About sheet.
export function founderLinks() {
  const group = node('div', 'gd-founder')
  const site = node('a', 'creator-site')
  site.href = PORTFOLIO
  site.target = '_blank'
  site.rel = 'noopener noreferrer'
  site.append(node('span', '', 'Zahra’s portfolio'), icon('link'))

  const tip = node('button', 'creator-tip')
  tip.type = 'button'
  tip.append(icon('heart'), node('span', '', 'Tip Zahra'))
  const panel = node('div', 'creator-info')
  panel.id = 'creator-tip-info'
  panel.hidden = true
  tip.setAttribute('aria-expanded', 'false')
  tip.setAttribute('aria-controls', panel.id)
  const destination = node('code', 'creator-address', TIP_ADDRESS)
  destination.dir = 'ltr'
  destination.dataset.noI18n = ''
  destination.translate = false
  const copy = node('button', 'creator-copy')
  copy.type = 'button'
  copy.append(icon('copy'), node('span', '', 'Copy address'))
  const status = node('span', 'creator-status')
  status.setAttribute('role', 'status')
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(TIP_ADDRESS)
      status.textContent = 'Address copied. No payment sent.'
    } catch {
      status.textContent = 'Copy blocked. Select the address above to copy it manually.'
    }
    if (!panel.hidden && panel.isConnected) status.scrollIntoView({ block: 'nearest' })
  }
  panel.append(
    node('strong', '', 'ETH or native USDC on Base mainnet'),
    node('span', '', 'A tip is an optional payment to Zahra using real money. It adds no game credit, rewards or access.'),
    destination,
    node('span', '', 'Check the full address, network and fee in your own wallet. Do not send bridged USDbC.'),
    copy,
    status,
  )
  tip.onclick = () => {
    panel.hidden = !panel.hidden
    tip.setAttribute('aria-expanded', String(!panel.hidden))
    status.textContent = ''
    if (!panel.hidden) panel.scrollIntoView({ block: 'nearest' })
  }
  group.append(site, tip, panel)
  return group
}

type Destinations = { campus: () => void; lab: () => void; map: () => void; cv: () => void }

export function aboutGame(actions: Destinations) {
  const wrap = node('div', 'gd-about')
  const cover = node('div', 'district-cover')
  cover.append(
    node('span', '', 'BUILD, EARN & OWN'),
    node('strong', '', 'A free Web3 learning game'),
    node('small', '', 'Play in your browser. Start without an account or wallet.'),
  )
  const links = node('div', 'district-paths')
  function route(id: keyof Destinations, label: string, detail: string) {
    const button = node('button', 'district-stop')
    button.type = 'button'
    button.onclick = actions[id]
    if (id === 'lab') button.setAttribute('aria-haspopup', 'dialog')
    const text = node('span', '')
    text.append(node('strong', '', label), node('small', '', detail))
    button.append(icon(id), text, icon('arrow'))
    links.append(button)
  }
  route('campus', 'Campus', PATH_LESSONS.length + ' short lessons across ' + campusDisplaySections.length + ' topics with Zahra')
  route('lab', 'Playground', 'Practise safely in ' + practicalCourses.length + ' labs, from wallets to AI')
  route('cv', 'Profile', 'See your passed lessons and certificates on your game CV')
  route('map', 'City map', 'Explore the 3D city and find places to practise')

  const start = node('section', 'district-start')
  start.setAttribute('aria-label', 'Where to start')
  const hint = (label: string, description: string) => {
    const row = node('p', '')
    row.append(node('strong', '', label), document.createTextNode(' ' + description))
    return row
  }
  start.append(
    hint('New to Web3?', 'Start in Campus with the basics. If you know them already, try a scenario in Playground.'),
    hint('Choose how to practise.', 'Non-technical needs no code. Switch to Technical to work with exact inputs and see how the results change.'),
  )

  const rules = node('details', 'district-rules')
  const summary = node('summary', '', 'Money, certificates and safety')
  summary.append(icon('arrow'))
  rules.append(
    summary,
    node('p', '', 'Trades use play money, never real orders. In-game dollars come from lessons, jobs or optional top-ups and cannot be withdrawn.'),
    node('p', '', 'Passed lessons go on your game CV. Some lessons include a simulation before you pass. You can optionally mint an eligible certificate on Base as proof of completion.'),
    node('p', '', 'Never share your recovery phrase or private key. This game is for education, not financial, legal or investment advice.'),
  )
  const creator = node('footer', 'district-credit')
  creator.append(
    node('strong', '', 'Built in Kano by Zahra Usman'),
    node('small', '', 'ZU LABS LTD · RC 10060779'),
    founderLinks(),
  )
  wrap.append(cover, links, start, rules, creator)
  return wrap
}
