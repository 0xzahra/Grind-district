// Extra lessons: the life-skills track on Campus (Zahra's outline, 1 Dec): growth and career, discipline, consistency,
// psychology, procrastination, listening, conversation, public speaking, introverts and extroverts (2 Dec), and high class
// and ethics. Free, with
// Zahra reading each card aloud (when lesson voice is on), three quick checks, and a "your turn" answer you type or
// say out loud that Zahra answers. Life skills give reputation, not a Web3 certificate, so they stay off the CV and
// the lessons leaderboard. Progress lives beside the save (`<slot>.lifeLessons`), so the save format is unchanged.
import { slotKey, addReputation } from './state.ts'
import { speak, stopSpeaking } from './speech.ts'
import { lifeArt, hasLifeArt } from './lifeArt.ts'

type Card = { h: string; t: string }
type Q = { q: string; options: string[]; right: number; why: string }
export type Extra = { id: string; title: string; icon: string; line: string; minutes: number; cards: Card[]; quiz: Q[]; turn: string; more?: string }

export const LIFE: Extra[] = [
  {
    id: 'growth', title: 'Growth and Career', icon: '📈', line: 'Stack skills, show proof, get noticed.', minutes: 6,
    cards: [
      { h: 'Stack skills, do not chase one', t: 'Being in the top 25% at two or three things that fit together beats being average at ten. Writing plus Web3 plus community is a job. Pick the skill next to the one you have, not a random new one.' },
      { h: 'Proof beats promises', t: 'Show what you did, not what you say you can do: a thread you wrote, a dashboard you built, a community you grew. One link to real work opens more doors than a long CV.' },
      { h: 'Ask for feedback on purpose', t: 'Ask one person a month: "What is one thing I could do better?" Then thank them and change something they can see. People help those who visibly use their help.' },
      { h: 'Find a mentor by being useful', t: 'Do not ask a stranger "Will you mentor me?". Read their work, try what they teach, and send a short note with your result. That is how mentors are made.' },
      { h: 'Write your next step down', t: 'Where do you want to be in a year? Write the role, the skill it needs and the first small proof you can make this week. A goal on paper gets done far more often than one in your head.' },
    ],
    quiz: [
      { q: 'Which gets you hired faster?', options: ['Saying you are a fast learner', 'A link to something real you made', 'A longer list of courses'], right: 1, why: 'Proof of work speaks for you when you are not in the room.' },
      { q: 'The best way to find a mentor?', options: ['Message ten people asking "mentor me?"', 'Use their advice, then send them your result', 'Wait to be discovered'], right: 1, why: 'Being useful and showing results is what turns a stranger into a mentor.' },
      { q: 'What is skill stacking?', options: ['Doing many unrelated courses', 'Being strong at a few skills that fit together', 'Listing every tool you have touched'], right: 1, why: 'Two or three skills that fit together make you rare.' },
    ],
    turn: 'In one line, what is the one skill you will build next, and the first proof you will make this week?',
  },
  {
    id: 'discipline', title: 'Discipline', icon: '🧭', line: 'Systems, not willpower.', minutes: 5,
    cards: [
      { h: 'Willpower runs out; systems do not', t: 'Disciplined people are not stronger. They set things up so the right choice is the easy one: the gym bag packed the night before, the phone charging in another room, the lesson booked at the same hour every day.' },
      { h: 'Design your room', t: 'Make good habits obvious and bad ones awkward. Book open on the desk. Snacks out of sight. Apps that eat your time logged out, off the home screen.' },
      { h: 'Keep small promises to yourself', t: 'Every promise you keep to yourself, however small, builds trust in your own word. Start with promises you cannot fail: ten push-ups, one page, one lesson. Then grow them.' },
      { h: 'Start in two minutes', t: 'Shrink any habit to a two-minute start: put on your shoes, open the document, read one card. Starting is the hard part; once you are moving, carrying on is easy.' },
      { h: 'Discipline is freedom', t: 'The point is not to suffer. A few fixed routines free your head for what matters, and the results let you choose your life instead of reacting to it.' },
    ],
    quiz: [
      { q: 'What makes a habit stick best?', options: ['More willpower', 'A setup that makes the right choice easy', 'Waiting until you feel motivated'], right: 1, why: 'Environment beats motivation, every day.' },
      { q: 'You keep skipping workouts. A good first fix?', options: ['A 2-hour plan from tomorrow', 'Pack the bag tonight and start with 5 minutes', 'Buy expensive gear'], right: 1, why: 'Lower the start until it is impossible to skip.' },
      { q: 'Why keep tiny promises to yourself?', options: ['They do not matter', 'Each one builds trust in your own word', 'To post about them'], right: 1, why: 'Self-trust grows one kept promise at a time.' },
    ],
    turn: 'Name one thing you will set up tonight so tomorrow\'s good habit is easy.',
  },
  {
    id: 'consistency', title: 'Consistency', icon: '🔁', line: 'Never miss twice.', minutes: 5,
    cards: [
      { h: 'Small and daily beats big and rare', t: 'Ten minutes a day is over 60 hours a year. One five-hour burst a month feels heroic but loses. The calendar rewards those who turn up.' },
      { h: 'Never miss twice', t: 'Missing a day is life. Missing two is the start of a new habit: not doing it. When you slip, make the next day count, even at the smallest size.' },
      { h: 'Have a minimum day', t: 'Decide the smallest version you will do on your worst day: one card, one paragraph, one walk round the block. The streak survives, and so does the identity.' },
      { h: 'Make progress visible', t: 'A streak counter, ticks on a calendar, a jar of marbles. Seeing the chain makes you want to protect it. Your Campus streak is one of these.' },
      { h: 'Review every week', t: 'Ten minutes each Sunday: what worked, what did not, what changes next week. Consistency is not doing the same thing forever; it is turning up and adjusting.' },
    ],
    quiz: [
      { q: 'You missed yesterday. Best move?', options: ['Give up, the streak is gone', 'Do today, even the minimum version', 'Wait for Monday to restart'], right: 1, why: 'Never miss twice: the next day matters most.' },
      { q: 'What is a "minimum day"?', options: ['A day off', 'The smallest version you will do even on a bad day', 'Doing double tomorrow'], right: 1, why: 'A tiny floor keeps the habit alive.' },
      { q: 'Why a weekly review?', options: ['To feel guilty', 'To keep what works and change what does not', 'It is not needed'], right: 1, why: 'Turning up plus adjusting is real consistency.' },
    ],
    turn: 'What is your minimum day for learning? Write it in one line.',
  },
  {
    id: 'psychology', title: 'Psychology of the Mind', icon: '🧠', line: 'Know the traps your brain sets.', minutes: 6,
    cards: [
      { h: 'Losses hurt twice as much', t: 'Losing $100 feels about twice as bad as winning $100 feels good. That is why people hold losing trades too long, hoping to get back to even. Decide your exit before you enter.' },
      { h: 'Fear of missing out', t: 'When everyone seems to be winning, your brain screams to jump in, usually at the top. Slow down: if it is real, it will still be real tomorrow. Scammers use this fear on purpose.' },
      { h: 'You see what you already believe', t: 'Confirmation bias: we notice the news that agrees with us and skip the rest. Before a big decision, look for the best argument against it, on purpose.' },
      { h: 'Sunk cost', t: 'Money or time already spent is gone whatever you do next. Ask only: "From here, is this still the best use of my next hour or dollar?"' },
      { h: 'Name the feeling', t: 'Saying "I feel anxious" or "I feel greedy" out loud calms the brain\'s alarm and lets you think again. Pause, name it, breathe, then decide.' },
    ],
    quiz: [
      { q: 'A coin you hold is down 40%. The trap is…', options: ['Holding only to "get back to even"', 'Deciding on fresh facts from today', 'Checking your plan'], right: 0, why: 'Loss aversion keeps people in bad positions; decide from here, not from your entry.' },
      { q: 'Everyone on your feed is buying something. Best response?', options: ['Buy now before it is gone', 'Slow down and check it tomorrow', 'Borrow to buy more'], right: 1, why: 'FOMO pushes you in at the worst time; real chances survive a day.' },
      { q: 'How do you beat confirmation bias?', options: ['Only read people who agree', 'Look for the best case against your idea', 'Trust your gut'], right: 1, why: 'Seeking the other side on purpose shows you what you missed.' },
    ],
    turn: 'Which of these traps catches you most, and what will you do next time it shows up?',
  },
  {
    id: 'procrastination', title: 'Beating Procrastination', icon: '⏳', line: 'It is a feeling, not laziness.', minutes: 5,
    cards: [
      { h: 'It is about feelings', t: 'We put things off to escape a bad feeling: boredom, fear of doing it badly, not knowing where to start. Fix the feeling and the task moves.' },
      { h: 'Find the next tiny action', t: '"Write the report" is foggy. "Open the file and write the title" is clear. Always ask: what is the very next physical step?' },
      { h: 'Use a timer', t: 'Work for 25 minutes on one thing, then take a 5-minute break. Anyone can do 25 minutes. After four rounds, take a longer break.' },
      { h: 'Remove the exits', t: 'Phone in another room, one tab open, notifications off. Procrastination needs an easy escape; take it away for the 25 minutes.' },
      { h: 'Forgive and restart', t: 'People who forgive themselves for putting something off procrastinate less next time. Guilt makes the task feel worse. Say "fine, starting now" and go.' },
    ],
    quiz: [
      { q: 'Why do we really procrastinate?', options: ['We are lazy', 'To avoid a bad feeling about the task', 'We have too much time'], right: 1, why: 'It is mood repair; deal with the feeling and the task moves.' },
      { q: 'Your task feels huge. First step?', options: ['Wait for inspiration', 'Name the next tiny physical action', 'Plan everything perfectly'], right: 1, why: 'A clear tiny step beats a foggy big goal.' },
      { q: 'You wasted the morning. Best move?', options: ['Beat yourself up', 'Forgive it and start a 25-minute timer', 'Write the whole day off'], right: 1, why: 'Self-forgiveness makes the restart easier.' },
    ],
    turn: 'What have you been putting off, and what is its next tiny step?',
  },
  {
    id: 'listening', title: 'Listening', icon: '👂', line: 'Listen to understand, not to reply.', minutes: 5,
    cards: [
      { h: 'Most people wait to talk', t: 'While the other person speaks, most of us are planning our answer. Try to listen only to understand. You will hear twice as much.' },
      { h: 'Reflect it back', t: '"So you are saying the launch slipped because of the audit?" Repeating the point in your own words shows you heard and lets them correct you.' },
      { h: 'Ask one more question', t: 'Before giving advice, ask one more: "What happened next?" or "What would help most?" The real issue often comes out in the second answer.' },
      { h: 'Be easy with silence', t: 'After someone finishes, wait a beat. People often add the most important thing after a short pause.' },
      { h: 'Your body listens too', t: 'Face them, phone away, nod, keep relaxed eye contact. People feel heard before they hear a word from you.' },
    ],
    quiz: [
      { q: 'A friend tells you about a problem. Best first reply?', options: ['Your own similar story', 'Reflect what they said and ask one more question', 'Instant advice'], right: 1, why: 'Understanding comes before advice.' },
      { q: 'Why pause after someone finishes?', options: ['It is rude', 'They often add the key point', 'To look clever'], right: 1, why: 'A short silence invites the real point.' },
      { q: 'Which shows you are listening?', options: ['Checking your phone', 'Facing them and nodding', 'Finishing their sentences'], right: 1, why: 'Your body shows attention before your words do.' },
    ],
    turn: 'Who will you really listen to today, and what one question will you ask them?',
  },
  {
    id: 'conversation', title: 'Conversation', icon: '💬', line: 'Easy talk with anyone.', minutes: 5,
    cards: [
      { h: 'Open questions', t: 'Questions that start with how, what or why open people up: "How did you get into design?" Yes-or-no questions end the talk.' },
      { h: 'Four safe topics', t: 'Family, work, free time and dreams. When the talk slows, move to the next one: "What do you do when you are not working?"' },
      { h: 'Give a little, then ask', t: 'Share something small about yourself, then hand the talk back with a question. A conversation is a game of catch, not a speech.' },
      { h: 'Remember and follow up', t: 'Use their name, remember one detail and bring it up next time: "How did the exam go?" People never forget someone who remembered.' },
      { h: 'End well', t: 'Leave on a high: "I have loved hearing about your project. Let me not keep you; let\'s talk again." A clean ending makes the whole talk feel good.' },
    ],
    quiz: [
      { q: 'Which question keeps a talk going?', options: ['"Do you like it here?"', '"What brought you to this event?"', '"Nice weather, right?"'], right: 1, why: 'Open questions invite stories.' },
      { q: 'The talk has gone quiet. Easy next move?', options: ['Walk away', 'Switch to another of the four topics', 'Check your phone'], right: 1, why: 'Family, work, free time and dreams are always open.' },
      { q: 'What makes people remember you?', options: ['Talking about yourself', 'Remembering their detail and following up', 'Being the loudest'], right: 1, why: 'Being remembered starts with remembering.' },
    ],
    turn: 'Write one open question you could ask someone you meet today.',
  },
  {
    id: 'speaking', title: 'Public Speaking', icon: '🎤', line: 'One message, said clearly.', minutes: 6,
    cards: [
      { h: 'One message', t: 'Before any talk, finish this sentence: "If they remember one thing, it is…". Everything else in the talk supports that one line.' },
      { h: 'A simple shape', t: 'Point, reason, example, point again. "Save first. Because emergencies come. Last year my phone broke and I paid cash. So: save first." It works for one minute or twenty.' },
      { h: 'Pause on purpose', t: 'A pause after a key line lets it land and makes you look calm. Replace "um" with silence; the audience hears confidence.' },
      { h: 'Your voice is an instrument', t: 'Change your pace, volume and tone: slower and lower for the serious part, brighter for the story. A flat voice loses a room even with great words.' },
      { h: 'Practise out loud', t: 'Rehearse standing up, out loud, three times, and record one on your phone. Nerves are just energy: breathe slowly, plant your feet, look at one friendly face.' },
    ],
    quiz: [
      { q: 'What should you decide first?', options: ['Your slides', 'The one message they must remember', 'Your jokes'], right: 1, why: 'One clear message holds the talk together.' },
      { q: 'You lose your place. Best move?', options: ['Say "um" until you remember', 'Pause calmly, breathe, carry on', 'Apologise again and again'], right: 1, why: 'A pause looks confident; nobody knows you lost your place.' },
      { q: 'Best way to practise?', options: ['Read it silently', 'Out loud, standing, and record it', 'Do not practise; be natural'], right: 1, why: 'Out loud is the only practice that transfers to the stage.' },
    ],
    turn: 'Write the one message of a one-minute talk about something you know well.',
    more: 'Want more? The communication coach Vinh Giang (askvinh) shares free videos on voice, pace and storytelling. Watch one, then practise it out loud.',
  },
  {
    id: 'temperament', title: 'Introvert, Extrovert, Ambivert', icon: '🔋', line: 'Know where your energy comes from, and grind your way.', minutes: 6,
    cards: [
      { h: 'It is about energy, not shyness', t: 'An introvert recharges alone and tires after a lot of people. An extrovert recharges with people and tires when alone too long. An ambivert sits in between and leans either way depending on the day. Shy means nervous around people; it is different, and any type can be shy or confident.' },
      { h: 'Most people are in between', t: 'Temperament is a scale, not two boxes. Most people are ambiverts. Nobody is better: each type has strengths, and each can learn the skills of the others. Knowing your type tells you how to plan your day, not what you can or cannot do.' },
      { h: 'Introverts in crypto', t: 'Strengths: deep research, reading whitepapers and contracts, writing long threads, building, analysing on-chain data, calm decisions in a panic. Watch out: staying invisible. Your work speaks only if people see it, so post it, and pick small groups or text over big calls.' },
      { h: 'Extroverts in crypto', t: 'Strengths: community management, Spaces and events, partnerships, business development, getting a room excited. Watch out: hype. Energy from the crowd can turn into FOMO and loud calls you have not checked. Build a habit of quiet research before you speak.' },
      { h: 'Ambiverts, and everyone: plan your energy', t: 'Ambiverts can switch: a research morning, a Spaces evening. Whatever you are, plan your grind around your battery: deep work when you are fresh, people time when you have energy for it, and real rest. Burnout hits every type. Crypto runs all day, every day; you do not have to.' },
    ],
    quiz: [
      { q: 'What really separates introverts from extroverts?', options: ['Introverts are shy, extroverts are confident', 'Where they get their energy: alone, or with people', 'Introverts are smarter'], right: 1, why: 'It is about how you recharge. Shyness is a separate thing.' },
      { q: 'An introvert wants to be known in Web3. A good plan?', options: ['Stay quiet until someone notices', 'Share deep work in writing: threads, dashboards, write-ups', 'Force themselves to host a daily call'], right: 1, why: 'Use your strength (depth) where people can see it.' },
      { q: 'An extrovert is fired up after a hype-filled Space. Before buying the token, they should:', options: ['Buy now before it pumps', 'Do quiet research first: the contract, the pool, the team', 'Ask the Space host'], right: 1, why: 'Crowd energy is great for community, risky for decisions.' },
    ],
    turn: 'Which are you: introvert, extrovert or in between? Name one way you will plan your grind around your energy this week.',
  },
  {
    id: 'ethics', title: 'High Class and Ethics', icon: '🤝', line: 'Integrity is the real luxury.', minutes: 6,
    cards: [
      { h: 'Integrity when nobody watches', t: 'Class is how you act when nobody is looking: returning extra change, not taking credit for others\' work, keeping secrets you were trusted with.' },
      { h: 'Keep your word, and your time', t: 'Turn up when you said, do what you said, and say early when you cannot. Being reliable is rarer than being talented, and people pay for it.' },
      { h: 'Honest in business', t: 'Never fake numbers, volume or reviews, and say clearly when you are paid to promote something. In Web3 a reputation takes years to build and one dishonest post to lose.' },
      { h: 'Respect everyone the same', t: 'How you treat the cleaner, the waiter and the new intern says more about you than how you treat the boss. Learn names, say thank you, look people in the eye.' },
      { h: 'Give credit, take blame', t: 'Share credit in public and take responsibility for mistakes straight away. Leaders who do this get loyalty money cannot buy.' },
    ],
    quiz: [
      { q: 'You are paid to post about a project. The ethical move?', options: ['Post as if it were your own idea', 'Say clearly it is a paid promotion', 'Post and delete later'], right: 1, why: 'Disclosure keeps your followers\' trust, and in many places it is the law.' },
      { q: 'You will be late to a meeting. Best move?', options: ['Say nothing and hope', 'Tell them early with a new time', 'Make an excuse later'], right: 1, why: 'Reliability includes warning people early.' },
      { q: 'Your teammate\'s idea won the deal. What do you do?', options: ['Present it as yours', 'Credit them in front of everyone', 'Say nothing'], right: 1, why: 'Giving credit in public builds trust and loyalty.' },
    ],
    turn: 'Name one promise you will keep this week, however small.',
    more: 'Manners and polish live at the Etiquette House: its free classes (introductions, the table, dress codes, conversation, thank-you notes, a steady mind) and the Society Masterclasses.',
  },
]

