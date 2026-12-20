// Ask Zahra: inside a lesson, ask your own question and Zahra answers, powered by NEAR AI's private inference (the
// question runs inside a sealed enclave; api/_nearAI.ts). Signed-in players only; a few quick prompts for people
// who do not know what to ask. Answers can be read aloud in Zahra's voice. Never financial advice.
import { heldNearProof } from './state.ts'
import { speak, stopSpeaking } from './speech.ts'
import { cityGuideAnswer, cityStarterQuestions, type GuideGo } from './cityKnowledge.ts'
import { getSave } from './state.ts'
import { SKILL_META, type SkillId } from './logic.ts'
import { nextMission } from './worlds.ts'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const ZAHRA = { gender: 'f', seed: 3, voice: 'zahra' } as const

export async function ask(lesson: string, q: string): Promise<{ answer?: string; by?: string; error?: string; signin?: boolean; go?: GuideGo; follow?: string[] }> {
  const cityAnswer = cityGuideAnswer(q)
  if (cityAnswer) return cityAnswer
  try {
    const { guestLessonAnswer } = await import('./mentorGuestLessons.ts')
    const result = guestLessonAnswer(q, lesson)
    if (result.by.startsWith('Zahra · from the lesson ') && result.answer.trim()) return result
  } catch { /* a refreshed build will be able to load the lesson reader again */ }
  const near = heldNearProof()
  let t: string | null = null
  try { t = await (await import('./login.ts')).accessToken() } catch { /* no active login service */ }
  if (!t && !near) return { signin: true }
  try {
    const r = await fetch('/api/profile?op=ask-zahra', {
      method: 'POST', signal: AbortSignal.timeout(25000),
      headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) },
      body: JSON.stringify({ lesson, q, ...(t ? {} : { near }) }),
    })
    if (r.status === 401 || r.status === 404) return { signin: true }
    const j = await r.json().catch(() => ({})) as { answer?: string; by?: string; error?: string }
    return r.ok ? j : { error: j.error ?? 'Zahra is busy right now. Try again in a moment.' }
  } catch { return { error: 'Zahra took too long. Check your connection and try again.' } }
}


/** A warm hello that notices how far this player has come (read from their own save on this device). */
function mentorHello(): string {
  let passed = 0
  try { passed = Object.values(getSave().skills).filter((x) => x?.passed).length } catch { /* no save yet */ }
  if (!passed) return 'Hi, I’m Zahra. I’m happy you’re here. If you’re just starting, ask me where to begin, or tap a topic below and I’ll walk you through it.'
  const next = (() => { try { const n = nextMission(); return n ? SKILL_META[n]?.title : undefined } catch { return undefined } })()
  const lessons = passed === 1 ? '1 lesson' : `${passed} lessons`
  return `Hi again, lovely to see you. You’ve passed ${lessons} so far${next ? `, and ${next} looks like a good next step` : ''}. What would you like to know today?`
}

/** Take the player to the place an answer talks about. */
function goTo(go: GuideGo, close: () => void): void {
  close()
  if (go.kind === 'playground') {
    void import('./practiceLab.ts').then((m) => m.runLab('risk', true, { space: go.space, ...(go.tab ? { tab: go.tab } : {}) }))
  } else if (go.kind === 'lesson') {
    window.dispatchEvent(new CustomEvent('gd:course', { detail: go.id as SkillId }))
  } else {
    const panel = go.kind === 'campus' ? 'learn' : go.kind === 'profile' ? 'profile' : 'conference'
    window.dispatchEvent(new CustomEvent('gd:follow', { detail: `panel:${panel}` }))
  }
}

// Shown only while the server says NEAR AI is answering (api/track.ts op=features): with no AI credit the keys
// stay hidden (owner, 3 Dec). Asked once per session.
let ready: Promise<boolean> | null = null
export const isReady = () => (ready ??= fetch('/api/track?op=features', { signal: AbortSignal.timeout(6000) }).then((r) => (r.ok ? r.json() : {})).then((j: { askZahra?: boolean }) => !!j.askZahra).catch(() => false))
/** Whether Ask Zahra is on (the top-bar key shows only then). */
export const askZahraOn = (): Promise<boolean> => isReady()

/** The "Ask Zahra" key for a lesson (hidden unless NEAR AI is answering). */
export function askZahraKey(lessonId: string, title: string): HTMLButtonElement {
  const b = el('button', '', 'az-key'); b.type = 'button'; b.hidden = true
  void isReady().then((on) => { b.hidden = !on })
  b.append(el('span', '✦', 'az-spark'), el('b', 'Ask Zahra'), el('small', 'Private AI · NEAR AI'))
  b.onclick = () => openAsk(lessonId, title)
  return b
}

