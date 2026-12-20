// The ways to learn a lesson, each one doing something real (owner, 3 Dec: "complete those methods so people
// don't click empty buttons"):
//  - Listen: Zahra reads the cards one after another, hands-free, with her face and a little sound meter.
//  - Watch: a short film of the lesson: the course picture slowly moving, Zahra's face talking, and captions that
//    light up word by word as she says them. Tap the picture to pause.
//  - Group: a quiz for 2 to 4 friends on one phone (pass it round, everyone answers the same question in secret,
//    then the answer is shown), plus an invite link, and players nearby when anyone else is in the city.
// Everything here is plain DOM and CSS (no canvas, no 3D), so it costs the phone nothing while the city is paused.

import { questionLine } from './mentorLines.ts'

type Btn = (label: string, cls: string, on: () => void) => HTMLButtonElement
type Para = (text: string, cls?: string) => HTMLElement
type Q = { prompt: string; choices: string[]; answer: number; hint: string }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}

/** A heading that does not pick up the sheet's small section-title style. */
const heading = (cls: string, text: string): HTMLElement => { const h = el('div', cls, text); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '3'); return h }

/** How long a card takes to say, as a guess before the voice starts (about 14 letters a second, plus a breath). */
export const cardMs = (text: string): number => Math.max(4200, text.length * 72 + 1500)

/** What each way to learn does, said under the four keys so nobody taps blind. */
export const STYLE_TIP: Record<'read' | 'listen' | 'watch' | 'group', string> = {
  read: 'Read at your own pace. Tap Play voice to hear a card.',
  listen: 'Zahra reads it to you, card after card. Hands-free.',
  watch: 'A short film of the lesson, with captions. Tap the picture to pause.',
  group: 'Learn with friends: a quiz on one phone, or invite someone.',
}

/** A caption whose words light up one by one once the stage starts (when Zahra starts talking). */
function caption(text: string, ms: number): HTMLElement {
  const cap = el('p', 'lx-cap')
  const words = text.split(/\s+/).filter(Boolean)
  const step = Math.max(90, Math.min(520, (ms - 1200) / Math.max(1, words.length)))
  words.forEach((w, k) => {
    const s = el('span', '', w)
    s.style.setProperty('--d', `${Math.round(k * step)}ms`)
    cap.append(s, ' ')
  })
  return cap
}

export type Stage = { root: HTMLElement; start: () => void; talking: (on: boolean) => void; end: (over: HTMLElement) => void }

