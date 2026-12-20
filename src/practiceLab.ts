import { brandPracticeEntry } from './brandPracticeEntry.ts'
import { runPlaygroundHome, spaceForLab, type PlaygroundStart } from './playgroundHome.ts'
import { coachBar } from './coachBar.ts'
import { practiceBadge } from './practiceBadge.ts'
import { practiceCue, type PracticeCuePhase } from './practiceCues.ts'
import { addMakerEntry } from './makerEntry.ts'
import { isWorkspace, type PlaygroundCategoryId } from './playgroundWorkspaceData.ts'
import { PLAYGROUND_CATEGORIES, PLAYGROUND_LABELS, mountTradingHub } from './playgroundCategories.ts'
import { addTradingPracticeEntries } from './tradingPracticeEntry.ts'
import { getSave } from './state.ts'
import { makePracticeWallet, type PracticeWallet } from './practiceWallet.ts'
import { addWorkshop } from './workshopButton.ts'
import { practicalCourses, simulate, type Practical, type Attempt } from '../api/_practice.ts'
import { track } from './track.ts'
import { fieldExercise, node, safetyCheck } from './fieldExercise.ts'
import { projects } from './labScenarios.ts'
import './practiceLab.css'

type Case = {
  name: string; brief: string; units: string; control: string; metric: string
  maths: string; alert: string; hint: string; done: string
}
export const cases: Record<Practical, Case> = {
  risk: {
    name: 'Trading & DeFi', brief: 'Use the tighter exit on at least 4 units. Keep the simulated loss at $10 or less.',
    units: 'Units', control: 'Tighten the exit from $5 to $2', metric: 'Simulated loss',
    maths: 'Units × exit distance ($5 or $2). This calculator assumes an exact fill. Gaps, fees and slippage can increase losses.',
    alert: 'A “guaranteed” signal ignores fill risk. Test the downside first.', hint: 'Multiply the number of units by the distance to your exit.',
    done: 'You sized an order against a loss limit. Compare the fill price in Spot with a swap quote in DeFi.',
  },
  nfts: {
    name: 'Creator launchpad', brief: 'Prepare at least 4 prints for a digital exhibition. Each costs 3 credits. A licence for the artwork costs 5. Stay within 20 credits.',
    units: 'Editions', control: 'Obtain the artwork licence', metric: 'Cost in credits',
    maths: 'Budget = 3 × supply + licence. A token ID identifies an edition. Reproduction rights depend on the licence.',
    alert: 'A listing can copy another artist’s image. Verify permission with the artist.', hint: 'Reserve the licence cost before choosing the edition size.',
    done: 'Your mock release has a rights budget and a supply limit. No asset was minted.',
  },
  daos: {
    name: 'DAO governance', brief: 'A proposal has 18 of 30 votes needed for quorum. Invite independent groups of 3. New groups must have at most half the final votes. Publish the allocation.',
    units: 'Groups', control: 'Publish the voting allocation', metric: 'Votes present',
    maths: 'Participation = 18 + 3 × groups. Check 3 × groups / participation ≤ 0.5. Quorum alone cannot approve a proposal.',
    alert: 'Several accounts can have one controller. Check delegation concentration.', hint: 'Compare the additional votes with the original 18.',
    done: 'You reached quorum and disclosed voting power. Members still need to vote on the proposal.',
  },
  agents: {
    name: 'AI agents & vibe coding', brief: 'Design a campus booking helper. Run at least 3 test bookings at 2 minutes each. Reserve 2 minutes for human review. You have 10 minutes.',
    units: 'Test bookings', control: 'Require approval before sending', metric: 'Minutes used',
    maths: 'Time = 2 × tests + review. Prototype with fake records. Test a duplicate booking, a full room and a cancellation before enabling writes.',
    alert: 'Never give an assistant a private wallet key. Limit its permissions.', hint: 'Reserve human review time even when the draft looks convincing.',
    done: 'Your test plan separates drafting from sending. Find a suitable project role in Builders Hub.',
  },
  airdrops: {
    name: 'Airdrops, nodes & Sybil checks', brief: 'Review a mock node grant. Each operator runs 3 nodes. Give one place per eligible operator. Cover at least 7 operators with 8 places.',
    units: 'Operators', control: 'Check distinct operators', metric: 'Places allocated',
    maths: 'Allocating by node triples the count. Group operator records before allocation and allow appeals for shared infrastructure.',
    alert: 'Multiple nodes alone do not prove fraud. Never pay an unlock fee to claim a grant.', hint: 'Count eligible operators once, regardless of node count.',
    done: 'You applied a fair limit. Actual airdrops have different rules and no guaranteed payout.',
  },
  p2pSharks: {
    name: 'P2P & stablecoin arbitrage', brief: 'Compare two fictional quotes with a $4 spread per lot and $12 total costs. Find a positive difference within a 6-lot limit. Verify settlement.',
    units: 'Lots', control: 'Check settled funds and payer identity', metric: 'Net difference',
    maths: 'Net = 4 × lots − 12. Quotes are hypothetical. A depeg, delay or reversal can erase the spread.',
    alert: 'A payment screenshot can be edited. Check the account directly before releasing anything.', hint: 'Cover the fixed costs first. Respect the lot cap.',
    done: 'You compared net quotes and checked the payment. No money moved.',
  },
  community: {
    name: 'InfoFi & community growth', brief: 'Prepare at least 4 posts about a sponsored campus event. Allow one minute to write and another to verify and disclose each one. You have 12 minutes.',
    units: 'Posts', control: 'Check sources and disclose sponsorship', metric: 'Minutes used',
    maths: 'Time = posts × (writing + review). Measure completed registrations separately from impressions.',
    alert: 'A paid mention without disclosure can mislead your audience.', hint: 'Leave time to check every post against the event organiser’s announcement.',
    done: 'You made a transparent publishing plan. Compare registrations with views after the event.',
  },
  scams: {
    name: 'Bug bounty & security', brief: 'A fictional support log contains 10 lines. The first 7 include personal information. Redact them, keep at least one safe line and choose a private reporting channel.',
    units: 'Leading lines redacted', control: 'Send privately to the approved team', metric: 'Lines retained',
    maths: 'Retained = 10 − redacted. Check the programme scope and use a minimal synthetic example. Keep user data out of the report.',
    alert: 'Someone asks for the raw log in a public chat. Keep private data out of the thread.', hint: 'Keep a safe example while removing all seven sensitive lines.',
    done: 'You prepared a redacted report. No message was sent.',
  },
  builderPaths: {
    name: 'Earning Map & career tracks', brief: 'Plan one week of portfolio work. Allow at least 4 hours for a sample and 2 hours for review. Stay within 7 hours.',
    units: 'Hours building', control: 'Reserve a peer review', metric: 'Hours planned',
    maths: 'Time = production + review. For a technical role, show a tested prototype. For a community role, show a reviewed onboarding guide.',
    alert: 'Paying an application fee for a promised job is a warning sign.', hint: 'Budget for feedback before you share your work.',
    done: 'You planned a reviewed sample. A completed course goes on your CV as learning, not employment.',
  },
}
// This marker is one public constraint from the brief, not a score or a
// solution. Derive the scale and current value from the same local model as
// before. Only the submitted attempt can determine whether a plan passes.
const limits: Record<Practical, [number, string]> = {
  risk: [10, '$10 limit'],
  nfts: [20, '20-credit budget'],
  daos: [30, '30 votes for quorum'],
  agents: [10, '10 minutes available'],
  airdrops: [8, '8 places available'],
  p2pSharks: [0, 'Above $0 · at most 6 lots'],
  community: [12, '12 minutes available'],
  scams: [1, 'Keep at least 1 safe line'],
  builderPaths: [7, '7 hours available'],
}
function readout(id: Practical) {
  const [target, goal] = limits[id]
  const result = node('output')
  const metric = node('strong')
  metric.dir = 'ltr'
  const measure = node('span', cases[id].metric)
  measure.append(node('small', goal))
  const marker = node('span', '', 'gd-lab-meter')
  marker.setAttribute('aria-hidden', 'true')
  result.append(measure, metric, marker)
  const ends = [1, 10].flatMap(units => [false, true].map(control => simulate(id, { units, control }).value))
  const min = Math.min(...ends, 0)
  const max = Math.max(...ends, target)
  const fraction = (n: number) => (100 * (n - min) / (max - min)) + '%'
  marker.style.setProperty('--target', fraction(target))
  const dollars = id === 'risk' || id === 'p2pSharks'
  function show(n: number | null) {
    marker.hidden = n === null
    if (n === null) { metric.textContent = '—'; return }
    metric.textContent = (n < 0 ? '−' : '') + (dollars ? '$' : '') + Math.abs(n)
    marker.style.setProperty('--fill', fraction(n))
  }
  return { result, show }
}