const REP = 3, ALL_REP = 10
const key = () => `${slotKey()}.lifeLessons`
export const lifeDone = (): string[] => { try { const v = JSON.parse(localStorage.getItem(key()) ?? '[]') as unknown; return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [] } catch { return [] } }
function pass(id: string): string {
  const d = lifeDone()
  if (d.includes(id)) return 'Already passed. Good to revise.'
  d.push(id)
  try { localStorage.setItem(key(), JSON.stringify(d)) } catch { /* private mode */ }
  const x = LIFE.find((e) => e.id === id)!
  window.setTimeout(() => addReputation(REP, `Reputation: ${x.title}`, 'Extra lesson passed on Campus.'), 0)
  if (d.length >= LIFE.length) window.setTimeout(() => addReputation(ALL_REP, 'Reputation: well-rounded', 'Every Extra lesson passed.'), 30)
  return d.length >= LIFE.length ? `Passed. That is every Extra lesson: well-rounded (+${REP + ALL_REP} reputation).` : `Passed: +${REP} reputation.`
}

const ZAHRA = { gender: 'f', seed: 3, voice: 'zahra' } as const
const voiceOn = () => { try { return localStorage.getItem('gd.lessonVoice') !== 'off' } catch { return true } }
const say = (t: string) => { if (voiceOn()) speak(t, ZAHRA) }
/** Zahra's answer to your "your turn" line: specific to what you wrote where she can be, never a grade. */
export function zahraReply(text: string, lesson: string): string {
  const t = text.trim().toLowerCase()
  if (t.length < 6) return 'Give me a bit more than that. One real line, so you can hold yourself to it.'
  const time = /\b(today|tonight|tomorrow|this week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d+\s?(min|minutes|hours?|am|pm))\b/.test(t)
  const small = /\b(one|1|small|tiny|first|start|just|only|title|minutes?|mins?|page|card|\d+\s?min(ute)?s?)\b/.test(t)
  const vague = /\b(try|maybe|someday|soon|more|better|hopefully)\b/.test(t) && !time
  if (vague) return 'I like it, but "try" and "someday" let you off the hook. Put a day on it, and make it small enough that you cannot fail.'
  if (time && small) return `That is a real plan: small, and with a time on it. Do it, then come back and tell me how it went.`
  if (time) return 'Good, it has a time. Now shrink the first step until it takes two minutes, and it will happen.'
  if (lesson === 'speaking') return 'Nice line. Now say it out loud three times, slower each time, with a pause before the last word.'
  if (lesson === 'listening' || lesson === 'conversation') return 'Good question. Ask it, then really listen to the second answer: that is where people open up.'
  return 'Good. Now give it a time: today, tomorrow or this week. A plan without a day stays a wish.'
}

