import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import { marketCatalogButton } from './marketCatalog.ts'
import { bindTradingTheme } from './tradingTheme.ts'
const node=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;if(el instanceof HTMLButtonElement)el.type='button';return el}
import { fdvAtMax, marketCap, researchQuestions, tokenSamples, unlockShare } from './tokenResearchFacts.ts'
import './tokenResearchPractice.css'

const integer = new Intl.NumberFormat('en')
const dollars = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const quote = new Intl.NumberFormat('en', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })
const pct = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })
const marketRows = [
  ['Price / unit', sample => quote.format(sample.price)],
  ['Circulating supply', sample => integer.format(sample.circulating)],
  ['Total supply', sample => integer.format(sample.total)],
  ['Maximum supply', sample => sample.max === null ? 'Not verified' : integer.format(sample.max)],
  ['Market cap', sample => dollars.format(marketCap(sample))],
  ['FDV · known max', sample => {
    const value = fdvAtMax(sample)
    return value === null ? 'Unavailable' : dollars.format(value)
  }],
  ['Buy-side depth', sample => dollars.format(sample.depth)],
  ['Next unlock', sample => integer.format(sample.unlock.units) + ' in ' + sample.unlock.inDays + ' days'],
] satisfies [string, (sample: typeof tokenSamples[number]) => string][]

function fold(title: string, copy: string) {
  const section = node('details', '', 'tr-fold')
  section.append(node('summary', title), node('p', copy))
  return section
}

function fact(label: string, value: string) {
  const el = node('div')
  el.append(node('dt', label), node('dd', value))
  return el
}

type View = 'market' | 'evidence' | 'notebook'