/** Watch: the lesson as a short film. The picture drifts, the bar on top fills, the caption lights up word by word. */
export function watchStage(o: { art: HTMLElement; title: string; text: string; i: number; n: number; ms: number; paused: boolean; wait?: boolean; onTap: () => void }): Stage {
  const root = el('div', `lx-stage${o.paused ? ' paused' : ''}`)
  root.setAttribute('role', 'region'); root.setAttribute('aria-label', `Lesson film, card ${o.i + 1} of ${o.n}`)
  // A real film (owner, 3 Dec: "no real motion"): each card slowly zooms toward a different part of the picture
  // over exactly as long as Zahra speaks it, while the drawing floats, the background drifts, the glow breathes,
  // light sweeps across and small motes rise. Only transforms and opacity animate.
  const focus = [['30%', '35%'], ['70%', '40%'], ['45%', '65%'], ['62%', '30%'], ['38%', '50%']][o.i % 5]!
  root.style.setProperty('--fx', focus[0]); root.style.setProperty('--fy', focus[1]); root.style.setProperty('--ms', `${o.ms}ms`)
  o.art.classList.add('lx-stage-art')
  const motes = el('div', 'lx-motes'); motes.setAttribute('aria-hidden', 'true')
  for (let k = 0; k < 14; k++) {
    const m = el('i')
    const r = (n: number) => (((o.i + 3) * 97 + k * 131 + n * 53) % 100) / 100
    m.style.left = `${Math.round(4 + r(1) * 92)}%`
    m.style.setProperty('--s', `${(2 + r(2) * 4).toFixed(1)}px`)
    m.style.setProperty('--t', `${(5 + r(3) * 5).toFixed(1)}s`)
    m.style.setProperty('--dl', `-${(r(4) * 9).toFixed(1)}s`)
    m.style.setProperty('--dx', `${Math.round((r(5) - 0.5) * 40)}px`)
    motes.append(m)
  }
  const shine = el('div', 'lx-shine'); shine.setAttribute('aria-hidden', 'true')
  const segs = el('div', 'lx-segs')
  for (let k = 0; k < o.n; k++) {
    const s = el('i', k < o.i ? 'on' : k === o.i ? 'now' : '')
    if (k === o.i) { const b = el('b'); b.style.setProperty('--ms', `${o.ms}ms`); s.append(b) }
    segs.append(s)
  }
  const top = el('div', 'lx-stage-top')
  top.append(el('span', 'lx-stage-kick', o.title), el('span', 'lx-stage-n', `${o.i + 1} / ${o.n}`))
  const face = el('span', 'lx-stage-face'); face.setAttribute('aria-hidden', 'true')
  const low = el('div', 'lx-stage-low')
  const cap = caption(o.text, o.ms)
  cap.setAttribute('aria-live', 'polite')
  low.append(face, cap)
  const playMark = el('span', 'lx-stage-play', '▶'); playMark.setAttribute('aria-hidden', 'true')
  root.append(o.art, motes, shine, el('div', 'lx-stage-shade'), segs, top, low, playMark)
  if (o.wait && !o.paused) face.classList.add('wait')
  root.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button')) return; o.onTap() })
  return {
    root,
    start: () => { root.classList.add('go'); face.classList.remove('wait') },
    talking: (on) => { face.classList.toggle('talking', on); if (on) face.classList.remove('wait') },
    end: (over) => { root.classList.add('done'); over.classList.add('lx-stage-over'); root.append(over) },
  }
}

/** The round keys under the film: back, play or pause, next, and again. */
export function stageKeys(o: { paused: boolean; canBack: boolean; canNext: boolean; back: () => void; toggle: () => void; next: () => void; again: () => void }): HTMLElement {
  const row = el('div', 'lx-ctrls')
  const key = (label: string, aria: string, on: () => void, cls = '', off = false) => {
    const b = el('button', `lx-ctl ${cls}`.trim(), label)
    b.type = 'button'; b.setAttribute('aria-label', aria); b.disabled = off
    b.addEventListener('click', on)
    return b
  }
  row.append(
    key('⏮', 'Previous card', o.back, '', !o.canBack),
    key(o.paused ? '▶' : '⏸', o.paused ? 'Play' : 'Pause', o.toggle, 'big'),
    key('⏭', 'Next card', o.next, '', !o.canNext),
    key('↻', 'Play this card again', o.again),
  )
  return row
}

/** Listen: Zahra's face, who is reading which card, a sound meter while she talks, and one play or pause key. */
export function listenStrip(o: { i: number; n: number; paused: boolean; wait?: boolean; toggle: () => void; again: () => void }): { root: HTMLElement; talking: (on: boolean) => void; gaveUp: () => void } {
  const root = el('div', `lx-listen${o.paused ? ' paused' : ''}${o.wait && !o.paused ? ' wait' : ''}`)
  const face = el('span', 'lx-listen-face'); face.setAttribute('aria-hidden', 'true')
  const mid = el('div', 'lx-listen-mid')
  // On a slow connection her recording can take a few seconds to arrive: say so, rather than a silent card.
  const label = el('b', '', o.paused ? 'Paused' : o.wait ? 'Getting Zahra’s voice…' : 'Zahra is reading')
  mid.append(label, el('span', '', `Card ${o.i + 1} of ${o.n} · hands-free`))
  const eq = el('span', 'lx-eq'); eq.setAttribute('aria-hidden', 'true')
  for (let k = 0; k < 5; k++) eq.append(el('i'))
  const again = el('button', 'lx-ctl', '↻'); again.type = 'button'; again.setAttribute('aria-label', 'Hear this card again'); again.addEventListener('click', o.again)
  const play = el('button', 'lx-ctl big', o.paused ? '▶' : '⏸'); play.type = 'button'; play.setAttribute('aria-label', o.paused ? 'Play' : 'Pause'); play.addEventListener('click', o.toggle)
  root.append(face, mid, eq, again, play)
  return {
    root,
    talking: (on) => { root.classList.toggle('talking', on); if (on && !o.paused) { root.classList.remove('wait'); label.textContent = 'Zahra is reading' } },
    gaveUp: () => { if (root.classList.contains('wait')) { root.classList.remove('wait'); label.textContent = 'Slow connection: read along' } },
  }
}