type H = { para: (text: string, c?: string) => HTMLElement; button: (text: string, c: string, f: () => void) => HTMLElement; finish: (m: string) => void; etiquette?: () => void }
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
type SpeechRec = { lang: string; interimResults: boolean; maxAlternatives: number; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null }

/** One Extra lesson: cards (read aloud), three checks, then your turn. `onBack` returns to the list. */
export function lifeLesson(x: Extra, h: H, onBack: () => void): HTMLElement {
  const root = el('div', 'soc xl')
  let step = 0, q = 0, review = false, firstTry = true, missed = 0
  const total = x.cards.length
  const used = new Set([x.id])
  const illustrations = x.cards.map((card, i) => {
    if (!i) return x.id
    const words = card.h.toLowerCase() + ' ' + card.t.toLowerCase()
    const matches: [RegExp, string][] = [
      [/practice|repeat|again|daily|habit/, 'consistency'], [/focus|plan|discipline/, 'discipline'],
      [/ask|question|conversation/, 'conversation'], [/listen|hear/, 'listening'], [/talk|speak|voice/, 'speaking'],
      [/time|minute|start|later/, 'procrastination'], [/people|energy|social/, 'temperament'],
      [/brain|mind|think|feel/, 'psychology'], [/skill|work|career/, 'growth'], [/respect|honest|trust/, 'ethics'],
    ]
    const subject = matches.find(([pattern, id]) => !used.has(id) && pattern.test(words))?.[1]
      ?? LIFE.find(item => !used.has(item.id))?.id ?? x.id
    used.add(subject)
    return subject
  })
  const advance = (direction: number) => {
    if (step >= total || (step === 0 && direction < 0)) return
    stopSpeaking()
    step = review && direction > 0 ? total : step + direction
    review = false
    render()
  }
  let touchY = 0, touchX = 0, allowNext = false, allowPrev = false
  root.addEventListener('touchstart', e => {
    allowNext = allowPrev = e.touches.length === 1
    for (let n = root.parentElement; n; n = n.parentElement) {
      if (n.scrollTop > 2) allowPrev = false
      if (n.scrollHeight > n.clientHeight + n.scrollTop + 2 && /auto|scroll/.test(getComputedStyle(n).overflowY)) allowNext = false
      if (n.id === 'sheet') break
    }
    touchY = e.touches[0]!.clientY
    touchX = e.touches[0]!.clientX
  }, { passive: true })
  root.addEventListener('touchend', e => {
    const finger = e.changedTouches[0]
    if (!finger || e.touches.length || step >= total) return
    const dy = touchY - finger.clientY
    if (dy > 0 ? !allowNext : !allowPrev) return
    if (Math.abs(dy) > Math.max(52, Math.abs(finger.clientX - touchX))) advance(Math.sign(dy))
  }, { passive: true })
  root.addEventListener('keydown', e => {
    if (step < total && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault()
      advance(e.key === 'ArrowDown' ? 1 : -1)
      root.focus({ preventScroll: true })
    }
  })
  root.tabIndex = -1
  const render = () => {
    root.replaceChildren()
    root.classList.toggle('xl-watching', step < total)
    for (let n = root.parentElement; n; n = n.parentElement) {
      n.scrollTop = 0
      if (n.id === 'sheet') break
    }
    const head = el('div', 'et-lesson-h'); const words = el('div'); words.append(el('h4', 'soc-h', hasLifeArt(x.id) ? x.title : `${x.icon} ${x.title}`), el('p', 'mc-tag', x.line))
    head.append(words); root.append(head)
    const dd = el('div', 'et-dots'); for (let i = 0; i < total + x.quiz.length + 1; i++) { const at = step < total ? step : total + q; dd.append(el('i', i < at ? 'done' : i === at ? 'on' : '')) } root.append(dd)
    if (step < total) {
      const c = x.cards[step]!
      const clip = el('article', 'life-clip')
      clip.append(lifeArt(illustrations[step]!, 'life-scene'),
        el('small', '', review ? 'Review' : `Zahra  /  ${step + 1} of ${total}`),
        el('h3', '', c.h), el('p', '', c.t))
      const controls = el('div', 'life-actions')
      const key = `gd.like.life.${x.id}.${step}`
      let liked = false
      try { liked = localStorage.getItem(key) === '1' } catch { /* private browsing */ }
      const like = h.button('♥ Like', 'ghost', () => {
        liked = !liked
        like.setAttribute('aria-pressed', String(liked))
        try { localStorage.setItem(key, liked ? '1' : '0') } catch { /* private browsing */ }
      })
      like.setAttribute('aria-pressed', String(liked))
      controls.append(like, h.button('Share', 'ghost', async () => {
        const text = `${x.title} · ${c.h}\n${c.t}`
        try {
          if (navigator.share) await navigator.share({ text, url: location.origin })
          else { await navigator.clipboard.writeText(text + '\n' + location.origin); h.finish('Copied lesson') }
        } catch (e) { if ((e as Error).name !== 'AbortError') h.finish('Sharing is unavailable.') }
      }), h.button('Listen', 'ghost', () => { stopSpeaking(); speak(c.h + '. ' + c.t, ZAHRA) }))
      const nav = el('div', 'life-actions')
      if (step > 0 && !review) nav.append(h.button('Previous', 'ghost', () => advance(-1)))
      nav.append(h.button(review ? 'Try again' : step === total - 1 ? 'Start practice' : 'Next ↑', 'primary', () => advance(1)))
      root.append(clip, controls, nav)
      say(`${c.h}. ${c.t}`)
    } else if (q < x.quiz.length) {
      const it = x.quiz[q]!
      const card = el('div', 'et-card ask'); card.append(el('p', 'mc-card-h', `Check ${q + 1} of ${x.quiz.length}`), el('p', 'soc-card-t', it.q))
      root.append(card)
      it.options.forEach((o, i) => root.append(h.button(o, 'ghost', () => {
        if (i === it.right) {
          const praise = ['Yes! Exactly.', 'Spot on.', 'That is it. Well done.'][q % 3]!
          say(`${praise} ${it.why}`)
          h.finish(`${praise} ${it.why}`)
          q += 1; firstTry = true; render()
        } else {
          missed += firstTry ? 1 : 0; firstTry = false
          // Replay the card with the most shared words from this explanation, then retry the same check.
          const terms = it.why.toLowerCase().match(/[a-z]{4,}/g) ?? []
          const score = x.cards.map(c => terms.filter(word => (c.h + ' ' + c.t).toLowerCase().includes(word)).length)
          step = score.indexOf(Math.max(...score))
          review = true
          h.finish(it.why)
          render()
        }
      })))
    } else {
      // Your turn: a line you type or say. Zahra answers it; nothing is graded or sent anywhere.
      const card = el('div', 'et-card'); card.append(el('p', 'mc-card-h', 'Your turn'), el('p', 'soc-card-t', x.turn))
      root.append(card)
      const box = el('textarea', 'xl-turn'); box.rows = 3; box.maxLength = 280; box.placeholder = 'Type your answer, or tap the mic and say it'
      box.setAttribute('aria-label', 'Your answer')
      root.append(box)
      const reply = el('p', 'xl-reply'); reply.setAttribute('aria-live', 'polite'); root.append(reply)
      const row = el('div', 'xl-row')
      const Rec = (window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SpeechRec }).webkitSpeechRecognition
      if (Rec) {
        const mic = h.button('🎤 Say it', 'ghost', () => {
          try {
            stopSpeaking()
            const r = new Rec(); r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1
            mic.textContent = '● Listening…'
            r.onresult = (e) => { const t = e.results[0]?.[0]?.transcript ?? ''; box.value = `${box.value ? `${box.value} ` : ''}${t}`.slice(0, 280) }
            r.onerror = () => { mic.textContent = '🎤 Say it' }
            r.onend = () => { mic.textContent = '🎤 Say it' }
            r.start()
          } catch { mic.textContent = '🎤 Say it' }
        })
        row.append(mic)
      }
      const doneMsg = () => {
        const msg = pass(x.id)
        h.finish(`${missed ? `${missed} to review next time. ` : 'Every check first time. '}${msg}`)
      }
      row.append(h.button('Send to Zahra', 'primary', () => {
        const line = zahraReply(box.value, x.id)
        reply.textContent = `Zahra: ${line}`
        say(line)
        if (!root.querySelector('.xl-finish')) { const f = h.button('Finish the lesson', 'primary', () => { doneMsg(); onBack() }); f.classList.add('xl-finish'); reply.after(f) }
      }))
      row.append(h.button('Skip', 'ghost', () => { doneMsg(); onBack() }))
      root.append(row)
      if (x.more) root.append(h.para(x.more, 'muted'))
      if (x.id === 'ethics' && h.etiquette) root.append(h.button('Open the Etiquette House classes', 'ghost', () => h.etiquette!()))
    }
    root.append(h.button('All life skills', 'ghost', () => { stopSpeaking(); onBack() }))
  }
  render()
  return root
}

