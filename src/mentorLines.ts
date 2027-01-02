// Zahra's words, kept apart from the card logic so the recorded voice clips (scripts/gen-zahra-voice.py) can be
// made from exactly these strings. Change a line here and regenerate its clip; until then it falls back to the
// device's own voice. No DOM or save access in this file.
import type { SkillId } from './logic.ts'

/** Hand-written first-lesson cards. Other courses fall back to bite-size chunks of their paragraphs. */
export const FIRST_CARDS: Partial<Record<SkillId, string[]>> = {
  internet: [
    "Hi, I'm Zahra. Welcome to The Internet. Let’s start with the first mission right here.",
    'The internet is computers talking to computers. Your phone is one. Servers stay on and answer requests.',
    'Open a page and your phone asks a server for it. The answer comes back in small packets.',
    'Nobody owns the whole internet. It works because everyone follows the same rules, called protocols.',
    'Two quick checks and this mission goes on your CV.',
  ],
  spot: [
    "Hi, I'm Zahra. Everyone in this city starts at zero. Let’s start with the Internet lesson at Campus before we trade.",
    'A spot trade buys the real thing, right now. Buy a coin on the spot desk and you hold that coin.',
    'Buyers bid. Sellers ask. The gap between the best bid and the best ask is the spread.',
    'Crossing the spread costs you before any fee. A wide spread usually means few people are trading.',
    'Two quick questions and this lesson goes on your CV.',
  ],
}

export const PLACEMENT = [
  { prompt: 'Someone asks for your seed phrase to "verify" your wallet. What can they do with it?', choices: ['Nothing, it is just a backup word list', 'Take everything in the wallet', 'Only see your balance'], answer: 1 },
  { prompt: 'You add two tokens to a liquidity pool and one price doubles. What usually happens?', choices: ['You end up with less of the token that went up (impermanent loss)', 'The pool pays you double', 'Nothing changes in the pool'], answer: 0 },
  { prompt: 'In most DAOs, what decides a vote?', choices: ['The founder alone', 'Governance tokens or membership held by voters', 'Whoever posts first'], answer: 1 },
]

/** Split lesson paragraphs into cards of at most two sentences (sources are dropped from the cards). */
/** A lesson's last card: the one line to keep (the same line the CV gets). Recorded in Zahra's voice. */
export const rememberLine = (keep: string): string => `Remember this: ${keep.charAt(0).toUpperCase()}${keep.slice(1)}.`
/** How Zahra reads a check aloud: the question, then each choice with its number. Recorded in her voice. */
export const questionLine = (q: { prompt: string; choices: string[] }): string => `${q.prompt} ${q.choices.map((c, k) => `${k + 1}: ${c}.`).join(' ')}`
export const quizPrompt = (prompt: string): string => prompt.replace(/^\d+\. |^(?:Slide it|Slide the timeline|Match it|Sort it|Connect it|Stack it|Roleplay|Flag it): /, '')

export function biteCards(paragraphs: string[]): string[] {
  const out: string[] = []
  for (const p of paragraphs) {
    if (/^Sources?:/i.test(p.trim())) continue
    // A dot inside a word (revoke.cash, x.com, 0.5) is not the end of a sentence: hide it while splitting.
    const DOT = '\u0007'
    const kept = p.replace(/(\w)\.(?=\w)/g, `$1${DOT}`).replace(/\.hermes(?=\u0007md\b)/g, `${DOT}hermes`)
    const sentences = (kept.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [kept]).map((s) => s.split(DOT).join('.'))
    let cur = ''
    let n = 0
    for (const s of sentences) {
      if (n >= 2 || (cur && (cur + ' ' + s).length > 190)) { out.push(cur); cur = ''; n = 0 }
      cur = cur ? `${cur} ${s}` : s
      n += 1
    }
    if (cur) out.push(cur)
  }
  return out
}

/** Welcome tour: Web3 in two lines, then how to play. `spot` is the control that glows while she says it. */
// Three cards only (owner, 2 Dec: "the onboarding is too much, make it simple"): what this is, how to move, the
// one thing to do first. Everything else the player finds by playing.
export const TOUR: Array<{ say: string; spot?: string }> = [
  { say: 'Welcome to Grind District! I\u2019m Zahra. Here you learn Web3 by doing it: pass a lesson to add it to your CV. Complete a section and sign in to verify its certificate. No real money involved.' },
  { say: 'Walk with the joystick, or W A S D on a computer. Drag to look around.', spot: '#stick' },
  { say: 'Your first lesson is with me at Campus, just north of here. One rule in this city: never share your seed phrase. Ready?' },
]

/** Lines Zahra says outside the lessons. */
export const LINES = {
  hello: 'Hi, I\u2019m Zahra, your guide here at Campus. I help everyone find their feet in Web3. Want a quick tour, or shall we start your next lesson?',
  /** First visit (no lesson passed yet): what this place is, what they get, and the one step, in plain words. */
  helloNew: 'Hi, I\u2019m Zahra! This is Campus, where you learn Web3 one short lesson at a time. Lesson lengths vary. A pass adds the lesson to your CV, and a completed section can earn a verified certificate when you sign in. Shall we do your first one now?',
  helloDone: 'Hi again! You\u2019ve done every lesson I teach out here. Campus has the rest, and Learn has your next move. Want the tour again?',
  intro: "Hi, I'm Zahra. Are you new to crypto (a Normie) or already a Homie? Three quick questions and I'll start you at the right lesson.",
  homie: 'Homie. Nice. Everyone in this city still starts at The Internet, so it should go fast for you.',
  homieDone: 'Homie. Every mission is already on your CV.',
  pass: 'Nice. That\u2019s on your CV. Finish the three Internet missions, then sign in to verify the section certificate.',
}
/** Zahra's welcome on the first card a new player sees (ui.ts 'intro'), recorded with her other lines. */
export const WELCOME_LINE = 'Welcome! I\u2019m Zahra, your guide. Everyone starts at zero here. Follow the gold marker to Campus, and You can start a lesson and add your pass to your CV.'
export const FIXED_LINES: string[] = [...Object.values(LINES), WELCOME_LINE]

// Updated wording needs a matching approved recording before it is spoken.
export const CAPTION_ONLY_LINES = new Set([TOUR[0]!.say, LINES.helloNew, LINES.pass, WELCOME_LINE, ...Object.values(FIRST_CARDS).flat().filter(x=>x.includes('first mission right here')||x.includes('Internet lesson at Campus before we trade'))])
