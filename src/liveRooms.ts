// Live Spaces and the mock interview at the Conference centre, with city characters who listen, nod and react.
// Spaces: speakers talk in turn, the audience nods along and posts short comments, and you can raise your hand to
// ask a question or share what you learned. Interview: an interviewer asks, listens while you answer, reacts to
// what you actually said and follows up on it, then gives honest notes. Practice only; nothing is recorded or saved.
import { practiceBadge } from './practiceBadge.ts'
import './liveRooms.css'

type Person = { name: string; role: string; hue: number; skin: string; hair: string }
type State = 'listening' | 'speaking' | 'nodding' | 'thinking' | 'happy' | 'curious'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }

/** A simple illustrated portrait that nods, talks and reacts. Drawn in SVG so phones stay light. */
function portrait(p: Person, size = 'md') {
  const wrap = el('div', '', `lr-person lr-${size}`)
  wrap.dataset.state = 'listening'
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 80 80'); svg.setAttribute('aria-hidden', 'true')
  svg.innerHTML = `<circle cx="40" cy="40" r="39" fill="hsl(${p.hue} 38% 30%)"/>`
    + `<g class="lr-figure"><path d="M14 80c2-16 12-24 26-24s24 8 26 24z" fill="hsl(${p.hue} 45% 52%)"/>`
    + `<g class="lr-skull"><rect x="35" y="50" width="10" height="10" rx="4" fill="${p.skin}"/>`
    + `<ellipse cx="40" cy="38" rx="15" ry="17" fill="${p.skin}"/>`
    + `<path d="M25 36c0-12 7-18 15-18s15 6 15 18c-2-6-6-9-15-9s-13 3-15 9z" fill="${p.hair}"/>`
    + `<circle cx="34.5" cy="38" r="1.8" fill="#1b1b1b"/><circle cx="45.5" cy="38" r="1.8" fill="#1b1b1b"/>`
    + `<path class="lr-mouth" d="M35 46q5 3 10 0" stroke="#6b3a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/></g></g>`
    + `<g class="lr-waves"><rect x="62" y="14" width="3" height="8" rx="1.5"/><rect x="67" y="10" width="3" height="12" rx="1.5"/><rect x="72" y="15" width="3" height="7" rx="1.5"/></g>`
  const ring = el('span', '', 'lr-ring')
  const face = el('div', '', 'lr-face'); face.append(svg, ring)
  const name = el('b', p.name), role = el('small', p.role), mood = el('small', 'Listening', 'lr-mood')
  wrap.append(face, name, role, mood)
  const labels: Record<State, string> = { listening: 'Listening', speaking: 'Speaking', nodding: 'Nodding', thinking: 'Thinking', happy: 'Impressed', curious: 'Curious' }
  return { el: wrap, set(state: State) { wrap.dataset.state = state; mood.textContent = labels[state] } }
}

function shell(title: string, sub: string) {
  document.querySelector('dialog.lr-room')?.remove()
  const dlg = el('dialog', '', 'lr-room')
  dlg.setAttribute('aria-label', title)
  dlg.addEventListener('keydown', (e) => e.stopPropagation())
  const head = el('header', '', 'lr-top')
  const t = el('div'); t.append(el('small', sub, 'lr-sub'), el('h2', title), practiceBadge())
  const close = el('button', 'Leave', 'lr-btn'); close.type = 'button'; close.onclick = () => dlg.close()
  head.append(t, close)
  const body = el('div', '', 'lr-body')
  dlg.append(head, body)
  dlg.addEventListener('close', () => dlg.remove())
  document.body.append(dlg); dlg.showModal()
  return { dlg, body }
}

const button = (label: string, cls = '') => { const b = el('button', label, `lr-btn ${cls}`); b.type = 'button'; return b }

// ---------------------------------------------------------------- Spaces

const HOST: Person = { name: 'Zahra', role: 'Host', hue: 150, skin: '#8d5a3b', hair: '#1a1210' }
const SPEAKERS: Person[] = [
  { name: 'Kelechi', role: 'Builder', hue: 28, skin: '#6f4329', hair: '#16110e' },
  { name: 'Amara', role: 'Community lead', hue: 330, skin: '#a86f4c', hair: '#2a1a12' },
]
const AUDIENCE: Person[] = [
  { name: 'Tunde', role: 'Listener', hue: 210, skin: '#5a3825', hair: '#16110e' },
  { name: 'Hana', role: 'Listener', hue: 265, skin: '#c68a62', hair: '#3a2418' },
  { name: 'Diego', role: 'Listener', hue: 190, skin: '#d8a27a', hair: '#2b1d14' },
  { name: 'Zainab', role: 'Listener', hue: 45, skin: '#8d5a3b', hair: '#16110e' },
]

