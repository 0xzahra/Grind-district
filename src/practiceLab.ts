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
    name: 'Trading & DeFi · Quantum AI', brief: 'Stress-test a play-money order for at least 4 units. Cap the modelled loss at $10 using the tighter exit.',
    units: 'Units', control: 'Use a $2 exit distance', metric: 'Modelled loss ($)',
    maths: 'Units × exit distance ($5 or $2). This calculator assumes an exact fill. Gaps, fees and slippage can increase losses.',
    alert: 'A “guaranteed” signal ignores fill risk. Test the downside first.', hint: 'Multiply the number of units by the distance to your exit.',
    done: 'You sized an order against a loss limit. Compare the fill price in Spot with a swap quote in DeFi.',
  },
  nfts: {
    name: 'NFT & Creator Launchpad', brief: 'Prepare at least 4 prints for a digital exhibition. Each costs 3 credits. A licence for the artwork costs 5. Stay within 20 credits.',
    units: 'Editions', control: 'Obtain the artwork licence', metric: 'Cost in credits',
    maths: 'Budget = 3 × supply + licence. A token ID identifies an edition. Reproduction rights depend on the licence.',
    alert: 'A listing can copy another artist’s image. Verify permission with the artist.', hint: 'Reserve the licence cost before choosing the edition size.',
    done: 'Your mock release has a rights budget and a supply limit. No asset was minted.',
  },
  daos: {
    name: 'Tokenomics & DAO governance', brief: 'A proposal has 18 of 30 votes needed for quorum. Invite independent groups of 3. New groups must have at most half the final votes. Publish the allocation.',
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
    units: 'Lots', control: 'Check settled funds and payer identity', metric: 'Net difference ($)',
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
export function runLab(id: Practical, standalone = false): Promise<Attempt | null> {
  const c = cases[id]
  const dlg = node('dialog')
  dlg.className = 'gd-lab'
  dlg.setAttribute('aria-label', c.name)
  const title = node('h2', c.name)
  const eyebrow = node('small', standalone ? 'PLAYGROUND  /  PRACTICE ONLY' : 'CAMPUS  /  PRACTICAL CHECK')
  const switchMode = node('input')
  switchMode.type = 'checkbox'
  const tech = node('label', 'Technical mode')
  tech.prepend(switchMode)
  const rule = node('p', c.maths)
  rule.hidden = true
  const field = fieldExercise(id, standalone)
  switchMode.onchange = () => { rule.hidden = !switchMode.checked; update() }
  const slider = node('input')
  slider.type = 'range'
  slider.setAttribute('aria-label',c.units)
  slider.min = '1'; slider.max = '10'; slider.value = '1'
  const amount = node('strong')
  const label = node('label')
  label.append(amount, slider)
  const opt = node('input')
  opt.type = 'checkbox'
  const guard = node('label', c.control)
  guard.prepend(opt)
  const result = node('output')
  const numeric = node('input')
  numeric.type = 'number'
  numeric.min = '1'; numeric.max = '10'; numeric.step = '1'
  numeric.setAttribute('aria-label',c.units)
  numeric.value = '1'
  rule.append(numeric)
  numeric.required = true
  numeric.oninput = () => {
    if (!numeric.validity.valid) return
    slider.value = numeric.value
    update()
  }
  const mentor = node('aside')
  const feedback = node('p', c.alert)
  feedback.setAttribute('role','status')
  const name = node('strong', 'Zahra', 'gd-guide-face')
  const surprise = safetyCheck(id)
  surprise.hidden = true
  mentor.append(name, feedback, surprise)
  // Do not block a learner with another question. Show one short risk cue
  // on a committed change, not dozens of slider or pointer events.
  let changes = 0
  const after = 1 + Math.floor(Math.random() * 2)
  const trigger = () => {
    if (++changes === after) surprise.hidden = false
  }
  for (const control of [opt, slider, numeric]) control.addEventListener('change', trigger)
  const headline = node('div', '', 'gd-lab-title')
  headline.append(eyebrow, title)
  const run = node('button','Test my plan')
  const leave = node('button',standalone ? 'Close' : 'Leave for now')
  const state = (): Attempt => ({units: slider.valueAsNumber, control: opt.checked})
  let revision = 0
  const update = () => {
    revision++
    const a = state()
    const model = simulate(id, a)
    amount.textContent = c.units + ' · ' + a.units
    if (numeric.valueAsNumber !== a.units) numeric.value = String(a.units)
    result.textContent = c.metric + ' · ' + model.value
    field.refresh(a, switchMode.checked)
    feedback.textContent = !a.control ? c.alert : model.pass ? 'Your figures fit the brief. Test the plan.' : c.hint
  }
  slider.oninput = opt.onchange = update
  update()
  const actions = node('footer')
  actions.append(run, leave)
  const brief = node('p', (id === 'risk' ? 'Rule-based practice model. ' : '') + c.brief)
  const form = node('div', '', 'gd-lab-form')
  form.append(tech, rule, label, guard, result)
  const board = node('section', '', 'gd-lab-body')
  board.append(headline, brief, form, mentor, field.box)
  dlg.append(board, actions)
  document.body.append(dlg)
  dlg.showModal()
  // Only the authored practice context and model output go to the existing mentor service.
  void import('./askZahra.ts').then(async ({ isReady, ask }) => {
    if (!(await isReady()) || !dlg.open || slider.disabled) return
    const explain = node('button', id === 'risk' ? 'Quantum AI · Explain this risk' : 'Ask Zahra to explain')
    explain.type = 'button'
    explain.onclick = async () => {
      const at = revision
      explain.disabled = true
      const prompt = 'Explain one concept in this fictional exercise in two short sentences. No solution or financial advice. ' +
        c.brief + ' ' + result.textContent
      const r = await ask(id, prompt).catch(() => null)
      if (dlg.open && at === revision && !slider.disabled) {
        feedback.textContent = r?.answer || (r?.signin ? 'Sign in for AI explanations. ' : '') + c.hint
      }
      explain.disabled = false
    }
    mentor.append(explain)
  }).catch(() => { /* Local guidance stays available. */ })
  track('practice_start',{course:id})
  return new Promise(resolve => {
    let passed: Attempt | null = null
    leave.onclick = () => dlg.close()
    dlg.onclose = () => { dlg.remove(); resolve(passed) }
    run.onclick = () => {
      if (passed) { dlg.close(); return }
      if (switchMode.checked && !numeric.reportValidity()) return
      const a = state()
      if (!simulate(id,a).pass) {
        feedback.textContent = a.control ? c.hint : c.alert
        ;(a.control ? slider : opt).focus()
        return
      }
      passed = a
      mentor.querySelector('button')?.remove()
      numeric.disabled = slider.disabled = opt.disabled = switchMode.disabled = true
      surprise.hidden = false
      feedback.textContent = c.done
      run.textContent = standalone ? 'Done' : 'See my certificate'
      leave.hidden = true
      mentor.scrollIntoView({ block: 'nearest' })
      if (standalone) {
        const restart = node('button', 'Start over')
        restart.onclick = () => {
          // This is an unscored sandbox. A replay creates no course pass.
          dlg.close()
          void runLab(id, true)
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
    }
  })
}
export function practicePicker(first: Practical) {
  const wrap = node('div')
  wrap.className = 'gd-lab-picker'
  const sel = node('select')
  sel.setAttribute('aria-label','Practice desk')
  for (const key of practicalCourses) {
    const option = node('option',cases[key].name)
    option.value = key
    sel.append(option)
  }
  sel.value = first
  const start = node('button','Try a simulation')
  start.type = 'button'
  start.onclick = () => void runLab(sel.value as Practical,true)
  const desc = node('p')
  const describe = () => { desc.textContent = projects[sel.value as Practical].plain }
  sel.onchange = describe
  describe()
  wrap.append(sel, desc, start)
  return wrap
}
