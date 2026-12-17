// Optional no-code Playground. All drafts are local to this mount. The host supplies
// only the practice wallet; no account, signer, agent, model or chain SDK is used.
import { node } from './fieldExercise.ts'
import './makerStudio.css'

type Kind = 'agent' | 'token'
type Receipt = { kind: Kind; receiptId: string; amount: number }
type Options = {
  mode: Kind
  funds: {
    balance: () => number
    spend: (amount: number, receiptId: string) => 'ok' | 'insufficient' | 'duplicate'
  }
  onComplete: (receipt: Receipt) => void
  onClose: () => void
  onCue?: (message: string) => void
}
const cost = { agent: 2, token: 3 }
const jobs = [
  { label: 'Draft event reminders', source: 'Campus notice board', input: 'Design clinic: Hall B, Thursday at 2 pm.', draft: 'See you in Hall B on Thursday at 2 pm for the design clinic.' },
  { label: 'Caption an artwork', source: 'Exhibit labels', input: 'Blue Hour, 2026. Indigo ink on cotton.', draft: 'Blue Hour (2026) explores indigo ink on cotton.' },
  { label: 'Organise a study plan', source: 'Lesson list', input: 'Wallet safety: 8 min. Quiz: 2 min.', draft: 'Allow 10 minutes. Read about wallet safety first, then take the quiz.' },
]
const money = (value: number) => '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const count = (value: number) => value.toLocaleString('en-US')
let serial = 0
const newId = (kind: Kind) => 'lab-' + kind + '-' + (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + (++serial))

function key(label: string, action: () => void, primary = false) {
  const el = node('button', label, primary ? 'mk-main' : 'mk-link')
  el.onclick = action
  return el
}
function field(label: string, input: HTMLElement) {
  const box = node('label', '', 'mk-field')
  if (input instanceof HTMLSelectElement) input.setAttribute('aria-label', label)
  box.append(node('span', label), input)
  return box
}
function write(value: string, hint: string, limit: number) {
  const input = node('input')
  input.type = 'text'
  input.value = value
  input.required = true
  input.maxLength = limit
  input.autocomplete = 'off'
  input.placeholder = hint
  input.dir = 'auto'
  input.oninput = () => input.setCustomValidity('')
  return input
}
function pick(labels: string[], index: number) {
  const select = node('select')
  for (const text of labels) select.add(new Option(text))
  select.selectedIndex = index
  return select
}
function summary(rows: [string, string][]) {
  const list = node('dl', '', 'mk-spec')
  for (const [what, value] of rows) {
    const entry = node('dd', value)
    entry.dir = 'auto'
    list.append(node('dt', what), entry)
  }
  return list
}