const SPACE_TURNS: Array<{ who: number; line: string; comments: string[] }> = [
  { who: -1, line: 'Welcome to the Grind District Space, everyone. Today we’re talking about learning Web3 by actually doing it. Grab a seat and feel free to raise your hand.', comments: ['gm from the back row', 'Here for this one'] },
  { who: 0, line: 'For me the turning point was a practice wallet. I sent a test transfer, checked the fee, and suddenly the words from the lesson made sense.', comments: ['Same, practice first helped me', 'Fees surprised me the first time too'] },
  { who: 1, line: 'And please, never type your recovery phrase anywhere someone asks for it. No real project needs it. That one habit saves people a lot of pain.', comments: ['Learned this the hard way, agreed', 'Saving this'] },
  { who: 0, line: 'Charts look scary at first. In Chart Lab I used Bar Replay and watched candles form one at a time. It slowed everything down in a good way.', comments: ['Bar Replay is underrated', 'Trying that tonight'] },
  { who: 1, line: 'If you want work in Web3, show proof. A passed lesson, a small project, a clear profile. People trust what they can see.', comments: ['Proof beats promises', 'Working on my profile now'] },
]

const RAISES: Array<{ label: string; say: string; answer: { who: number; line: string }; reactions: string[] }> = [
  { label: 'Ask: Where should a beginner start?', say: 'Hi, thanks for having me. Where should a total beginner start?', answer: { who: -1, line: 'Great question. Start with The Internet lesson at Campus, then open Wallets in the Playground and try Receive. Small steps, and you don’t need a real wallet.' }, reactions: ['Good question!', 'I started exactly there'] },
  { label: 'Ask: How do I stay safe with wallets?', say: 'What is the one wallet habit you wish you learned earlier?', answer: { who: 1, line: 'Checking the address and the network before every send. And reviewing which apps you’ve approved, then removing the ones you don’t use.' }, reactions: ['Revoking old approvals, yes', 'Noted'] },
  { label: 'Share: what I learned today', say: 'I just learned that leverage makes losses bigger too, not only gains. Practising Perps with play money helped that click.', answer: { who: 0, line: 'Love that. That’s exactly why we practise with play money first. Thanks for sharing it with the room.' }, reactions: ['Nice share', 'Clap for that'] },
]