const NAMES = 'gd.groupNames'
const savedNames = (): string[] => { try { const v = JSON.parse(localStorage.getItem(NAMES) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 4) : [] } catch { return [] } }
/** How many people are in the city right now (main.ts keeps this up to date). */
export const onlineNow = (): number => Math.max(1, Number(document.documentElement.dataset.online || '1') || 1)

/** Group: play on one phone, invite a friend, or (when anyone else is in the city) ask them. */
export function groupPanel(o: {
  btn: Btn; para: Para; host: HTMLElement; title: string; link: string; questions: Q[]
  say: (t: string) => void; toast: (t: string) => void; back: () => void; nearby: () => void; players: () => void
}): HTMLElement {
  const { btn, para } = o
  const g = el('div', 'lx-group')
  g.append(el('b', 'lx-group-h', 'Learn it together'))
  if (o.questions.length) g.append(btn(`Quiz on one phone · 2 to 4 players`, 'primary', () => setup()))
  g.append(btn('Invite a friend to this lesson', o.questions.length ? 'ghost' : 'primary', async () => {
    const text = `Learn "${o.title}" with me in Grind District, free:`
    try { if (navigator.share) { await navigator.share({ title: 'Grind District', text, url: o.link }); return } } catch { return }
    try { await navigator.clipboard.writeText(`${text} ${o.link}`); o.toast('Invite link copied. Paste it to a friend.') } catch { o.toast(o.link) }
  }))
  const others = onlineNow() - 1
  if (others > 0) {
    g.append(btn('Message a player to quiz me', 'ghost', o.nearby))
    g.append(btn(`See who is online · ${others} other${others === 1 ? '' : 's'}`, 'ghost', o.players))
  } else g.append(para('Nobody else is in the city right now. Quiz friends on this phone, or send them the invite.', 'muted'))

  // ---- the quiz on one phone
  const screen = (...nodes: Array<Node | string>) => {
    const s = el('div', 'lx-quiz')
    s.append(...nodes)
    o.host.replaceChildren(s)
    s.scrollIntoView?.({ block: 'nearest' })
  }
  const quit = () => btn('← Back to the lesson', 'ghost lx-quiz-quit', o.back)
  const setup = () => {
    const prev = savedNames()
    const names = prev.length >= 2 ? prev : ['', '']
    const list = el('div', 'lx-names')
    const row = (v: string, k: number) => {
      const r = el('label', 'lx-name')
      const n = el('span', '', String(k + 1))
      const inp = el('input')
      inp.type = 'text'; inp.maxLength = 16; inp.value = v; inp.placeholder = `Player ${k + 1}`; inp.autocomplete = 'off'
      inp.setAttribute('aria-label', `Player ${k + 1} name`)
      r.append(n, inp)
      return r
    }
    names.forEach((v, k) => list.append(row(v, k)))
    const add = btn('+ Add a player', 'ghost lx-add', () => { const k = list.children.length; if (k < 4) list.append(row('', k)); if (list.children.length >= 4) add.hidden = true })
    if (names.length >= 4) add.hidden = true
    screen(quit(), heading('lx-quiz-h', 'Who is playing?'), para(`${o.questions.length} questions from this lesson. Everyone answers each one in secret, then the answer shows. Practice only: nothing to win or lose.`, 'muted'), list, add,
      btn('Start the quiz', 'primary', () => {
        const got = [...list.querySelectorAll('input')].map((x, k) => x.value.trim() || `Player ${k + 1}`)
        try { localStorage.setItem(NAMES, JSON.stringify(got)) } catch { /* session only */ }
        play(got)
      }))
  }
  const play = (names: string[]) => {
    const qs = o.questions
    const right = names.map(() => 0)
    let q = 0, p = 0
    let picks: number[] = []
    const handoff = () => {
      const kick = para(`Question ${q + 1} of ${qs.length}`, 'lx-quiz-kick')
      screen(kick, heading('lx-pass', `Pass the phone to ${names[p]}`), para('Everyone else, look away. Tap when you have the phone.', 'muted'),
        btn(`I'm ${names[p]} · show the question`, 'primary', ask), quit())
    }
    const ask = () => {
      const Qn = qs[q]!
      // The whole question with its choices: the line Zahra has recorded, so it plays in her own voice.
      if (p === 0) o.say(questionLine(Qn))
      const keys = el('div', 'lx-quiz-keys')
      Qn.choices.forEach((c, k) => {
        const b = btn(c, 'ghost choice lx-answer', () => {
          picks[p] = k
          if (k === Qn.answer) right[p]!++
          keys.querySelectorAll('button').forEach((x) => { x.disabled = true })
          b.classList.add('picked')
          const last = p === names.length - 1
          screenAfter(last)
        })
        const letter = el('span', 'lx-letter', '[' + ('ABCDEF'[k] ?? '?') + ']'); letter.setAttribute('aria-hidden', 'true'); b.prepend(letter)
        keys.append(b)
      })
      screen(para(`${names[p]} · question ${q + 1} of ${qs.length}`, 'lx-quiz-kick'), para(Qn.prompt, 'ex-prompt'), keys)
    }
    // After a pick: no right or wrong yet (the next player would see it), just pass the phone on.
    const screenAfter = (last: boolean) => {
      if (last) { reveal(); return }
      p++
      screen(para('Answer locked in. 🔒', 'lx-quiz-kick'), heading('lx-pass', `Pass the phone to ${names[p]}`), btn(`I'm ${names[p]} · show the question`, 'primary', ask), quit())
    }
    const reveal = () => {
      const Qn = qs[q]!
      const ans = el('div', 'lx-reveal')
      ans.append(el('span', 'lx-reveal-k', 'The answer'), el('b', '', Qn.choices[Qn.answer] ?? ''))
      const who = el('div', 'lx-who')
      names.forEach((n, k) => { const ok = picks[k] === Qn.answer; who.append(el('span', ok ? 'ok' : 'no', `${ok ? '✓' : '✗'} ${n}`)) })
      const lastQ = q === qs.length - 1
      screen(para(`Question ${q + 1} of ${qs.length}`, 'lx-quiz-kick'), para(Qn.prompt, 'lx-quiz-q'), ans, who, para(Qn.hint, 'muted'),
        btn(lastQ ? 'See who knows it best' : 'Next question →', 'primary', () => { if (lastQ) final(); else { q++; p = 0; picks = []; handoff() } }), quit())
    }
    const final = () => {
      const order = names.map((n, k) => ({ n, r: right[k]! })).sort((a, b) => b.r - a.r)
      const top = order[0]!.r
      const winners = order.filter((x) => x.r === top).map((x) => x.n)
      const head = top === 0 ? 'Nobody got one yet. Read the cards together and go again!'
        : winners.length > 1 ? `A tie: ${winners.join(' and ')} know it best!` : `🏆 ${winners[0]} knows it best!`
      const board = el('div', 'lx-qboard')
      order.forEach((x, k) => { const r = el('div', `lx-qrow${x.r === top && top > 0 ? ' top' : ''}`); r.append(el('span', '', `${k + 1}`), el('b', '', x.n), el('em', '', `${x.r} of ${qs.length} right`)); board.append(r) })
      screen(heading('lx-quiz-h', head), board, btn('Play again', 'primary', () => play(names)), btn('New players', 'ghost', setup), quit())
    }
    handoff()
  }
  return g
}
