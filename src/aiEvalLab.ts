import {
  EVAL_DIFFICULTIES,
  EVAL_DRILLS,
  EVAL_MODES,
  gradeEvalDrill,
  readinessLabel,
  type EvalDifficulty,
  type EvalDrill,
  type EvalMode,
  type RubricBreakdown,
} from './aiEvalData.ts'
import './aiEvalLab.css'
import { slotKey } from './state.ts'
import { savePracticeEvidence, evidencePanel } from './portfolioEvidence.ts'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (cls) node.className = cls
  return node
}

const btn = (text: string, onClick: () => void, cls = '') => {
  const b = el('button', text, cls)
  b.type = 'button'
  b.onclick = onClick
  return b
}

export type AiEvalLabCallbacks = {
  onScore?: (summary: string, passed: boolean) => void
}

export function mountAiEvalLab(host: HTMLElement, callbacks?: AiEvalLabCallbacks, initialMode: EvalMode | 'all' = 'all'): void {
  const root = el('div', '', 'gd-aie')
  host.append(root)

  let modeFilter: EvalMode | 'all' = initialMode
  let diffFilter: EvalDifficulty | 'All' = 'All'
  let drillIndex = 0
  let pickedPrimary = -1
  let pickedSecondary = new Set<number>()
  let submitted: RubricBreakdown | null = null

  const history = new Map<string, RubricBreakdown>()
  const playerSlot = slotKey()

  function filteredDrills(): EvalDrill[] {
    const list = EVAL_DRILLS.filter(d => {
      if (modeFilter !== 'all' && d.mode !== modeFilter) return false
      if (diffFilter !== 'All' && d.difficulty !== diffFilter) return false
      return true
    })
    return list.length ? list : EVAL_DRILLS
  }

  function resetCurrent() {
    pickedPrimary = -1
    pickedSecondary = new Set<number>()
    submitted = null
  }

  function sessionStats() {
    const scores = Array.from(history.values())
    const count = scores.length
    if (!count) return { count: 0, avg: 0, consistency: 0 }
    const avg = scores.reduce((sum, s) => sum + s.total, 0) / count
    const strong = scores.filter(s => s.total >= 8).length
    const consistency = Math.round((strong / count) * 100)
    return { count, avg, consistency }
  }

  function render() {
    root.replaceChildren()
    const list = filteredDrills()
    const drill = list[drillIndex % list.length]!
    const stats = sessionStats()

    const top = el('div', '', 'gd-aie-top')
    const scorebar = el('div', '', 'gd-aie-scorebar')
    scorebar.append(
      el('span', 'Completed: ' + stats.count + '/' + EVAL_DRILLS.length),
      el('span', 'Avg score: ' + (stats.count ? stats.avg.toFixed(1) : '0.0') + '/10'),
      el('span', 'Consistency: ' + stats.consistency + '%'),
    )
    const statusPill = el('span', readinessLabel(stats.avg, stats.count), 'gd-aie-pill')
    top.append(scorebar, statusPill)
    root.append(top)

    const filters = el('div', '', 'gd-aie-filters')
    const modeStrip = el('div', '', 'gd-aie-strip')
    modeStrip.setAttribute('role', 'group')
    modeStrip.setAttribute('aria-label', 'Evaluation mode')
    for (const m of EVAL_MODES) {
      const b = btn(m.label, () => {
        modeFilter = m.id
        drillIndex = 0
        resetCurrent()
        render()
      }, 'gd-aie-chip')
      b.setAttribute('aria-pressed', String(modeFilter === m.id))
      modeStrip.append(b)
    }

    const diffStrip = el('div', '', 'gd-aie-strip')
    diffStrip.setAttribute('role', 'group')
    diffStrip.setAttribute('aria-label', 'Difficulty level')
    for (const df of EVAL_DIFFICULTIES) {
      const b = btn(df, () => {
        diffFilter = df
        drillIndex = 0
        resetCurrent()
        render()
      }, 'gd-aie-chip')
      b.setAttribute('aria-pressed', String(diffFilter === df))
      diffStrip.append(b)
    }
    filters.append(modeStrip, diffStrip)
    root.append(filters)

    const card = el('section', '', 'gd-aie-card')
    const meta = el('div', '', 'gd-aie-meta')
    const modeName = EVAL_MODES.find(m => m.id === drill.mode)?.label ?? drill.mode
    meta.append(
      el('span', modeName, 'gd-aie-tag'),
      el('span', drill.difficulty, 'gd-aie-tag'),
      el('span', 'Drill ' + ((drillIndex % list.length) + 1) + ' of ' + list.length),
    )
    card.append(meta, el('h3', drill.title, 'gd-aie-title'))

    const addBox = (label: string, text: string, parent: HTMLElement = card) => {
      const box = el('div', '', 'gd-aie-box')
      box.append(el('span', label, 'gd-aie-box-label'), document.createTextNode(text))
      parent.append(box)
    }

    addBox('Task prompt', drill.prompt)
    if (drill.reference) addBox('Reference source & rubric rules', drill.reference)
    if (drill.responseA && drill.responseB) {
      const cmp = el('div', '', 'gd-aie-compare')
      addBox('Response A', drill.responseA, cmp)
      addBox('Response B', drill.responseB, cmp)
      card.append(cmp)
    }
    if (drill.aiOutput) addBox('AI output to audit', drill.aiOutput)
    addBox('Rubric focus', drill.rubricHint)

    card.append(el('p', '1. ' + drill.primaryAsk, 'gd-aie-q'))
    const pOpts = el('div', '', 'gd-aie-opts')
    drill.primaryOptions.forEach((opt, idx) => {
      let cls = 'gd-aie-opt'
      if (submitted) {
        if (idx === drill.correctPrimary) cls += ' is-ok'
        else if (idx === pickedPrimary) cls += ' is-bad'
      }
      const b = btn(opt, () => {
        if (submitted) return
        pickedPrimary = idx
        render()
      }, cls)
      b.setAttribute('aria-pressed', String(pickedPrimary === idx))
      pOpts.append(b)
    })
    card.append(pOpts)

    const secHint = drill.secondaryKind === 'multi' ? ' (select all that apply)' : ' (select one)'
    card.append(el('p', '2. ' + drill.secondaryAsk + secHint, 'gd-aie-q'))
    const sOpts = el('div', '', 'gd-aie-opts')
    drill.secondaryOptions.forEach((opt, idx) => {
      let cls = 'gd-aie-opt'
      const isSelected = pickedSecondary.has(idx)
      if (submitted) {
        if (drill.correctSecondary.includes(idx)) cls += ' is-ok'
        else if (isSelected) cls += ' is-bad'
      }
      const b = btn(opt, () => {
        if (submitted) return
        if (drill.secondaryKind === 'single') {
          pickedSecondary = new Set([idx])
        } else {
          if (pickedSecondary.has(idx)) pickedSecondary.delete(idx)
          else pickedSecondary.add(idx)
        }
        render()
      }, cls)
      b.setAttribute('aria-pressed', String(isSelected))
      sOpts.append(b)
    })
    card.append(sOpts)

    const actions = el('div', '', 'gd-aie-actions')
    if (!submitted) {
      const submitBtn = btn('Grade with 10-mark rubric', () => {
        const res = gradeEvalDrill(drill, pickedPrimary, Array.from(pickedSecondary))
        submitted = res
        history.set(drill.id, res)
        callbacks?.onScore?.(
          'Scored ' + res.total + '/10 on ' + drill.title + '.',
          res.total >= 8,
        )
        render()
      }, 'gd-aie-btn primary')
      submitBtn.disabled = pickedPrimary < 0 || pickedSecondary.size === 0
      actions.append(submitBtn)
    } else {
      actions.append(
        btn('Next drill', () => {
          drillIndex = (drillIndex + 1) % list.length
          resetCurrent()
          render()
        }, 'gd-aie-btn primary'),
        btn('Retry this drill', () => {
          resetCurrent()
          render()
        }, 'gd-aie-btn'),
      )
    }
    card.append(actions)

    if (submitted) {
      const rub = el('section', '', 'gd-aie-rubric')
      rub.append(el('strong', 'Rubric Score: ' + submitted.total + ' / 10'))
      const grid = el('div', '', 'gd-aie-rubric-grid')
      const addMetric = (label: string, val: string) => {
        const m = el('div', '', 'gd-aie-metric')
        m.append(el('span', label), el('strong', val))
        grid.append(m)
      }
      addMetric('Accuracy', submitted.accuracy + '/4')
      addMetric('Instructions', submitted.instruction + '/2')
      addMetric('Evidence', submitted.evidence + '/3')
      addMetric('Clarity', submitted.clarity + '/1')
      rub.append(grid)

      rub.append(
        el('p', 'Why: ' + drill.explanation),
        el('p', 'Ideal rubric answer: ' + drill.idealAnswer),
      )

      const mTitle = el('strong', 'Common Qualifier Mistakes to avoid:')
      const ul = el('ul', '', 'gd-aie-mistakes')
      for (const m of drill.commonMistakes) ul.append(el('li', m))
      rub.append(mTitle, ul)
      const note = el('textarea')
      note.maxLength=1200
      note.placeholder='Write your own reasoning, without personal details, credentials or private information.'
      note.setAttribute('aria-label','My reasoning for this evaluation')
      const saved=el('p','','gd-aie-box'); saved.setAttribute('role','status')
      const save=btn('Save privately to practice portfolio',()=>{
        if(slotKey()!==playerSlot){saved.textContent='Player changed. Reopen this lab.';return}
        if(note.value.trim().length<30){saved.textContent='Write at least 30 characters explaining your own reasoning first.';return}
        const score=submitted!
        const item={id:'ai-eval:'+drill.id,title:'AI evaluation · '+drill.title,at:new Date().toISOString(),
          rubric:`Local practice rubric: ${score.total}/10 (accuracy ${score.accuracy}/4, instructions ${score.instruction}/2, evidence ${score.evidence}/3, clarity ${score.clarity}/1).`,
          work:'Primary choice: '+drill.primaryOptions[pickedPrimary]+'\nEvidence choices: '+Array.from(pickedSecondary).map(i=>drill.secondaryOptions[i]).join('; ')+'\nMy reasoning: '+note.value.trim(),source:'local-practice-v1' as const}
        saved.textContent=savePracticeEvidence(playerSlot,item)?'Saved on this device. Open Careers → My private practice portfolio to download.':'Storage unavailable; nothing was saved.'
      },'gd-aie-btn')
      rub.append(el('p','Optional: keep a private sample of your actual choices and reasoning. This is not a server-verified score.'),note,save,saved)
      card.append(rub)
    }

    root.append(card,evidencePanel(playerSlot,slotKey))
  }

  render()
}