export function openSpacesRoom(): void {
  const { body } = shell('Live Space, Learning by doing', 'Conference centre, live now')
  const stage = el('div', '', 'lr-stage')
  const host = portrait(HOST, 'lg')
  const speakers = SPEAKERS.map((p) => portrait(p, 'lg'))
  stage.append(host.el, ...speakers.map((s) => s.el))
  const live = el('p', '', 'lr-live'); live.append(el('i'), el('span', `${AUDIENCE.length + 38} listening`))
  const crowd = el('div', '', 'lr-crowd')
  const listeners = AUDIENCE.map((p) => portrait(p, 'sm'))
  crowd.append(...listeners.map((l) => l.el))
  const caption = el('div', '', 'lr-caption'); caption.setAttribute('aria-live', 'polite')
  const comments = el('div', '', 'lr-comments'); comments.setAttribute('aria-label', 'Audience comments')
  const actions = el('div', '', 'lr-actions')
  body.append(live, stage, caption, crowd, comments, actions)

  const all = [host, ...speakers]
  let turn = 0, timer = 0, raised = false
  const comment = (who: string, text: string) => {
    const c = el('p', '', 'lr-comment'); c.append(el('b', who), el('span', text))
    comments.append(c)
    while (comments.children.length > 4) comments.firstElementChild?.remove()
    comments.scrollTop = comments.scrollHeight
  }
  const speakTurn = (speaker: number, line: string) => {
    all.forEach((p, i) => p.set(i === speaker + 1 ? 'speaking' : 'listening'))
    caption.replaceChildren(el('b', all[speaker + 1]!.el.querySelector('b')!.textContent ?? ''), el('span', line))
    listeners.forEach((l, i) => window.setTimeout(() => { if (l.el.isConnected) l.set(i % 2 ? 'nodding' : 'listening') }, 400 + i * 250))
    window.setTimeout(() => listeners.forEach((l) => l.el.isConnected && l.set('listening')), 2600)
  }
  const next = () => {
    window.clearTimeout(timer)
    if (!body.isConnected) return
    if (turn >= SPACE_TURNS.length) {
      all.forEach((p) => p.set('listening'))
      caption.replaceChildren(el('b', 'Zahra'), el('span', 'That’s our Space for today. Thanks for listening, and thanks to everyone who raised a hand. See you at the next one.'))
      return
    }
    const t = SPACE_TURNS[turn++]!
    speakTurn(t.who, t.line)
    t.comments.forEach((c, i) => window.setTimeout(() => { if (comments.isConnected) comment(AUDIENCE[(turn + i) % AUDIENCE.length]!.name, c) }, 1400 + i * 1500))
    timer = window.setTimeout(next, 6500)
  }

  const hand = button('✋ Raise hand', 'lr-primary')
  const leaveNote = el('p', '', 'lr-note')
  hand.onclick = () => {
    if (raised) return
    raised = true
    window.clearTimeout(timer)
    hand.disabled = true
    listeners.forEach((l) => l.set('curious'))
    all.forEach((p) => p.set('curious'))
    caption.replaceChildren(el('b', 'Zahra'), el('span', 'Oh, I see a hand up. Come on up, you’re welcome to speak.'))
    actions.replaceChildren()
    for (const r of RAISES) {
      const b = button(r.label)
      b.onclick = () => {
        actions.replaceChildren()
        const you = el('p', '', 'lr-you'); you.append(el('b', 'You'), el('span', r.say))
        comments.append(you)
        caption.replaceChildren(el('b', 'You'), el('span', r.say))
        all.forEach((p) => p.set('listening'))
        listeners.forEach((l, i) => window.setTimeout(() => l.el.isConnected && l.set(i % 2 ? 'nodding' : 'listening'), 300 + i * 200))
        window.setTimeout(() => {
          if (!body.isConnected) return
          speakTurn(r.answer.who, r.answer.line)
          r.reactions.forEach((c, i) => window.setTimeout(() => comments.isConnected && comment(AUDIENCE[(i + 1) % AUDIENCE.length]!.name, c), 900 + i * 1200))
          listeners.forEach((l) => l.set('happy'))
          raised = false; hand.disabled = false
          actions.replaceChildren(hand)
          timer = window.setTimeout(next, 7000)
        }, 2600)
      }
      actions.append(b)
    }
  }
  actions.append(hand, leaveNote)
  next()
}

// ---------------------------------------------------------------- Interview

const INTERVIEWER: Person = { name: 'Mrs Bello', role: 'Hiring manager', hue: 220, skin: '#7a4a30', hair: '#1a1210' }
const PANEL: Person = { name: 'Samuel', role: 'Team lead', hue: 20, skin: '#5a3825', hair: '#16110e' }

type Question = { q: string; hints: string[] }
const QUESTIONS: Question[] = [
  { q: 'Thanks for coming in. To start, could you tell me a little about yourself?', hints: ['what you do', 'what you learned', 'why this role'] },
  { q: 'What have you built or practised recently that you’re proud of?', hints: ['a project', 'a lesson', 'a result'] },
  { q: 'Tell me about a time something went wrong. What did you do?', hints: ['the problem', 'what you did', 'what you learned'] },
  { q: 'Why would you like to work with our team?', hints: ['the team', 'what you can offer'] },
]

function analyse(answer: string) {
  const words = answer.trim().split(/\s+/).filter(Boolean)
  const lower = answer.toLowerCase()
  return {
    words: words.length,
    example: /\b(for example|for instance|once|when i|i built|i made|i passed|i created|project|lesson|playground|campus)\b/.test(lower),
    result: /\b(result|learned|learnt|improved|helped|so that|because|which meant|passed|finished)\b/.test(lower),
    question: /\?\s*$/.test(answer.trim()),
  }
}

