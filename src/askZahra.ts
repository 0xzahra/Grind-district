// Ask Zahra: inside a lesson, ask your own question and Zahra answers, powered by NEAR AI's private inference (the
// question runs inside a sealed enclave; api/_nearAI.ts). Signed-in players only; a few quick prompts for people
// who do not know what to ask. Answers can be read aloud in Zahra's voice. Never financial advice.
import { heldNearProof } from './state.ts'
import { speak, stopSpeaking } from './speech.ts'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const ZAHRA = { gender: 'f', seed: 3, voice: 'zahra' } as const

export async function ask(lesson: string, q: string): Promise<{ answer?: string; by?: string; error?: string; signin?: boolean }> {
  const { accessToken } = await import('./login.ts')
  const t = await accessToken()
  const near = heldNearProof()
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
export function openAskZahra(lessonId = '', title = 'Anything in Web3'): void { openAsk(lessonId, title) }

function openAsk(lessonId: string, title: string): void {
  document.getElementById('gd-modal')?.remove()
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', 'Ask Zahra')
  const card = el('div', '', 'gm-card az-card')
  const close = () => { stopSpeaking(); shade.remove() }
  shade.onclick = (e) => { if (e.target === shade) close() }
  const head = el('div', '', 'gm-head'), t = el('div')
  t.append(el('p', `Ask Zahra · ${title}`, 'gm-kick'), el('h3', 'What would you like to know?', 'gm-title'))
  const x = el('button', 'Close', 'gm-key gm-ghost'); x.type = 'button'; x.onclick = close
  head.append(t, x)
  const log = el('div', '', 'az-log')
  const chips = el('div', '', 'az-chips')
  for (const s of lessonId ? ['Explain this more simply', 'Give me a real example', 'Why does this matter for my career?', 'What should I check before I try it?'] : ['What is a seed phrase?', 'How do I spot a rug pull?', 'What are tokenized stocks?', 'What is impermanent loss?']) {
    const c = el('button', s, 'az-chip'); c.type = 'button'; c.onclick = () => { input.value = s; void send() }; chips.append(c)
  }
  const form = el('form', '', 'az-form')
  const input = el('input', '', 'az-input') as HTMLInputElement
  input.type = 'text'; input.maxLength = 400; input.placeholder = 'Type your question…'; input.setAttribute('aria-label', 'Your question for Zahra'); input.enterKeyHint = 'send'
  const go = el('button', 'Ask', 'gm-key gm-go az-go'); go.type = 'submit'
  form.append(input, go)
  const fine = el('p', 'Zahra answers from the Grind District lessons. Zahra explains; she never gives financial advice, and she will never ask for a seed phrase or key.', 'gm-sub az-fine')
  void isReady().then((on) => { if (on) fine.textContent = 'Answers come from a private AI on NEAR AI: your question runs inside a sealed enclave. Zahra explains; she never gives financial advice, and she will never ask for a seed phrase or key.' })
  card.append(head, log, chips, form, fine)
  shade.append(card); document.body.append(shade)
  window.setTimeout(() => input.focus(), 60)

  let busy = false
  const bubble = (text: string, who: 'me' | 'her', by?: string) => {
    const b = el('div', '', `az-msg ${who}`)
    b.append(el('p', text))
    if (who === 'her') {
      const row = el('div', '', 'az-meta')
      if (by) row.append(el('small', by))
      const play = el('button', '▶ Listen', 'az-play'); play.type = 'button'; play.onclick = () => speak(text, ZAHRA)
      row.append(play); b.append(row)
    }
    log.append(b); b.scrollIntoView({ behavior: 'smooth', block: 'end' })
    return b
  }
  const send = async () => {
    const q = input.value.trim()
    if (!q || busy) return
    busy = true; go.disabled = true; input.value = ''
    bubble(q, 'me')
    const wait = bubble('Thinking…', 'her'); wait.classList.add('wait')
    const r = await ask(lessonId, q)
    wait.remove()
    if (r.signin) {
      const b = bubble('Sign in to ask me your own questions. The lesson itself is free to read without signing in.', 'her')
      const s = el('button', 'Sign in', 'gm-key gm-go'); s.type = 'button'; s.onclick = () => { close(); void import('./login.ts').then((l) => l.openLogin()) }
      b.append(s)
    } else if (r.answer) bubble(r.answer, 'her', r.by)
    else bubble(r.error ?? 'Zahra is busy right now. Try again in a moment.', 'her')
    busy = false; go.disabled = false; input.focus()
  }
  form.onsubmit = (e) => { e.preventDefault(); void send() }
}