function labSelect(first: Practical) {
  const sel = node('select')
  sel.setAttribute('aria-label','Choose a playground')
  for (const key of practicalCourses) {
    const option = node('option',cases[key].name)
    option.value = key
    sel.append(option)
  }
  sel.value = first
  return sel
}

// The academic course IDs and gated assessment paths remain unchanged.
// Career planning is available from its course and Builder Hub; peer trading
// sits inside Trading & DeFi rather than appearing twice in the directory.
function playgroundHeading(id: Practical, standalone: boolean): string {
  if (!standalone) return cases[id].name
  if (id in PLAYGROUND_LABELS) return PLAYGROUND_LABELS[id as PlaygroundCategoryId]
  return cases[id].name
}

function workspaceSelect(first: Practical) {
  const sel = node('select')
  sel.setAttribute('aria-label','Choose a playground')
  for (const cat of PLAYGROUND_CATEGORIES) {
    sel.add(new Option(cat.label, cat.id))
  }
  if (!PLAYGROUND_CATEGORIES.some(c => c.id === first)) {
    sel.add(new Option(cases[first].name, first))
  }
  sel.value = first
  return sel
}

export function runLab(id: Practical, standalone = false, start?: PlaygroundStart): Promise<Attempt | null> {
  if (!standalone || (id === 'builderPaths' && !start)) return runLegacyLab(id, standalone)
  return runPlaygroundHome(start ?? (id === 'risk' ? {} : { space: spaceForLab(id) }), async (space, from) => {
    const resume = () => { if (from.isConnected) from.focus({ preventScroll: true }) }
    const workspaces = { brand: 'brand', vibe: 'vibeCoding', p2p: 'p2p', arbitrage: 'arbitrage', contracts: 'contracts' } as const
    const key = workspaces[space as keyof typeof workspaces]
    if (key) {
      const { openPracticeWorkspace } = await import('./playgroundWorkspaces.ts')
      if (from.isConnected && from.closest('dialog')?.open)
        openPracticeWorkspace(key, makePracticeWallet(getSave().ledger), false, resume)
      return
    }
    const more = { trading: 'risk', dao: 'daos', agents: 'agents', airdrop: 'airdrops', bounty: 'scams', 'creator-workshop': 'nfts' } as const
    await runLegacyLab(more[space as keyof typeof more] ?? 'risk', true)
    resume()
  })
}
function runLegacyLab(id: Practical, standalone = false, makerWallet?: PracticeWallet): Promise<Attempt | null> {
  const wallet = standalone ? makerWallet ?? makePracticeWallet(getSave().ledger) : undefined
  const c = cases[id]
  const dlg = node('dialog', '', 'gd-lab')
  dlg.setAttribute('aria-label', c.name)
  if (standalone) dlg.classList.add('gd-lab-standalone')
  dlg.addEventListener('keydown', event => event.stopPropagation())
  const header = node('div', '', 'gd-lab-head')
  const eyebrow = node('small', standalone ? 'Playground' : 'Campus')
  const position = standalone ? practiceBadge() : node('span', 'Practical check')
  const leave = node('button', '', 'gd-lab-close')
  leave.title = standalone ? 'Close' : 'Leave for now'
  leave.setAttribute('aria-label', leave.title)
  const cue = (phase: PracticeCuePhase) => practiceCue(id, phase)
  const guide = coachBar(cue('intro'), false, true, true)
  header.append(eyebrow, position)
  // Keep optional Life Skills out of certificate checks and the nine scored labs.
  if (standalone) addWorkshop(header, 'people', guide.dismiss)
  header.append(leave)
  const headingText = playgroundHeading(id, standalone)
  const headline = node('div', '', 'gd-lab-title')
  headline.append(node('h2', headingText))
  let directory: HTMLElement | null = null
  if (standalone) {
    const select = workspaceSelect(id)
    const switchCategory = async (key: string, returnFocus?: HTMLElement) => {
      if (isWorkspace(key) && wallet) {
        select.value = id
        select.disabled = true
        try {
          const { openPracticeWorkspace } = await import('./playgroundWorkspaces.ts')
          if (dlg.open) {
            guide.dismiss()
            openPracticeWorkspace(key, wallet, tech, () => (returnFocus ?? select).focus({ preventScroll: true }))
          }
        } catch { guide.say('This workspace could not load. Please try again.') }
        finally { select.disabled = false }
        return
      }
      if (key === id) return
      dlg.close()
      void runLegacyLab(key as Practical, true, wallet)
    }
    select.onchange = () => { void switchCategory(select.value, select) }
    headline.append(select)

    directory = node('nav', '', 'gd-pg-directory')
    directory.setAttribute('aria-label', 'Playground categories')
    for (const cat of PLAYGROUND_CATEGORIES) {
      const chip = node('button', cat.short, 'gd-pg-chip')
      chip.type = 'button'
      chip.dataset.category = cat.id
      chip.title = cat.label
      chip.setAttribute('aria-label', cat.label)
      if (cat.id === id) chip.setAttribute('aria-current', 'page')
      chip.onclick = () => { void switchCategory(cat.id, chip) }
      directory.append(chip)
    }
  }
  const modes = node('div', '', 'gd-modes')
  modes.setAttribute('role','group')
  modes.setAttribute('aria-label','Playground mode')
  const plain = node('button', 'Non-technical', 'gd-mode-plain')
  const technical = node('button', 'Technical', 'gd-mode-tech')
  const aiModes = standalone && id === 'agents'
  const plainTip = node('span', aiModes ? 'No code · guided examples' : 'No code · guided controls', 'gd-mode-note')
  const techTip = node('span', aiModes ? 'Exact inputs & review notes' : 'Exact values & formulas', 'gd-mode-note')
  plainTip.id = 'gd-plain-help'
  techTip.id = 'gd-tech-help'
  plain.setAttribute('aria-describedby', plainTip.id)
  technical.setAttribute('aria-describedby', techTip.id)
  plain.setAttribute('aria-label', 'Non-technical')
  technical.setAttribute('aria-label', 'Technical')
  plain.append(plainTip)
  technical.append(techTip)
  modes.append(plain, technical)
  let tech = false
  const rule = node('div', '', 'gd-rule')
  const field = fieldExercise(id, false)
  field.box.addEventListener('click', e => {
    if (e.target instanceof Element && e.target.closest('.gd-field-picks button')) guide.say(cue('compare'))
  })
  const slider = node('input')
  slider.type = 'range'
  slider.setAttribute('aria-label',c.units)
  slider.min = '1'; slider.max = '10'; slider.value = '1'
  const amount = node('strong')
  const inputValue = node('span')
  amount.append(node('span', c.units), inputValue)
  const label = node('label')
  label.append(amount, slider)
  const opt = node('input')
  opt.type = 'checkbox'
  const guard = node('label', '', 'gd-guard')
  guard.append(opt, node('span', c.control))
  const { result, show } = readout(id)
  const numeric = node('input')
  numeric.type = 'number'
  numeric.min = '1'; numeric.max = '10'; numeric.step = '1'
  numeric.setAttribute('aria-label',c.units)
  numeric.inputMode = 'numeric'
  numeric.value = '1'
  numeric.required = true
  const numericLabel = node('label', c.units + ' (1–10)')
  numericLabel.append(numeric)
  rule.append(numericLabel, node('p', c.maths))
  const mentor = node('aside')
  const feedback = node('p')
  feedback.setAttribute('role','status')
  feedback.tabIndex = -1
  const surprise = safetyCheck(projects[id].surprise)
  surprise.hidden = true
  const explain = node('details', '', 'gd-explain')
  explain.append(node('summary','Explain this step'), node('p', c.hint), node('p',c.alert))
  mentor.append(feedback, explain, surprise)
  const run = node('button','Test my plan')
  const state = (): Attempt => ({units: slider.valueAsNumber, control: opt.checked})
  const update = () => {
    const a = state()
    const model = simulate(id, a)
    inputValue.textContent = String(a.units)
    const fill = (a.units - Number(slider.min)) / (Number(slider.max) - Number(slider.min))
    slider.style.setProperty('--fraction', (100 * fill) + '%')
    if (numeric.valueAsNumber !== a.units) numeric.value = String(a.units)
    show(model.value)
    field.refresh(a, tech)
    feedback.textContent = !a.control ? c.alert : model.pass ? 'Your figures fit the brief. Test your plan.' : c.hint
    mentor.removeAttribute('data-result')
    numeric.removeAttribute('aria-invalid')
    guard.classList.remove('gd-focus-step')
  }
  const setMode = (exact: boolean, announce = true) => {
    tech = exact
    plain.setAttribute('aria-pressed', String(!tech))
    technical.setAttribute('aria-pressed', String(tech))
    rule.hidden = !tech
    label.hidden = tech
    update()
    if (announce) guide.say(tech ? cue('technical') : cue('plain'))
  }
  plain.onclick = () => setMode(false)
  technical.onclick = () => setMode(true)
  const invalid = () => {
    numeric.setAttribute('aria-invalid','true')
    mentor.dataset.result = 'retry'
    feedback.textContent = cue('invalid')
    show(null)
  }
  numeric.oninput = () => {
    if (!numeric.validity.valid) { invalid(); return }
    slider.value = numeric.value
    update()
  }
  slider.oninput = update
  opt.onchange = () => { if (tech && !numeric.validity.valid) invalid(); else update() }
  setMode(false, false)
  // Only committed actions trigger a cue. Never read keystrokes or names.
  let changes = 0
  const after = 1 + Math.floor(Math.random() * 2)
  const trigger = () => {
    if (tech && !numeric.validity.valid) return
    if (++changes === after) {
      surprise.hidden = false
      guide.say(cue('safety'))
    } else guide.say(simulate(id,state()).pass ? cue('ready') : cue('adjust'))
  }
  for (const control of [opt, slider, numeric]) control.addEventListener('change', trigger)
  const actions = node('footer')
  const scope = node('small', id === 'risk' ? 'Rule-based, play money only' : standalone ? 'Practice only' : 'Pass for your certificate')
  actions.append(run, scope)
  const brief = node('p', c.brief, 'gd-brief')
  const form = node('div', '', 'gd-lab-form')
  form.append(rule, label, guard, result)
  const board = node('section', '', 'gd-lab-body')
  board.append(headline)
  if (directory) board.append(directory)
  const categorised = standalone && (id === 'risk' || id === 'agents')
  if (standalone) {
    // Players choose a mode before they see inputs or optional workspaces.
    const switcher = node('div', '', 'gd-lab-mode-strip')
    const label = id === 'risk' ? 'Gameplay mode · Fill risk'
      : id === 'agents' ? 'Gameplay mode · Plan & evaluate' : 'Gameplay mode'
    switcher.append(node('small', label, 'gd-lab-kicker'), modes)
    board.append(switcher)
  }
  if (categorised) {
    const categories = node('section', '', 'gd-lab-categories')
    const choices = node('div', '', 'gd-lab-category-grid')
    choices.setAttribute('role', 'group')
    choices.setAttribute('aria-label', 'Practice categories')
    const here = id === 'risk' ? 'Fill risk' : 'Plan an agent'
    const plan = node('button', here, 'gd-lab-current')
    plan.setAttribute('aria-current', 'true')
    brief.tabIndex = -1
    plan.onclick = () => {
      brief.focus({ preventScroll: true })
      brief.scrollIntoView({ block:'nearest' })
    }
    categories.append(node('h3', 'Practice categories'), choices)
    choices.append(plan)
    board.append(categories)
    if (id === 'risk') {
      addTradingPracticeEntries(choices, guide.dismiss)
      mountTradingHub(board, {
        pause: guide.dismiss,
        openDesk: desk => {
          dlg.close()
          window.dispatchEvent(new CustomEvent('gd:follow', { detail: 'desk:' + desk }))
        },
      })
    }
    else if (wallet) {
      addMakerEntry(board, id, wallet, guide.dismiss, () => tech)
      const studio = board.querySelector<HTMLButtonElement>('.gd-maker-launch')
      if (studio) {
        studio.title = 'No-code practice studio'
        studio.parentElement?.classList.add('gd-maker-category-wallet')
        choices.append(studio)
      }
      addWorkshop(choices, id, guide.dismiss, () => tech, { label:'AI evaluation', aiActivity:'review' })
      addWorkshop(choices, id, guide.dismiss, () => tech, { label:'Test a workflow', aiActivity:'workflow' })
    }
    board.append(node('h3', here + ' · practice', 'gd-lab-activity-title'))
  } else if (wallet) addMakerEntry(board, id, wallet, guide.dismiss, () => tech)
  if (standalone && id === 'community') board.append(brandPracticeEntry(guide.dismiss))
  board.append(brief)
  if (standalone) {
    const modeHelp = node('details', '', 'gd-explain gd-mode-explainer')
    modeHelp.append(node('summary', 'Which mode should I pick?'),
      node('p', 'Non-technical uses guided controls. It is a full practice path, not a lower score.'),
      node('p', 'Technical is for players who want exact inputs, formulas or implementation notes. If you know some coding, start here; you can also try it without coding.'),
      node('p', 'New to Web3? Start with a Campus lesson. Already familiar? Pick a practice in the Playground. Either way, you can switch modes at any time.'))
    board.append(modeHelp)
  } else board.append(modes)
  board.append(form)
  // A committed number can reveal a safety check. Keep top-level launchers
  // above the result so that cannot move a tap target before opening it.
  if (!categorised) addWorkshop(board, id, guide.dismiss, () => tech)
  board.append(mentor, field.box)
  dlg.append(header, board, guide.bar, actions)
  document.body.append(dlg)
  dlg.showModal()
  track('practice_start',{course:id})
  return new Promise(resolve => {
    let passed: Attempt | null = null
    leave.onclick = () => dlg.close()
    dlg.onclose = () => { guide.dismiss(); dlg.remove(); resolve(passed) }
    run.onclick = () => {
      if (passed) { dlg.close(); return }
      if (tech && !numeric.validity.valid) {
        invalid()
        guide.say(cue('invalid'))
        numeric.focus()
        numeric.scrollIntoView({block:'center'})
        return
      }
      const a = state()
      if (!simulate(id,a).pass) {
        mentor.dataset.result = 'retry'
        feedback.textContent = !a.control ? 'Not yet. Check “' + c.control + '” and test again.' : 'Not yet. ' + c.hint
        guard.classList.toggle('gd-focus-step', !a.control)
        guide.say(cue('retry'))
        const focus = !a.control ? opt : tech ? numeric : slider
        focus.focus({preventScroll:true})
        result.scrollIntoView({block:'center'})
        return
      }
      passed = a
      numeric.disabled = slider.disabled = opt.disabled = plain.disabled = technical.disabled = true
      surprise.hidden = false
      mentor.dataset.result = 'pass'
      feedback.textContent = 'Plan passed. ' + c.done
      guide.say(standalone ? cue('done') : cue('passed'))
      run.textContent = standalone ? 'Done' : 'See my certificate'
      scope.hidden = leave.hidden = true
      if (standalone) {
        const choose = node('button', 'Choose another lab')
        choose.onclick = () => {
          board.scrollTop = 0
          headline.querySelector('select')?.focus({preventScroll:true})
        }
        mentor.append(choose)
        const restart = node('button', 'Start over')
        restart.onclick = () => {
          dlg.close()
          void runLegacyLab(id, true, wallet)
        }
        actions.append(restart)
      }
      track('practice_complete',{course:id})
      if (standalone && id === 'builderPaths') {
        const cv = node('button','Open my CV')
        cv.onclick = () => {
          dlg.close()
          document.getElementById('gd-modal')?.remove()
          window.dispatchEvent(new CustomEvent('gd:follow',{detail:'panel:profile'}))
        }
        mentor.append(cv)
      }
      feedback.focus({preventScroll:true})
      mentor.scrollIntoView({block:'start'})
    }
  })
}