/** Ask Zahra from anywhere in the city (the key on the top bar): any Web3 question, no lesson needed. */
export function openAskZahra(lessonId = '', title = 'City and lessons'): void { openAsk(lessonId, title) }

function openAsk(lessonId: string, title: string): void {
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', 'Ask Zahra')
  const card = el('div', '', 'gm-card az-card')
  const close = () => { stopSpeaking(); shade.remove() }
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), t = el('div')
  t.append(el('p', lessonId ? `Ask Zahra, ${title}` : 'Zahra Mentor', 'gm-kick'), el('h3', 'What would you like to know?', 'gm-title'))
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close
  head.append(t, x)
  const log = el('div', '', 'az-log')
  const chips = el('div', '', 'az-chips')
  for (const s of lessonId ? ['Explain this more simply', 'Give me a real example', 'Why does this matter for my career?', 'What should I check before I try it?'] : cityStarterQuestions) {
    const c = el('button', s, 'az-chip'); c.type = 'button'; c.onclick = () => { input.value = s; void send() }; chips.append(c)
  }
  const form = el('form', '', 'az-form')
  const input = el('input', '', 'az-input') as HTMLInputElement
  input.type = 'text'; input.maxLength = 400; input.placeholder = 'Type your question…'; input.setAttribute('aria-label', 'Your question for Zahra'); input.enterKeyHint = 'send'
  const go = el('button', 'Ask', 'gm-key gm-go az-go'); go.type = 'submit'
  form.append(input, go)
  const fine = el('p', 'The city guide and lesson explanations work without signing in. Sign in for optional follow-up help. Never enter a wallet secret, password or recovery phrase.', 'gm-sub az-fine')
  card.append(head, log, chips, form, fine)
  shade.append(card); document.body.append(shade)
  window.setTimeout(() => input.focus(), 60)

  let busy = false
  const bubble = (text: string, who: 'me' | 'her', by?: string, extra?: { go?: GuideGo; follow?: string[] }) => {
    const b = el('div', '', `az-msg ${who}`)
    b.append(el('p', text))
    if (who === 'her') {
      const row = el('div', '', 'az-meta')
      if (by) row.append(el('small', by))
      const play = el('button', '▶ Listen', 'az-play'); play.type = 'button'; play.onclick = () => speak(text, ZAHRA)
      row.append(play); b.append(row)
      if (extra?.go || extra?.follow?.length) {
        const acts = el('div', '', 'az-acts')
        if (extra.go) {
          const target = extra.go
          const jump = el('button', target.label, 'az-jump'); jump.type = 'button'
          jump.onclick = () => goTo(target, close)
          acts.append(jump)
        }
        for (const f of extra.follow ?? []) {
          const c = el('button', f, 'az-chip az-follow'); c.type = 'button'
          c.onclick = () => { input.value = f; void send() }
          acts.append(c)
        }
        b.append(acts)
      }
    }
    log.append(b); b.scrollIntoView({ behavior: 'smooth', block: 'end' })
    return b
  }
  const send = async () => {
    const q = input.value.trim()
    if (!q || busy) return
    busy = true; go.disabled = true; input.value = ''
    if (/\b(my|here is)\b.{0,35}\b(seed phrase|private key|recovery phrase|password)\b/i.test(q)) {
      bubble('Please don’t share secrets here. If this is a general safety question, ask it without any personal details.', 'her')
      busy = false; go.disabled = false; input.focus(); return
    }
    bubble(q, 'me')
    const wait = bubble('Thinking…', 'her'); wait.classList.add('wait')
    const r = await ask(lessonId, q)
    wait.remove()
    if (r.signin) {
      const b = bubble('I’m not sure about that one yet. Try the name you see on screen, like Wallets or Token Studio, or tap a topic below. You can also sign in for more help.', 'her')
      const s = el('button', 'Sign in', 'gm-key gm-go'); s.type = 'button'; s.onclick = () => { close(); void import('./login.ts').then((l) => l.openLogin()) }
      b.append(s)
    } else if (r.answer) bubble(r.answer, 'her', r.by?.replace(/^Grind District guide · /, 'Zahra, city guide, ').replace(/^Zahra · from the lesson /, 'Zahra, from the lesson '), { go: r.go, follow: r.follow })
    else bubble(r.error ?? 'Zahra is busy right now. Try again in a moment.', 'her')
    busy = false; go.disabled = false; input.focus()
  }
  form.onsubmit = (e) => { e.preventDefault(); void send() }
  if (!lessonId) bubble(mentorHello(), 'her')
}