/** The Extra lessons list (a grid of tiles), for the Campus panel. */
export function lifeList(h: H, open: (x: Extra) => void): HTMLElement {
  const box = el('div', 'soc')
  const d = lifeDone()
  const sec = el('div', 'et-sec'); sec.append(el('h4', 'soc-h', 'Life skills'), el('span', 'et-sec-tag free', `${d.length}/${LIFE.length}`))
  box.append(sec, h.para('Free. Career, habits, mind, people and speaking, with Zahra reading each card. Reputation, not a certificate.', 'et-lead'))
  const grid = el('div', 'et-grid')
  for (const x of LIFE) {
    const passed = d.includes(x.id)
    const tile = el('button', `et-tile${passed ? ' passed' : ''}`); tile.type = 'button'
    tile.append(hasLifeArt(x.id) ? lifeArt(x.id) : el('span', 'xl-ico', x.icon), el('span', 'et-t', x.title), el('span', 'et-s', x.line))
    const meta = el('span', 'et-meta'); if (passed) meta.append(el('span', 'et-chip done', '✓ Passed')); meta.append(el('span', 'et-min', `${x.minutes} min`))
    tile.append(meta)
    tile.addEventListener('click', () => open(x))
    grid.append(tile)
  }
  box.append(grid)
  return box
}