export function practicePicker(first: Practical) {
  const wrap = node('div', '', 'gd-lab-picker')
  const sel = labSelect(first)
  const start = node('button','Try a simulation')
  start.onclick = () => void runLab(sel.value as Practical,true,{space:spaceForLab(sel.value)})
  const desc = node('p')
  const describe = () => { desc.textContent = projects[sel.value as Practical].plain }
  sel.onchange = describe
  describe()
  wrap.append(sel, desc, start)
  return wrap
}

// Install the same gateway on both the 3D and fallback control centres.
// No dependence on recommendations, a course unlock or the optional chatbot.
if (typeof document !== 'undefined') {
  const slot = document.getElementById('cc-career')
  if (slot && !document.getElementById('cc-playground')) {
    const play = node('button')
    play.type = 'button'
    play.className = 'cc-item cc-practice-entry'
    const icon = node('span', '', 'cc-circle')
    icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15"/></svg>'
    const label = node('span', '', 'cc-practice-copy')
    label.append(node('b', 'Playground', 'cc-label'), node('small', practicalCourses.length + ' practice labs'))
    play.append(icon, label)
    play.id = 'cc-playground'
    play.setAttribute('aria-haspopup','dialog')
    play.onclick = () => void runLab('risk',true)
    slot.after(play)
  }
}
