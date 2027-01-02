import { openTopicPractice } from './topicPractice.ts'
// Extra lessons: the life-skills track on Campus (Zahra's outline, 1 Dec): growth and career, discipline, consistency,
// psychology, procrastination, listening, conversation, public speaking, introverts and extroverts (2 Dec), and high class
// and ethics. Free, with
// Zahra reading each card aloud (when lesson voice is on), three quick checks, and a "your turn" answer you type or
// say out loud that Zahra answers. Life skills give reputation, not a Web3 certificate, so they stay off the CV and
// the lessons leaderboard. Progress lives beside the save (`<slot>.lifeLessons`), so the save format is unchanged.
import { slotKey, addReputation } from './state.ts'
import { speak, stopSpeaking } from './speech.ts'
import { lifeArt, hasLifeArt } from './lifeArt.ts'

import type { Scene } from './studioNotes.ts'

type Card = { h: string; scene: Scene; labels: string; t: string }
type Q = { q: string; options: string[]; right: number; why: string }
export type Extra = { id: string; title: string; icon: string; line: string; minutes: number; cards: Card[]; quiz: Q[]; turn: string; more?: string }

export const LIFE: Extra[] = [
  {
    id: 'growth', title: 'Growth and Career', icon: '📈', line: 'Stack skills, show proof, get noticed.', minutes: 6,
    cards: [
      { h: "Stack two skills", scene: 'venn', labels: 'Writing|A guide|Design', t: "Ada writes well. Her club needs a visual guide. She learns basic layout and combines both skills to make a one-page welcome guide." },
      { h: "Give them something to open", scene: 'desk', labels: 'Problem|Sample|Link', t: "A client asks what Ada can do. She shares the guide with permission and explains how it helps new members find their first meeting." },
      { h: "Ask for one edit", scene: 'chat', labels: 'Any trouble?|Tiny print|Fixed it!', t: "Ada asks a new member which part was confusing. The meeting time was hard to read. She enlarges it and sends the revision back." },
      { h: "Start a mentor conversation", scene: 'chat', labels: 'I tried it|Here it is|Any tips?', t: "Ada tries a designer’s tip, then sends both versions. “Your tip helped me simplify this guide. What would you change next?”" },
      { h: "Plan backwards", scene: 'steps', labels: 'One poster|Portfolio|Design role', t: "Ada wants a design role. She needs a portfolio. This Friday, she’ll make a poster and ask the club to test it." },
    ],
    quiz: [
      { q: 'Which gives a client evidence of your skills?', options: ['Saying you are a fast learner', 'A link to something real you made', 'A longer list of courses'], right: 1, why: 'Proof of work speaks for you when you are not in the room.' },
      { q: 'You tried a designer’s tip. What could start a useful conversation?', options: ['Message ten people asking "mentor me?"', 'Use their advice, then send them your result', 'Wait to be discovered'], right: 1, why: 'Being useful and showing results is what turns a stranger into a mentor.' },
      { q: 'What is skill stacking?', options: ['Doing many unrelated courses', 'Being strong at a few skills that fit together', 'Listing every tool you have touched'], right: 1, why: 'Two or three skills that fit together make you rare.' },
    ],
    turn: 'In one line, what is the one skill you will build next, and the first proof you will make this week?',
  },
  {
    id: 'discipline', title: 'Discipline', icon: '🧭', line: 'Systems, not willpower.', minutes: 5,
    cards: [
      { h: "Set up the night before", scene: 'calendar', labels: 'Pack bag|Set alarm|Walk', t: "Tobi keeps missing workouts. Tonight he packs his bag and sets a reminder. Tomorrow’s plan is a five-minute walk after breakfast." },
      { h: "Make the good choice easy", scene: 'desk', labels: 'Phone away|Book open|First page', t: "Tobi usually scrolls while he studies. He charges his phone across the room and leaves his book open at the next page." },
      { h: "Keep a small promise", scene: 'steps', labels: 'One page|Repeat|Add a page', t: "Tobi promises himself one page after breakfast. Each time he follows through, he builds trust in his plan. He can add a page later." },
      { h: "Give it two minutes", scene: 'timer', labels: 'Shoes on|Two minutes|Keep going?', t: "A whole workout feels like too much. Tobi puts on his shoes and walks for two minutes. Then he decides whether to continue." },
      { h: "Make room for friends", scene: 'calendar', labels: 'Study|Walk|Free time', t: "When a friend calls, Tobi knows when he’s free. A regular study hour makes it easier to say yes to a game later." },
    ],
    quiz: [
      { q: 'What can help a new habit stick?', options: ['More willpower', 'A setup that makes the right choice easy', 'Waiting until you feel motivated'], right: 1, why: 'Environment beats motivation, every day.' },
      { q: 'You keep skipping workouts. A good first fix?', options: ['A 2-hour plan from tomorrow', 'Pack the bag tonight and start with 5 minutes', 'Buy expensive gear'], right: 1, why: 'Lower the start until it is impossible to skip.' },
      { q: 'Why keep tiny promises to yourself?', options: ['They do not matter', 'Each one builds trust in your own word', 'To post about them'], right: 1, why: 'Self-trust grows one kept promise at a time.' },
    ],
    turn: 'Name one thing you will set up tonight so tomorrow\'s good habit is easy.',
  },
  {
    id: 'consistency', title: 'Consistency', icon: '🔁', line: 'Never miss twice.', minutes: 5,
    cards: [
      { h: "What ten minutes adds up to", scene: 'calendar', labels: '10 minutes|7 days|70 minutes', t: "Zainab sketches for ten minutes a day. After one week, that’s seventy minutes of practice. How much time could you set aside?" },
      { h: "Recover after a gap", scene: 'calendar', labels: 'Monday|Missed Tue|Restart Wed', t: "On Tuesday, Zainab misses her sketch. On Wednesday, she draws one leaf. A missed day doesn’t erase Monday’s work." },
      { h: "Pick a minimum day", scene: 'desk', labels: 'Busy day|One leaf|Done', t: "An exam is coming up. Zainab’s smallest version of practice is one leaf on a scrap of paper. That counts today." },
      { h: "Make progress visible", scene: 'calendar', labels: 'Draw|Mark it|Look back', t: "Zainab marks each day she draws. Her calendar shows a pattern. Practice is easier on days when she carries a pencil." },
      { h: "The Sunday review", scene: 'desk', labels: 'What worked?|What got in?|One change', t: "On Sunday, Zainab checks her week. She missed two bus rides without a pencil. For next week, she packs a spare." },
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
      { h: "The break-even trap", scene: 'signal', labels: 'Entry|Down 40%|Reassess', t: "A practice token drops forty percent. Sam wants to hold until he breaks even. His entry price alone tells him nothing about what happens next." },
      { h: "When the feed gets loud", scene: 'chat', labels: 'Buy now!|Who says?|Check later', t: "Everyone in the group seems to be winning. Sam feels left out. He closes the feed and checks the claims independently the next day." },
      { h: "Test your favourite idea", scene: 'venn', labels: 'For|Evidence|Against', t: "Sam likes a project and keeps reading praise. To catch confirmation bias, he looks for the strongest evidence against his own view." },
      { h: "The next hour", scene: 'timer', labels: 'Time spent|One hour|Best use?', t: "Sam has spent hours on a failing project. That time is gone. If he had one fresh hour, would he still choose this project?" },
      { h: "Name the feeling", scene: 'energy', labels: 'Anxious|Breathe|Decide', t: "Sam says, “I’m anxious about losing.” Naming the feeling gives him a moment to breathe and check his plan before acting." },
      { h: "When a game feels like a shift", scene: 'chat', labels: 'Daily payout?|Feels like a shift|Play to practise', t: "Sam sees a game promising a daily payout if he logs in and grinds. When the reward is the only reason to play, the game starts to feel like a shift. Grind District is a playground for practice: no token, no cash-out, and no profit to chase. Try a skill, make a mistake safely, and get better at it." },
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
      { h: "Find the uncomfortable bit", scene: 'chat', labels: 'I’m stuck|What hurts?|A bad draft', t: "Aisha keeps avoiding a report. She’s afraid the first draft will sound silly. She gives herself permission to write one messy sentence." },
      { h: "Make the first action tiny", scene: 'desk', labels: 'Open file|Add title|First line', t: "“Finish the report” feels huge. Aisha opens the file and types a title. Now she has a clear next step, the first sentence." },
      { h: "Try a focus sprint", scene: 'timer', labels: '25 minutes|One task|5 min break', t: "Aisha tries twenty-five minutes on one section, followed by a five-minute break. If that feels too long, she can start with less." },
      { h: "Close the escape routes", scene: 'desk', labels: 'Mute alerts|One tab|Write', t: "Every alert takes Aisha away from her draft. She mutes notifications, closes spare tabs and keeps only the report in front of her." },
      { h: "Restart at lunch", scene: 'timer', labels: 'Morning gone|Reset|25 minutes', t: "The morning slipped away. Aisha lets it go and starts a fresh twenty-five-minute timer after lunch. What could you restart today?" },
    ],
    quiz: [
      { q: 'Why might Aisha keep avoiding her report?', options: ['We are lazy', 'To avoid a bad feeling about the task', 'We have too much time'], right: 1, why: 'It is mood repair; deal with the feeling and the task moves.' },
      { q: 'Your task feels huge. First step?', options: ['Wait for inspiration', 'Name the next tiny physical action', 'Plan everything perfectly'], right: 1, why: 'A clear tiny step beats a foggy big goal.' },
      { q: 'You wasted the morning. Best move?', options: ['Beat yourself up', 'Forgive it and start a 25-minute timer', 'Write the whole day off'], right: 1, why: 'Self-forgiveness makes the restart easier.' },
    ],
    turn: 'What have you been putting off, and what is its next tiny step?',
  },
  {
    id: 'listening', title: 'Listening', icon: '👂', line: 'Listen to understand, not to reply.', minutes: 5,
    cards: [
      { h: "Listen for the problem", scene: 'chat', labels: 'We’re late|Go on…|Audit delay', t: "Femi hears, “The launch is late.” He almost jumps in with advice. He waits and learns that the team is still waiting for an audit." },
      { h: "Check what you heard", scene: 'chat', labels: 'The audit?|Yes, Friday|What helps?', t: "“So the audit delayed the launch?” Femi checks his understanding, gives his friend room to correct him, then asks what would help." },
      { h: "Ask one more question", scene: 'chat', labels: 'What next?|A message|I can help', t: "“What happened next?” His friend says customers are asking for an update. Now Femi can offer to help draft a message." },
      { h: "Leave a little silence", scene: 'podium', labels: 'Listen|Pause|New detail', t: "His friend finishes speaking. Femi waits a moment. She adds one more detail. Customers need the update in two languages." },
      { h: "Make attention visible", scene: 'chat', labels: 'Phone away|Face them|Nod', t: "Femi puts his phone away, turns towards his friend and nods. He follows her lead on eye contact so both feel comfortable." },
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
      { h: "Open the conversation", scene: 'chat', labels: 'What brings you?|Design|Tell me more', t: "At a campus event, Amaka asks, “What brought you here?” The answer gives her a natural way to ask about design." },
      { h: "Keep a few topics ready", scene: 'desk', labels: 'Work|Free time|Dreams', t: "When talk slows, try another topic. Work, hobbies, dreams or family can help. Follow their comfort level and leave personal questions optional." },
      { h: "Pass the conversation back", scene: 'chat', labels: 'I sketch|And you?|Photography', t: "Amaka shares one detail. “I sketch on my commute. What do you make for fun?” Now the other person has room to talk." },
      { h: "Remember a detail", scene: 'chat', labels: 'Your exam?|I passed!|Congrats', t: "At the next meetup, Amaka remembers her new friend’s exam. “How did it go?” A small follow-up shows she was listening." },
      { h: "End with care", scene: 'chat', labels: 'I need to go|Stay in touch?|Yes', t: "“I need to get to class. I enjoyed talking about design. Would you like to stay in touch?” Amaka leaves space for an honest answer." },
    ],
    quiz: [
      { q: 'Which question keeps a talk going?', options: ['"Do you like it here?"', '"What brought you to this event?"', '"Nice weather, right?"'], right: 1, why: 'Open questions invite stories.' },
      { q: 'The talk has gone quiet. Easy next move?', options: ['Walk away', 'Switch to another of the four topics', 'Check your phone'], right: 1, why: 'Try a different topic and let them choose what to share.' },
      { q: 'What makes people remember you?', options: ['Talking about yourself', 'Remembering their detail and following up', 'Being the loudest'], right: 1, why: 'Being remembered starts with remembering.' },
    ],
    turn: 'Write one open question you could ask someone you meet today.',
  },
  {
    id: 'speaking', title: 'Public Speaking', icon: '🎤', line: 'One message, said clearly.', minutes: 6,
    cards: [
      { h: "One message for the room", scene: 'podium', labels: 'One idea|Save early|Remember', t: "David has sixty seconds to speak. If the audience remembers one thing, he wants it to be this. Start a small emergency fund." },
      { h: "Give the idea a shape", scene: 'steps', labels: 'Point|Reason|Example', t: "David makes his point, explains why and gives an example. “My phone broke. My savings covered the repair.” Then he repeats his point." },
      { h: "Use a pause", scene: 'podium', labels: 'Speak|Pause|Continue', t: "David loses his place. He pauses, breathes and returns to his main point. A little silence gives the audience time to think too." },
      { h: "Let your voice change", scene: 'podium', labels: 'Slow down|Lift your tone|Soften', t: "David slows down for the key idea and brightens his voice for the story. Try saying the same sentence two different ways." },
      { h: "Rehearse on your feet", scene: 'podium', labels: 'Stand|Record|Review', t: "David practises out loud three times, standing up. He records one run on his phone and listens for words he rushed." },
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
      { h: "Where do you recharge?", scene: 'energy', labels: 'Quiet time|Recharge|Company', t: "After a busy event, Nneka wants quiet. Musa wants company. Introversion and extroversion describe tendencies in how we recharge. Shyness is a different question." },
      { h: "A scale with room to move", scene: 'energy', labels: 'Solo|A mix|Together', t: "You might enjoy a lively workshop and still need a quiet evening. Some people call that mix being an ambivert. Your needs can change." },
      { h: "Share quiet work", scene: 'desk', labels: 'Research|Chart|Publish', t: "Nneka enjoys quiet research. She turns her findings into a chart and shares a short write-up. People can discover her work without a live talk." },
      { h: "Check the crowd’s claims", scene: 'chat', labels: 'Great pitch!|Evidence?|Check first', t: "Musa loves the excitement of a live discussion. Before trusting a token pitch, he checks the contract, liquidity and team away from the crowd." },
      { h: "Plan around your energy", scene: 'calendar', labels: 'Research|Meetup|Rest', t: "Nneka schedules research when she feels fresh, a meetup later and time to rest. Which task fits your energy right now?" },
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
      { h: "When nobody is looking", scene: 'chat', labels: 'Extra change|Tell them|Return it', t: "The cashier gives Kemi too much change. Nobody else notices. She points it out and returns the extra money." },
      { h: "Tell them before you’re late", scene: 'chat', labels: 'Running late|New time?|Agreed', t: "Kemi will miss a meeting. She tells her teammate early, apologises and asks whether a later time works. Then she keeps the new appointment." },
      { h: "Make sponsorship clear", scene: 'desk', labels: 'Paid post|Disclose|Real results', t: "A project pays Kemi to post. She labels the promotion clearly at the start and uses only results she can support. No invented reviews." },
      { h: "Respect every role", scene: 'chat', labels: 'Good morning|Thank you|See you', t: "Kemi greets the cleaner, the intern and the manager with the same care. She learns their names and thanks each person for their help." },
      { h: "Share credit in public", scene: 'podium', labels: 'Name the team|Own mistakes|Fix them', t: "Her teammate’s idea wins the pitch. Kemi credits him in front of the room. When she spots her own error, she names it and corrects it." },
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

/** Reflection after the inline decisions. Only a finished lesson can award reputation. */
export function lifeLesson(x: Extra, h: H, onBack: () => void, missed: number, next?: () => void): HTMLElement {
  const root = el('div', 'soc xl')
  root.append(h.button('Practise this skill', 'ghost', () => openTopicPractice(x.id)))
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
  if (next) row.append(h.button('Finish & watch next ↑', 'primary', () => { doneMsg(); next() }))
  if (x.more) root.append(h.para(x.more, 'muted'))
  if (x.id === 'ethics' && h.etiquette) root.append(h.button('Open the Etiquette House classes', 'ghost', () => h.etiquette!()))
  return root
}

/** The Extra lessons list (a grid of tiles), for the Campus panel. */
export function lifeList(h: H, open: (x: Extra) => void): HTMLElement {
  const box = el('div', 'soc')
  const d = lifeDone()
  const sec = el('div', 'et-sec'); sec.append(el('h4', 'soc-h', 'Life skills'), el('span', 'et-sec-tag free', `${d.length}/${LIFE.length}`))
  box.append(sec, h.para('Swipe through short videos, listen to Zahra and try a decision. Finish a lesson to earn reputation.', 'et-lead'))
  const grid = el('div', 'et-grid')
  for (const x of LIFE) {
    const passed = d.includes(x.id)
    const tile = el('button', `et-tile${passed ? ' passed' : ''}`); tile.type = 'button'
    tile.append(hasLifeArt(x.id) ? lifeArt(x.id) : el('span', 'xl-ico', x.icon), el('span', 'et-t', x.title), el('span', 'et-s', x.line))
    const meta = el('span', 'et-meta'); if (passed) meta.append(el('span', 'et-chip done', '✓ Passed')); meta.append(el('span', 'et-min', `▶ ${x.cards.length} clips`))
    tile.append(meta)
    tile.addEventListener('click', () => open(x))
    grid.append(tile)
  }
  box.append(grid)
  return box
}