// Only a successful, reviewed action emits a receipt. The optional mint is a
// separate transaction, never a prerequisite for keeping the simulated agent.
export function mountMakerStudio(container: HTMLElement, options: Options): () => void {
  const { funds, onCue } = options
  const box = node('section', '', 'gd-maker')
  box.lang = 'en'
  box.dir = 'ltr'
  box.setAttribute('aria-label', 'Playground creator studio')
  container.append(box)
  const agent = { name: '', purpose: '', job: 0 }
  const token = { name: '', symbol: '', supply: '1000', share: '70', fee: 0, destination: 0 }
  const receipts: Partial<Record<Kind, Receipt & { left: number }>> = {}
  const ids = { agent: newId('agent'), token: newId('token') }
  let closed = false
  let step = 0
  const available = () => {
    const amount = funds.balance()
    return Number.isFinite(amount) && amount >= 0 ? amount : 0
  }
  const cleanup = () => { closed = true; box.remove(); box.replaceChildren() }
  function close() { if (!closed) { cleanup(); options.onClose() } }
  function start(kind: Kind, stage: 1 | 2 | 3, title: string, cue: string) {
    ++step
    const line = node('div', '', 'mk-line')
    const phase = node('span', (kind === 'agent' ? 'Agent' : 'Token') + ' · ' + stage + '/3')
    line.append(phase, node('span', 'Practice · ' + money(available())))
    const heading = node('h3', title)
    heading.tabIndex = -1
    box.replaceChildren(line, heading)
    // A focusable heading also brings the new step into the parent scrollport.
    if (step > 1) {
      heading.focus({ preventScroll: true })
      line.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    onCue?.(cue)
  }
  function editor(kind: Kind) {
    const robot = kind === 'agent'
    start(kind, 1, robot ? 'Build a helper' : 'Design a token', robot
      ? 'Give your helper one job. Check its draft before you create it.'
      : 'Pick the name and symbol yourself. Notice who gets the first supply.')
    const linked = !!receipts.agent && !robot
    const form = node('form', '', 'mk-fields')
    form.autocomplete = 'off'
    const name = write(robot ? agent.name : token.name, robot ? 'e.g. Campus Scout' : 'e.g. Studio Pass', 32)
    const useSample = key('Use example', () => {
      if (robot) {
        name.value = 'Campus Scout'
        purpose.value = 'Help students remember when a workshop starts.'
        workflow.selectedIndex = 0
      } else {
        name.value = 'Studio Pass'
        symbol.value = 'STP'
      }
      name.setCustomValidity('')
      purpose.setCustomValidity('')
      symbol.setCustomValidity('')
      name.focus()
    })
    const tip = node('div', '', 'mk-prompt')
    tip.append(node('small', 'Use made-up details only.'), useSample)
    const purpose = write(agent.purpose, 'What should it help with?', 120)
    const workflow = pick(jobs.map(job => job.label), agent.job)
    const symbol = write(token.symbol, 'e.g. STP', 8)
    symbol.autocapitalize = 'characters'
    symbol.spellcheck = false
    const supply = write(token.supply, '1000', 7)
    const share = write(token.share, '70', 3)
    supply.inputMode = share.inputMode = 'numeric'
    const fee = pick(['No fee', '1%', '2%'], token.fee)
    const destination = pick(['Group treasury', 'Project upkeep'], token.destination)
    const incentive = field('Fee destination', destination)
    fee.onchange = () => { incentive.hidden = fee.selectedIndex === 0 }
    incentive.hidden = token.fee === 0
    if (linked) form.append(node('p', 'Optional add-on for ' + agent.name + '. The helper works without it.', 'mk-muted'))
    form.append(tip, field(robot ? 'Agent name' : 'Token name', name))
    if (robot) {
      form.append(field('Purpose', purpose), field('Workflow', workflow),
        node('p', 'Runs only when you test it. Drafts need human review. No publishing or wallet access.', 'mk-muted'))
    } else {
      const cols = node('div', '', 'mk-pair')
      cols.append(field('Symbol', symbol), field('Fixed supply', supply))
      const split = node('p', '', 'mk-muted')
      const update = () => {
        const info = allocation(supply.value, share.value)
        split.textContent = info ? count(info.members) + ' for members · ' + count(info.pool) + ' for the treasury' : 'Use 100 to 1,000,000 whole units and 1 to 99%.'
      }
      for (const el of [share, supply]) el.addEventListener('input', update)
      update()
      const optional = node('details', '', 'mk-addons')
      optional.append(node('summary', 'Transfer fee · ' + (token.fee ? token.fee + '%' : 'optional')), field('Fee per transfer', fee), incentive)
      fee.addEventListener('change', () => { optional.querySelector('summary')!.textContent = 'Transfer fee · ' + fee.options[fee.selectedIndex].text })
      form.append(cols, field('Members’ share (%)', share), split, optional)
    }
    const review = node('button', robot ? 'Review agent' : 'Review token', 'mk-main')
    review.type = 'submit'
    form.append(review)
    if (linked) form.append(key('Back to agent · no mint', () => receipt('agent')))
    const revision = step
    form.onsubmit = e => {
      e.preventDefault()
      if (closed || step !== revision) return
      function invalid(input: HTMLInputElement, error: string) {
        input.setCustomValidity(error)
        input.reportValidity()
      }
      if (name.value.trim().length < 2) return invalid(name, 'Choose a name with at least two characters.')
      if (robot) {
        if (purpose.value.trim().length < 5) return invalid(purpose, 'Describe one task for your helper.')
        Object.assign(agent, { name: name.value.trim(), purpose: purpose.value.trim(), job: workflow.selectedIndex })
      } else {
        if (!/^[a-z][a-z0-9]{1,7}$/i.test(symbol.value.trim())) return invalid(symbol, 'Use 2–8 letters or digits, starting with a letter.')
        if (!allocation(supply.value, '50')) return invalid(supply, 'Enter 100 to 1,000,000 whole units without commas.')
        if (!allocation(supply.value, share.value)) return invalid(share, 'Enter a whole percentage from 1 to 99.')
        Object.assign(token, { name: name.value.trim(), symbol: symbol.value.trim().toUpperCase(), supply: supply.value, share: share.value,
          fee: fee.selectedIndex, destination: destination.selectedIndex })
      }
      preview(kind)
    }
    box.append(form)
  }
  function agentTest() {
    const job = jobs[agent.job]
    const test = node('div', '', 'mk-inbox')
    const message = node('p', job.input)
    const answer = node('p', job.draft)
    let privateCase = false
    const change = key('Test a private request', () => {
      privateCase = !privateCase
      message.textContent = privateCase ? 'Add the students’ private numbers.' : job.input
      answer.textContent = privateCase ? 'Blocked. This helper may only read the sample source, not private contacts.' : job.draft
      change.textContent = privateCase ? 'Show original request' : 'Test a private request'
    })
    answer.setAttribute('aria-live', 'polite')
    test.append(node('strong', 'Sample run · ' + job.source), message, node('small', 'Draft for review'), answer, change)
    return test
  }
  function tokenPlan() {
    const { members, pool } = allocation(token.supply, token.share)!
    const bar = node('div', '', 'mk-split')
    bar.style.setProperty('--members', (100 * members / Number(token.supply)) + '%')
    bar.setAttribute('aria-hidden', 'true')
    const chart = node('div', '', 'mk-chart')
    chart.append(bar, node('p', count(members) + ' for members · ' + count(pool) + ' for the treasury'))
    const payee = token.destination ? 'project upkeep' : 'group treasury'
    const note = token.fee ? 'For every 100 units sent, ' + (100 - token.fee) + ' arrive. The ' + token.fee + '% fee goes to ' + payee + '.'
      : 'No transfer fee. Moving 100 units delivers all 100.'
    chart.append(node('small', note))
    return chart
  }
  function preview(kind: Kind) {
    const robot = kind === 'agent'
    start(kind, 2, robot ? 'Check your helper' : 'Check the mint', robot
      ? 'Try a private request. Your helper should refuse it.'
      : 'Check the symbol, supply and one-time gas cost before minting.')
    if (robot) {
      box.append(summary([['Name', agent.name], ['Purpose', agent.purpose], ['Workflow', jobs[agent.job].label]]), agentTest())
    } else {
      const rows: [string, string][] = [['Name', token.name], ['Symbol', token.symbol], ['Fixed supply', count(Number(token.supply))]]
      if (receipts.agent) rows.push(['For', agent.name])
      box.append(summary(rows), tokenPlan(), node('p', 'Check the public label. On a real chain, a name or symbol can be hard to change.', 'mk-muted'))
    }
    const charge = cost[kind]
    const error = node('p', '', 'mk-alert')
    error.setAttribute('role', 'alert')
    error.hidden = true
    const price = node('div', '', 'mk-price')
    const balance = available()
    price.append(summary([[robot ? 'Setup fee' : 'Mint gas', money(charge)], ['After fee', balance >= charge ? money(balance - charge) : 'Not enough']]),
      node('small', robot ? 'Play money only. No token or recurring fee.' : 'Practice only. No network or real token.'))
    const revision = step
    function warn(message: string) {
      error.hidden = false
      error.textContent = message
      error.tabIndex = -1
      error.focus()
    }
    const low = () => {
      approve.textContent = 'Refresh practice balance'
      warn('Not enough play money. Your draft is here. Reset the budget in the Playground practice wallet, then try again.')
    }
    const approve = key((robot ? 'Create agent' : 'Mint token') + ' · ' + money(charge), () => {
      if (closed || step !== revision || approve.disabled || receipts[kind] || !box.isConnected) return
      const now = available()
      if (now < charge) return low()
      if (now !== balance || !error.hidden) {
        preview(kind)
        return
      }
      approve.disabled = true
      const receiptId = ids[kind]
      const result = funds.spend(charge, receiptId)
      if (result !== 'ok') {
        if (result === 'insufficient') { approve.disabled = false; low() }
        else warn('This practice receipt was already used. Check your practice wallet. No second charge.')
        return
      }
      receipts[kind] = { kind, receiptId, amount: charge, left: available() }
      receipt(kind)
      options.onComplete({ kind, receiptId, amount: charge })
    }, true)
    box.append(price, error, approve, key('Edit details', () => editor(kind)))
    if (balance < charge) low()
  }
  function receipt(kind: Kind) {
    const robot = kind === 'agent'
    const record = receipts[kind]!
    start(kind, 3, robot ? 'Agent created' : 'Token minted', robot
      ? 'Your helper is ready here. A token is optional and has its own fee.'
      : 'Read the receipt. The mint happened only in this exercise.')
    const title = node('div', '', 'mk-seal')
    title.append(node('small', 'Simulated receipt · ' + record.receiptId.slice(-8)), node('strong', robot ? agent.name : token.name + ' · ' + token.symbol))
    const details: [string, string][] = robot ? [['Workflow', jobs[agent.job].label], ['Permission', 'Draft only']]
      : [['Supply', count(Number(token.supply))], ['Linked agent', receipts.agent ? agent.name : 'None']]
    details.push([robot ? 'Setup paid' : 'Gas paid', money(record.amount)], ['Balance after', money(record.left)])
    title.append(summary(details))
    box.append(title)
    if (robot) {
      box.append(node('p', 'You can stop here. A token is optional and costs ' + money(cost.token) + ' in practice gas.'),
        key('Finish without a token', close, true), key('Design an optional token', () => editor('token')))
    } else {
      box.append(tokenPlan(), node('p', 'These units exist only in this exercise. They have no cash value.'), key('Finish practice', close, true))
    }
  }
  editor(options.mode)
  return cleanup
}

// Give the remaining whole units to the treasury, including any rounding dust.
function allocation(supply: string, share: string) {
  const units = Number(supply), percent = Number(share)
  if (!/^\d+$/.test(supply) || !/^\d+$/.test(share) || units < 100 || units > 1_000_000 || percent < 1 || percent > 99) return null
  const members = Math.floor(units * percent / 100)
  return { members, pool: units - members }
}