/** Read-only classroom practice, separate from accounts, transfers, grades and certificates. */
export function openTokenResearchPractice(onClose?: () => void): void {
  if (document.querySelector('dialog.gd-token-research[open]')) return
  const opener = document.activeElement
  const dialog = node('dialog', '', 'gd-token-research')
  dialog.lang = 'en'
  dialog.dir = 'ltr'
  dialog.setAttribute('aria-label', 'Token research')
  dialog.addEventListener('keydown', event => event.stopPropagation())
  const head = node('div', '', 'tr-head')
  const brand = node('div')
  brand.append(node('small', 'Playground · Evidence desk'), node('strong', 'Token research'))
  const close = node('button', 'Close', 'tr-close')
  close.onclick = () => dialog.close()
  const theme=bindTradingTheme(dialog)
  const actions=node('div','','tr-actions');actions.append(theme.toggle,close)
  head.append(brand, actions)
  const nav = node('nav', '', 'tr-nav')
  nav.setAttribute('aria-label', 'Research steps')
  const main = node('div', '', 'tr-main')
  const mentor=node('aside','','tr-hint');mentor.setAttribute('role','status')
  const cues: Record<View, string> = { market: 'Compare supply and depth, not just a low unit price.', evidence: 'Read what the record proves. Unknown is an acceptable answer.', notebook: 'Write only what the evidence supports.' }
  const views: [View, string][] = [['market', 'Compare'], ['evidence', 'Evidence'], ['notebook', 'Notebook']]
  const tabs = views.map(([view, title]) => {
    const button = node('button', title)
    button.onclick = () => open(view)
    nav.append(button)
    return button
  })
  let sampleIndex = 0, round = 0, selected = -1

  function intro(title: string, body: string) {
    const heading = node('h2', title)
    heading.tabIndex = -1
    main.append(heading, node('p', body, 'tr-brief'))
    return heading
  }

  function compare() {
    const heading = intro('Same quote, different story', 'Both fictional samples quote $0.25 per token. Find what makes them different, then write an evidence note. These are fictional snapshots, not live prices.')
    const table = node('table')
    table.setAttribute('aria-label', 'Fictional token comparison')
    const header = node('thead'), headerRow = node('tr')
    ;['Snapshot field', ...tokenSamples.map(token => token.name)].forEach(name => {
      const cell = node('th', name)
      cell.scope = 'col'
      headerRow.append(cell)
    })
    header.append(headerRow)
    const values = node('tbody')
    for (const [label, read] of marketRows) {
      const row = node('tr')
      const field = node('th', label)
      field.scope = 'row'
      row.append(field, ...tokenSamples.map(token => node('td', read(token))))
      values.append(row)
    }
    table.append(header, values)
    const worked = fold('Work through an example', 'Canopy: $0.25 × 2,000,000 circulating = $500,000 market cap. The 1,200,000-unit unlock divided by 2,000,000 circulating is 60%. That is the size of the planned unlock relative to today’s float, not a predicted price move.')
    const glossary = fold('How to read these numbers', 'Circulating supply estimates what is available to the public. Total supply is what has been issued and not burned, including locked units. Max supply is the ceiling if one is known. In this lab, FDV = price × maximum supply; other dashboards may use total supply. FDV is a snapshot assumption, not a prediction. Buy-side depth here is the estimated dollar value of bids within 2% below the quote, not volume or market cap. An unlock lets tokens move; it does not establish when or whether they will sell.')
    const rules = node('p', 'Market cap = price × circulating supply. Here FDV = price × known maximum supply.', 'tr-rule')
    const next = node('button', 'Inspect the evidence', 'tr-primary')
    next.onclick = () => open('evidence')
    main.append(table, rules, worked, glossary, next, marketCatalogButton('Browse real CoinGecko quotes separately'))
    return heading
  }

  function evidence() {
    const heading = intro('Check what the record proves', 'Choose a sample and inspect the read-only record. No wallet, token approval or transaction is needed.')
    const switcher = node('div', '', 'tr-switch')
    switcher.setAttribute('role', 'group')
    switcher.setAttribute('aria-label', 'Choose a token record')
    const record = node('article', '', 'tr-record')
    const keys = tokenSamples.map((sample, index) => {
      const key = node('button', sample.name)
      key.onclick = () => { sampleIndex = index; viewRecord() }
      switcher.append(key)
      return key
    })
    const note = node('p', '', 'tr-sr')
    note.setAttribute('role', 'status')
    function viewRecord() {
      const sample = tokenSamples[sampleIndex]!
      keys.forEach((key, index) => key.setAttribute('aria-pressed', String(index === sampleIndex)))
      const fields = node('dl')
      fields.append(
        fact('Mint authority', sample.mint ?? 'Revoked · not set'),
        fact('Freeze authority', sample.freeze ?? 'Revoked · not set'),
        fact('Max supply evidence', sample.max === null ? 'Team target: 20 million. No enforced cap verified.' : 'All 9 million issued. No mint authority remains. Burns can reduce supply.'),
        fact('Scheduled unlock', sample.unlock.allocation + ' · ' + pct.format(unlockShare(sample)) + ' of today’s circulating supply'),
      )
      const line = sample.audit
        ? sample.audit.reviewer + ' reviewed ' + sample.audit.scope.toLowerCase() + ' ' + sample.audit.version + '. Not covered: ' + sample.audit.exclusions.toLowerCase() + '.'
        : 'The project says “audited”, but no report, version or scope was supplied. Mark the claim unverified, not disproven.'
      const report = node('section', '', 'tr-report')
      report.append(node('h3', sample.audit ? 'Sample report published' : 'Audit claim only'), node('p', line))
      record.replaceChildren(node('small', 'Fictional Solana explorer · Token Program'), node('h3', sample.name), fields, report)
      note.textContent = sample.name + ' record shown.'
    }
    viewRecord()
    const limits = fold('What these checks cannot prove', 'On this Solana Token Program mint, a mint authority can issue more units. A freeze authority can freeze or thaw individual token accounts, restricting transfers while frozen. Revoking them removes those specific permissions; it does not verify other contracts, token extensions, liquidity or distribution. A published audit covers defined code and dates. Match the reviewed version to what is deployed; read exclusions and unresolved findings. Neither badge proves safety.')
    const evm = fold('Using an EVM explorer instead?', 'ERC-20 defines an interface, not universal mint or freeze fields. Inspect the specific verified contract: mint roles, who can pause or restrict transfers, and whether an upgradeable proxy can replace the code. Read the current implementation, roles and admin controls. Missing or unverified evidence stays unknown.')
    const next = node('button', 'Write the evidence note', 'tr-primary')
    next.onclick = () => open('notebook')
    const investigate=node('button','Follow the Money · wallet investigation','tr-primary'); investigate.onclick=()=>void import('./followMoneyPractice.ts').then(m=>{if(dialog.open)m.openFollowMoneyPractice()}); main.append(switcher, record, note, limits, evm, next, investigate)
    return heading
  }

  function notebook() {
    const task = researchQuestions[round]
    if (!task) {
      const heading = intro('Research note complete', 'You compared the same price against different supplies, recorded unknowns without inventing a number and checked what permissions and audit claims actually cover.')
      const handoff = node('blockquote', '“Jetty has the larger circulating market cap, but thinner buy-side depth. Canopy’s max-supply valuation is unverified; its published vesting report does not cover the mint permissions or pool.”')
      const replay = node('button', 'Try again', 'tr-primary')
      replay.onclick = () => { round = 0; selected = -1; open('market') }
      main.append(handoff, node('p', 'This is an evidence note, not an investment recommendation or a safety verdict.', 'tr-rule'), replay)
      return heading
    }
    const heading = intro(task.title, task.brief)
    main.prepend(node('small', 'Finding ' + (round + 1) + ' of ' + researchQuestions.length, 'tr-step'))
    const lens = node('button', task.lens === 'market' ? 'Review the numbers' : 'Review the records', 'tr-lens')
    lens.onclick = () => open(task.lens)
    const picks = node('div', '', 'tr-picks')
    picks.setAttribute('role', 'group')
    picks.setAttribute('aria-label', 'Pick the best-supported note')
    const feedback = node('p', '', 'tr-feedback')
    feedback.setAttribute('role', 'status')
    const next = node('button', round + 1 === researchQuestions.length ? 'Finish the note' : 'Next finding', 'tr-primary')
    next.onclick = () => { if (!researchQuestions[round]?.options[selected]?.correct) return; round++; if(round === researchQuestions.length) finishStandalonePractice('tokenResearch'); selected = -1; open('notebook') }
    const choices = task.options.map(({ label }, i) => {
      const key = node('button', label)
      key.onclick = event => {
        selected = i
        respond()
        // Reveal the reasoning for touch or pointer users on a short screen.
        // Keep keyboard focus in place, with the same reasoning announced.
        if (event.detail > 0) feedback.scrollIntoView({ block: 'nearest' })
      }
      picks.append(key)
      return key
    })
    function respond() {
      const result = task!.options[selected]
      choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === selected)))
      next.disabled = !result?.correct
      feedback.classList.toggle('tr-correct', !!result?.correct)
      feedback.textContent = result ? (result.correct ? 'Supported. ' : 'Check the evidence. ') + result.evidence : ''
    }
    respond()
    main.append(lens, picks, feedback, next)
    return heading
  }

  function open(view: View, focus = true) {
    tabs.forEach((button, index) => button.setAttribute('aria-pressed', String(views[index]?.[0] === view)))
    main.replaceChildren()
    const heading = view === 'market' ? compare() : view === 'evidence' ? evidence() : notebook()
    main.scrollTop = 0
    mentor.textContent='Zahra: '+cues[view]
    if (focus) {
      heading.focus({ preventScroll: true })

    }
  }
  dialog.append(head, nav, main, mentor)
  dialog.onclose = () => {
    theme.dispose()
    dialog.remove()
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    onClose?.()
  }
  open('market', false)
  document.body.append(dialog)
  dialog.showModal(); beginStandalonePractice('tokenResearch')
  main.querySelector('h2')?.focus({ preventScroll: true })

}
