import { projects, experiment, type Variant } from './labScenarios.ts'
import { replay, replayActions } from './labReplay.ts'
import './labReplay.css'
import type { Attempt, Practical } from '../api/_practice.ts'

export function node<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const el = document.createElement(tag)
  el.textContent = text
  if (cls) el.className = cls
  if (el instanceof HTMLButtonElement) el.type = 'button'
  return el
}

/** Local detours are optional. They cannot change a grade, a save, a balance or a CV. */
export function fieldExercise(id: Practical, expanded: boolean) {
  const project = projects[id]
  const box = node('details', '', 'gd-field')
  box.open = expanded
  const title = node('summary', project.title)
  const intro = node('p')
  const tabs = node('div', '', 'gd-field-picks')
  tabs.setAttribute('role', 'group')
  tabs.setAttribute('aria-label', project.action)
  const change = node('button', replayActions[id], 'gd-field-replay')
  const line = node('strong')
  const cells = node('div', '', 'gd-field-cells')
  cells.setAttribute('aria-hidden', 'true')
  const detail = node('p')
  const trace = node('code')
  const outcome = node('section', '', 'gd-field-outcome')
  outcome.setAttribute('aria-live', 'polite')
  outcome.setAttribute('aria-atomic', 'true')
  outcome.append(line, cells, detail, trace)
  const why = id === 'risk' ? node('details', '', 'gd-quantum') : null
  const analysis = why && node('div')
  if (why && analysis) {
    analysis.setAttribute('aria-live', 'polite')
    analysis.setAttribute('aria-atomic', 'true')
    why.append(node('summary', 'Quantum · What changed?'), node('small', 'Local rules · Play money · No forecasts'), analysis)
  }
  let chosen: Variant = 0, plan: Attempt = { units: 1, control: false }, tech = false
  let changed = false
  const draw = () => {
    const original = experiment(id, plan, chosen)
    const trial = changed ? replay(id, plan, chosen) : null
    const x = trial ?? original
    if (why && analysis) {
      const report = trial?.breakdown
      why.hidden = !report
      if (!report) {
        why.open = false
        analysis.replaceChildren()
      } else {
        const amounts = node('dl')
        for (const [key, amount] of report.rows) amounts.append(node('dt', key), node('dd', amount))
        analysis.replaceChildren(node('strong', report.headline), amounts, node('p', report.reason), node('p', report.comparison))
      }
    }
    change.textContent = changed ? 'Restore first case' : replayActions[id]
    intro.textContent = tech ? project.technical : project.plain
    line.textContent = x.line
    detail.textContent = changed ? 'Before: ' + original.line + '. ' + x.explanation : x.explanation
    trace.textContent = x.trace
    trace.hidden = !tech
    cells.replaceChildren(...(changed ? [] : original.cells ?? []).map(text => node('i', text, text === '!' ? 'sensitive' : '')))
    for (const [index, key] of [...tabs.children].entries()) key.setAttribute('aria-pressed', String(index === chosen))
  }
  change.onclick = () => { changed = !changed; draw() }
  project.options.forEach((s, index) => {
    const key = node('button', s)
    key.onclick = () => { chosen = index as Variant; draw() }
    tabs.append(key)
  })
  box.append(title, node('p', 'Optional exercise · Your plan stays unchanged', 'gd-field-note'), intro, node('small', project.action), tabs, change, outcome)
  if (why) { why.hidden = true; box.append(why) }
  return { box, refresh(a: Attempt, technical: boolean) { plan = a; tech = technical; draw() } }
}

/** The short debrief is opt-in, even if it appears unexpectedly. No new exam. */
export function safetyCheck([question, answer]: [string, string]) {
  const reveal = node('details', '', 'gd-safety')
  reveal.append(node('summary', 'Safety check'), node('p', question))
  const reason = node('details')
  reason.append(node('summary', 'Check the details'), node('p', answer))
  reveal.append(reason)
  return reveal
}
