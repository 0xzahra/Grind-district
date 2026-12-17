import { illustrate } from './studioCanvas.ts'
import { speakGuide, voiceFor } from './speech.ts'
import { campusReadAloud, juniorJourney, teenJourney, juniorMore, teenMore, type CampusStep } from './juniorStories.ts'
import './juniorCampus.css'

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text) el.textContent = text
  return el
}
function key(name: string, run: () => void, cls = '') {
  const button = node('button', cls, name)
  button.type = 'button'
  button.onclick = run
  return button
}

/** Youth practice never loads the city or writes progress to an account, CV or save. */
export function juniorCampus(teen: boolean, options: { changePath?: () => Promise<boolean> } = {}): void {
  if (document.querySelector('#junior-campus[open]')) return
  const opener = document.activeElement
  const journey = teen ? teenJourney : juniorJourney
  const more = teen ? teenMore : juniorMore
  const dlg = node('dialog')
  dlg.id = 'junior-campus'
  dlg.dataset.campus = teen ? 'teen' : 'junior'
  dlg.lang = 'en'
  dlg.dir = 'ltr'
  dlg.setAttribute('aria-label', journey.name)
  const head = node('div', 'yc-head'), brand = node('div', 'yc-brand')
  brand.append(node('small', '', 'Grind District'), node('strong', '', journey.name))
  let changing = false
  let pausedScroll = 0
  const change = key('Change path', () => {
    changing = true
    pausedScroll = body.scrollTop
    dlg.close()
  })
  head.append(brand, change)
  const status = node('div', 'yc-progress')
  status.setAttribute('role', 'status')
  const body = node('div', 'yc-body')
  const footer = node('div', 'yc-footer')
  const solved = new Set<number>()
  let view: 'path' | 'step' | 'finished' = 'path'
  let stopReading: (() => void) | undefined
  const silence = () => { stopReading?.(); stopReading = undefined }
  const leave = () => dlg.close()
  dlg.append(head, status, body, footer)
  dlg.addEventListener('keydown', e => e.stopPropagation())
  dlg.addEventListener('cancel', e => {
    if (view === 'path') return
    e.preventDefault()
    path()
  })
  dlg.onclose = async () => {
    silence()
    if (changing) {
      // Close the top layer without losing the active story while the picker is open.
      // The confirmed route can mount its own dialog with the public ID.
      dlg.id = 'junior-campus-paused'
      let changed = false
      let unavailable = !options.changePath
      try { changed = await options.changePath?.() ?? false } catch { unavailable = true }
      if (changed) { dlg.remove(); return }
      changing = false
      dlg.id = 'junior-campus'
      dlg.showModal()
      if (unavailable) status.append(node('span','yc-audio-status','Could not open the path picker just now. Try again.'))
      body.scrollTop = pausedScroll
      change.focus({preventScroll:true})
      return
    }
    dlg.remove()
    // Disabling the age buttons during import can leave document.body focused.
    // Restore a real control, never the old chooser or the body behind it.
    const focus = [opener,document.getElementById('play'),document.getElementById('rail-toggle')].find(
      (el): el is HTMLElement => el instanceof HTMLElement && el.isConnected && el.tabIndex >= 0
        && !el.matches(':disabled') && !el.closest('#age-choice,[inert]') && !!el.getClientRects().length,
    )
    focus?.focus({ preventScroll: true })
  }

  function progress(at?: number) {
    const line = node('div','yc-progress-line')
    line.append(node('span','', at === undefined ? 'Your progress' : 'Step ' + (at + 1) + ' of ' + journey.steps.length),
      node('span','', solved.size + ' of ' + journey.steps.length + ' complete'))
    const bars = node('div','yc-meter')
    bars.setAttribute('aria-hidden','true')
    journey.steps.forEach((_, i) => bars.append(node('i', solved.has(i) ? 'yc-done' : i === at ? 'yc-current' : '')))
    status.replaceChildren(line,bars)
  }
  function begin(kind: typeof view, title: string, at?: number) {
    silence()
    view = kind
    dlg.dataset.view = kind
    progress(at)
    const heading = node('h2','',title)
    heading.tabIndex = -1
    body.replaceChildren(heading)
    footer.replaceChildren()
    body.scrollTop = 0
    if (dlg.open) heading.focus({preventScroll:true})
    return heading
  }
  function art(scene: NonNullable<CampusStep['visual']>, step: CampusStep, at: number) {
    const canvas = node('canvas','yc-art')
    canvas.width = 720
    canvas.height = 540
    canvas.setAttribute('aria-hidden','true') // Every relevant visual clue is in the setup text.
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    illustrate(ctx, {...scene, heading:step.title, text:step.setup, level:journey.name}, 0, at)
    body.append(canvas)
  }
  function path(showMore = false) {
    begin('path',journey.title)
    if (!teen && journey.steps[0]?.visual) art(journey.steps[0].visual,journey.steps[0],0)
    body.append(node('p','yc-setup',journey.setup))
    const use = node('ol','yc-directions')
    for (const line of teen
      ? ['Read the situation and check the example.', 'Choose what you would do. See why it works.']
      : ['Look or listen.', 'Pick an answer. You can try again.']) use.append(node('li','',line))
    body.append(use,node('p','yc-private','Practice only. No timer, account or chat. Progress lasts while this story is open.'))
    const shelf = node('details','yc-more')
    shelf.open = showMore
    shelf.append(node('summary','','More practice'),
      node('p','yc-private','Optional short activities. They don’t change your story progress.'))
    const topics = node('div','yc-more-choices')
    for (const item of more) topics.append(key(item.title,() => step(0,item)))
    shelf.append(topics)
    body.append(shelf)
    if (showMore) {
      const summary = shelf.querySelector('summary')!
      summary.focus({preventScroll:true})
      summary.scrollIntoView({block:'nearest'})
    }
    const next = journey.steps.findIndex((_,i) => !solved.has(i))
    footer.append(key('Back to title',leave),key(
      next < 0 ? 'See what you learned' : solved.size ? 'Continue story' : journey.start,
      () => { if (next < 0) finished(); else step(next) },'yc-primary'))
  }
  function step(at: number, optional?: CampusStep) {
    const item = optional ?? journey.steps[at]!
    begin('step',item.title,optional ? undefined : at)
    if (optional) body.prepend(node('small','yc-extra-label','Extra practice'))
    if (item.visual) art(item.visual,item,at)
    body.append(node('p','yc-setup',item.setup))
    if (item.sample) {
      const example = node('div','yc-example')
      example.append(node('small','',item.sample.kind),node('p','',item.sample.text))
      body.append(example)
    }
    const tools = node('div','yc-tools')
    const audioStatus = node('p','yc-audio-status')
    audioStatus.setAttribute('role','status')
    const hear = key('Hear this step',() => {
      silence()
      const line = campusReadAloud(item)
      if (voiceFor(line,{voice:'zahra',localLang:'en'}) === 'none') {
        audioStatus.textContent = 'No reading voice is available here. You can read the story and choices on this screen.'
        return
      }
      audioStatus.textContent = ''
      // Use only authored text, the local recordings, or an installed voice.
      stopReading = speakGuide(line,{localLang:'en',unavailable:() => {
        audioStatus.textContent = 'Reading audio is unavailable. The story and choices are still on this screen.'
      }})
    })
    const clue = node('p','yc-hint',item.hint)
    clue.hidden = true
    clue.id = 'yc-clue'
    const hint = key('Show a hint',() => {
      clue.hidden = !clue.hidden
      hint.textContent = clue.hidden ? 'Show a hint' : 'Hide hint'
      hint.setAttribute('aria-expanded',String(!clue.hidden))
    })
    hint.setAttribute('aria-controls',clue.id)
    hint.setAttribute('aria-expanded','false')
    tools.append(hear,hint)
    const ask = node('h3','yc-ask',item.ask)
    ask.id = 'yc-question'
    ask.tabIndex = -1
    const choices = node('div','yc-choices')
    choices.setAttribute('role','group')
    choices.setAttribute('aria-labelledby',ask.id)
    const feedback = node('div','yc-feedback')
    feedback.setAttribute('role','status')
    let answered = false
    const back = key(optional ? 'More practice' : 'Back to story',() => path(!!optional))
    const instruction = () => node('span','yc-next-note','Choose one answer to continue')
    function retry() {
      answered = false
      choices.querySelectorAll('button').forEach(button => {
        button.disabled = false
        delete button.dataset.result
      })
      feedback.replaceChildren()
      delete feedback.dataset.result
      footer.replaceChildren(back,instruction())
      ask.focus({preventScroll:true})
      ask.scrollIntoView({block:'nearest'})
    }
    item.options.forEach(option => {
      const pick = key(option.text,() => {
        if (answered) return
        answered = true
        silence()
        if (option.fits && !optional) { solved.add(at); progress(at) }
        pick.dataset.result = option.fits ? 'fits' : 'retry'
        choices.querySelectorAll('button').forEach(button => { button.disabled = true })
        feedback.dataset.result = pick.dataset.result
        feedback.append(node('strong','',option.fits ? 'That works!' : 'Not quite yet.'),node('p','',option.why))
        const advance = key(option.fits ? (optional ? 'Done' : at+1 === journey.steps.length ? 'See what you learned' : 'Next step') : 'Try again',
          () => { if (!option.fits) retry(); else if (optional) path(true); else if (at+1 === journey.steps.length) finished(); else step(at+1) },'yc-primary')
        footer.replaceChildren(back,advance)
        advance.focus({preventScroll:true})
        feedback.scrollIntoView({block:'nearest'})
      })
      choices.append(pick)
    })
    body.append(tools,audioStatus,clue,ask,choices,feedback)
    footer.append(back,instruction())
  }
  function finished() {
    begin('finished',journey.finish)
    body.append(node('p','yc-setup','★ Story complete. Here’s what you can use next time.'))
    const reminders = node('ul','yc-directions')
    for(const line of journey.takeaways) reminders.append(node('li','',line))
    body.append(reminders)
    footer.append(key('Back to title',leave),key('Play again',() => { solved.clear(); step(0) },'yc-primary'))
  }

  path()
  document.body.append(dlg)
  dlg.showModal()
  body.querySelector('h2')?.focus({preventScroll:true})
}
