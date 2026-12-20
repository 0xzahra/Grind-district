import { coachBar } from './coachBar.ts'
import { areaCues, coachCues } from './coachCues.ts'
import { node } from './fieldExercise.ts'
import { newDesk, reviewDraft, runNotice, signals, type Result, type Signal } from './aiPractice.ts'
import { mountAiEvalLab } from './aiEvalLab.ts'
import './aiWorkshop.css'

function key(label: string, action: () => void, css = '') {
  const button = node('button', label, css)
  button.onclick = action
  return button
}
function fold(label: string, lines: string[]) {
  const details = node('details')
  details.append(node('summary', label), ...lines.map(line => node('p', line)))
  return details
}

// Optional, transient learning workspace. Never post answers or touch a course
// attempt. Only fixed cues (not choice text or traces) reach the voice rail.
export function openAiWorkshop(technical = false): void {
  if (document.querySelector('dialog.gd-ai[open]')) return
  const opener = document.activeElement
  const dlg = node('dialog', '', 'gd-ai')
  dlg.lang = 'en'
  dlg.dir = 'ltr'
  dlg.setAttribute('aria-label', 'AI studio')
  dlg.onkeydown = event => event.stopPropagation()
  const header = node('div', '', 'ai-head')
  const brand = node('div')
  brand.append(node('strong', 'AI studio'), node('small', 'Practice only · No course credit'))
  const leave = key('Close', () => dlg.close())
  header.append(brand, leave)
  const guide = coachBar(coachCues.check)
  const body = node('div', '', 'ai-page')
  const content = node('div', '', 'ai-work')
  const guideTo = (el: HTMLElement) => {
    el.tabIndex = -1
    el.focus({ preventScroll: true })
    el.scrollIntoView({ block: 'nearest' })
  }

  let building = false
  const switcher = node('div', '', 'ai-switch')
  switcher.setAttribute('role', 'group')
  switcher.setAttribute('aria-label', 'Choose an activity')
  const showTab = (toBuilder: boolean) => {
    building = toBuilder
    render()
    guide.say(building ? areaCues.robot : coachCues.check)
  }
  const compare = key('Review AI work', () => showTab(false))
  const build = key('Build a helper', () => showTab(true))
  switcher.append(compare, build)
  const modes = node('div', '', 'ai-modes')
  const mode = key('', () => { technical = !technical; render() })
  modes.append(mode)
  const focus = node('span')
  modes.prepend(focus)
  body.append(modes, content)
  dlg.append(header, switcher, body, guide.bar)

  function review() {
    content.append(
      node('h2', 'AI Evaluation Lab'),
      node('p', 'Practice qualifier-grade LLM evaluation across response ranking, hallucination checks, factuality math, summarization QA, safety labeling and agent trajectory review.'),
    )
    mountAiEvalLab(content, {
      onScore: (_summary, passed) => guide.say(passed ? coachCues.check : coachCues.adjust),
    })
  }

  let desk = newDesk(), signal: Signal = 'event', last = ''
  const log: string[] = []
  const push = (entry: string) => { log.unshift(entry); if (log.length > 20) log.length = 20 }
  function commit(result: Result, subject: string) {
    desk = result.desk
    last = result.reason
    push(result.outcome + ' | ' + subject + ' | ' + result.reason)
    render()
    guideTo(content)
    guide.say(result.outcome === 'queued' ? areaCues.robot : coachCues.adjust)
  }

  function builder() {
    const intro = fold('How does this agent work?', [
      'Vibe coding can help write an app. An agent uses a running program to choose actions within a task. Neither a wallet nor a special set of files makes it work.',
      'Here the job is to draft a campus notice. In tools such as OpenClaw, SOUL.md can describe tone and IDENTITY.md can give an agent a name. Files alone cannot grant access.',
      'A scheduler can wake a running service. Here you trigger each check yourself. The helper remembers notice versions only until you reset or close this window.',
      'A skill describes how to work. A tool performs an allowed action. This simulated helper can read a sample timetable and prepare drafts. A person reviews them. There is no sending tool.',
    ])
    content.append(node('h2', 'Campus notice desk'), node('p', 'Draft a notice for review. Run it twice, then change the room. Each new draft costs 2 practice units.'), intro)
    const settings = node('div', '', 'ai-settings')
    const toggle = (name: 'enabled' | 'source', label: string) => {
      const b = key(label + (desk[name] ? ' · on' : ' · off'), () => {
        desk = { ...desk, [name]: !desk[name] }
        last = ''
        push(name + ': ' + (desk[name] ? 'on' : 'off'))
        render()
        content.querySelector<HTMLButtonElement>('[data-setting="' + name + '"]')!.focus()
      })
      b.dataset.setting = name
      b.setAttribute('aria-pressed', String(desk[name]))
      return b
    }
    settings.append(toggle('enabled', 'Helper'), toggle('source', 'Read timetable'))
    const select = node('select')
    select.setAttribute('aria-label', 'Test input')
    for (const [id, s] of Object.entries(signals)) {
      const option = node('option', s.title)
      option.value = id
      select.append(option)
    }
    select.value = signal
    select.onchange = () => {
      signal = select.value as Signal
      last = ''
      render()
      content.querySelector('select')!.focus()
    }
    const test = signals[signal]
    content.append(settings, select, node('p', test.note, 'ai-paper'))
    if (technical) content.append(node('code', 'id: ' + test.key + ' · ttl: 30 min · read: ' + (desk.source ? 'public' : 'none') + ' · send: never'))
    const run = key('Run one check', () => commit(runNotice(desk, signal), test.key), 'ai-primary')
    const result = node('section', '', 'ai-result')
    result.append(node('strong', desk.remaining + ' of 4 units left · ' + desk.approved.length + ' reviewed'),
      node('p', last || 'Only public notices are in scope. Nothing leaves this simulation.'))
    if (desk.pending) {
      const draft = desk.pending
      result.append(node('small', 'Waiting for your review'), node('p', draft.text, 'ai-paper'))
      const actions = node('div', '', 'ai-settings')
      actions.append(key('Mark reviewed', () => commit(reviewDraft(desk, true), draft.key)),
        key('Discard', () => commit(reviewDraft(desk, false), draft.key)))
      result.append(actions)
    }
    content.append(run, result)
    if (technical) content.append(node('code', 'processed: ' + (desk.seen.join(', ') || 'none') + ' · sends: 0'),
      node('p', 'Idempotency means repeating the same request has no additional effect. A genuine room change needs a new version.', 'ai-muted'))
    if (log.length) content.append(fold('Run log · latest first', log))
    content.append(key('Reset this helper', () => {
      desk = newDesk()
      signal = 'event'
      last = ''
      log.length = 0
      render()
      guideTo(content)
    }, 'ai-back'))
  }
  function render() {
    compare.setAttribute('aria-pressed', String(!building))
    build.setAttribute('aria-pressed', String(building))
    focus.textContent = building ? 'Local simulation' : '10-mark rubric lab'
    mode.textContent = technical ? 'Hide technical notes' : 'Show technical notes'
    mode.setAttribute('aria-expanded', String(technical))
    content.replaceChildren()
    if (building) builder()
    else review()
    body.scrollTop = 0
  }

  dlg.onclose = () => {
    guide.dismiss()
    dlg.remove()
    if (opener instanceof HTMLElement && opener.isConnected && !document.querySelector('dialog.gd-ai[open]')) opener.focus({preventScroll:true})
  }
  render()
  document.body.append(dlg)
  dlg.showModal()
  guide.welcome()
}