export function openInterviewRoom(): void {
  const { body } = shell('Mock interview', 'Conference centre, interview room')
  const stage = el('div', '', 'lr-stage lr-panel')
  const interviewer = portrait(INTERVIEWER, 'lg'), panel = portrait(PANEL, 'lg')
  stage.append(interviewer.el, panel.el)
  const log = el('div', '', 'lr-log'); log.setAttribute('aria-live', 'polite')
  const form = el('form', '', 'lr-form')
  const input = el('textarea', '', 'lr-input') as HTMLTextAreaElement
  input.rows = 3; input.maxLength = 500; input.placeholder = 'Type your answer here…'; input.setAttribute('aria-label', 'Your answer')
  const send = button('Answer', 'lr-primary'); send.type = 'submit'
  form.append(input, send)
  const hint = el('p', '', 'lr-note')
  body.append(stage, log, hint, form)

  let qi = 0, followUpFor = -1
  const scores: number[] = []
  const line = (who: string, text: string, cls = '') => {
    const m = el('p', '', `lr-line ${cls}`); m.append(el('b', who), el('span', text)); log.append(m); log.scrollTop = log.scrollHeight
  }
  const ask = () => {
    const q = QUESTIONS[qi]!
    interviewer.set('speaking'); panel.set('listening')
    line(INTERVIEWER.name, q.q, 'them')
    hint.textContent = `Tip: a strong answer mentions ${q.hints.join(', ')}.`
    window.setTimeout(() => { interviewer.set('listening'); panel.set('listening') }, 1800)
    input.disabled = false; send.disabled = false; input.focus()
  }
  // While you type, the interviewers look attentive, like someone listening.
  input.addEventListener('input', () => { interviewer.set(input.value ? 'nodding' : 'listening'); panel.set('listening') })

  const finish = () => {
    form.hidden = true; hint.textContent = ''
    const avg = scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length)
    interviewer.set('happy'); panel.set('nodding')
    const summary = avg >= 2.2 ? 'That was a confident interview. Your answers were clear and had real examples.'
      : avg >= 1.3 ? 'Good effort. Your answers made sense, and adding one concrete example to each would make them stronger.'
      : 'Thanks for practising. Try longer answers with one real example each, and say what you learned from it.'
    line(INTERVIEWER.name, `${summary} We’ll be in touch. And well done for practising, it really does help on the day.`, 'them')
    const again = button('Try the interview again', 'lr-primary')
    again.onclick = () => { document.querySelector('dialog.lr-room')?.remove(); openInterviewRoom() }
    body.append(again)
  }

  form.onsubmit = (e) => {
    e.preventDefault()
    const answer = input.value.trim()
    if (!answer) return
    input.value = ''; input.disabled = true; send.disabled = true
    line('You', answer, 'you')
    interviewer.set('thinking'); panel.set('thinking')
    const a = analyse(answer)
    window.setTimeout(() => {
      if (!body.isConnected) return
      let score = 0
      if (a.words >= 25) score++
      if (a.example) score++
      if (a.result) score++
      scores.push(score)
      const snippet = answer.split(/\s+/).slice(0, 6).join(' ').replace(/[.,!?]+$/, '')
      if (followUpFor !== qi) {
        followUpFor = qi
        let follow: string
        if (a.words < 8) { interviewer.set('curious'); panel.set('curious'); follow = 'Thank you. Could you tell me a bit more about that? I’d love to hear an example.' }
        else if (!a.example) { interviewer.set('curious'); follow = `You mentioned “${snippet}”. Could you give me a specific example of that?`; panel.set('nodding') }
        else { interviewer.set('nodding'); panel.set('happy'); follow = `I like that you brought up “${snippet}”. What did you learn from it, or what would you do differently next time?` }
        line(qi % 2 ? PANEL.name : INTERVIEWER.name, follow, 'them')
        window.setTimeout(() => { interviewer.set('listening'); panel.set('listening') }, 1600)
        input.disabled = false; send.disabled = false; input.focus()
        return
      }
      interviewer.set(score >= 2 ? 'happy' : 'nodding'); panel.set('nodding')
      const react = score >= 2 ? 'Thank you, that’s clear and it gives me a good picture.' : 'Thanks, I appreciate you walking me through that.'
      line(INTERVIEWER.name, react, 'them')
      qi++
      window.setTimeout(() => { if (!body.isConnected) return; if (qi < QUESTIONS.length) ask(); else finish() }, 1500)
    }, 1400)
  }
  line(INTERVIEWER.name, 'Hello, welcome in. Take a seat and make yourself comfortable. Samuel from the team is joining us today.', 'them')
  window.setTimeout(() => { if (body.isConnected) ask() }, 1600)
}
