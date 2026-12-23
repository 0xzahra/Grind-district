// A short, human chat with a city resident, shown inside their profile. The resident greets you based on your
// own progress, reacts to what you pick, remembers what you talked about earlier in this visit, and points you
// to a Campus lesson or Playground lab that fits. Nothing is saved to the save file and nothing is sent anywhere.
import { getSave } from './state.ts'
import { SKILL_META, type SkillId } from './logic.ts'
import { nextMission } from './worlds.ts'
import { bioFor, mentoringFor, type ResidentInfo } from './residentProfile.ts'
import type { GuideGo } from './cityKnowledge.ts'

type Progress = { passed: number; next: SkillId | null; nextTitle: string | null; streak: number; rep: number }
function progress(): Progress {
  let passed = 0, streak = 0, rep = 0
  try { const s = getSave(); passed = Object.values(s.skills).filter((x) => x?.passed).length; streak = Number(s.streak) || 0; rep = Number(s.reputation) || 0 } catch { /* no save yet */ }
  let next: SkillId | null = null
  try { next = nextMission() ?? null } catch { next = null }
  return { passed, next, nextTitle: next ? SKILL_META[next]?.title ?? null : null, streak, rep }
}

const pg = (space: string, label: string, tab?: 'spot' | 'perps' | 'defi'): GuideGo => ({ kind: 'playground', space, label, ...(tab ? { tab } : {}) })

/** The lab each kind of resident would send you to practise in. */
const LAB_FOR: Record<string, GuideGo> = {
  'Builder': pg('vibe', 'Open Vibe Coding'), 'Researcher': pg('brand', 'Open Personal Brand'), 'Designer': pg('nft', 'Open NFT Marketplace'),
  'Founder': pg('launchpad', 'Open Token Studio'), 'Analyst': pg('chart', 'Open Chart Lab'), 'Community manager': pg('brand', 'Open Personal Brand'),
  'Product designer': pg('wallets', 'Open Wallets'), 'Content creator': pg('brand', 'Open Personal Brand'), 'Careful trader': pg('trading', 'Open Perps', 'perps'),
  'Community lead': pg('dao', 'Open DAO'), 'Security nerd': pg('wallets', 'Open Wallets'), 'Calm saver': pg('trading', 'Open DeFi', 'defi'),
  'Smart-contract dev': pg('contracts', 'Open Smart Contracts'), 'Market maker': pg('trading', 'Open Spot', 'spot'), 'Game designer': pg('nft', 'Open NFT Marketplace'),
  'Student': pg('chart', 'Open Chart Lab'),
}
const labName = (g: GuideGo) => g.kind === 'playground' ? g.label.replace(/^Open /, '') : 'the Playground'

const GREET_NEW = [
  (n: string) => `Hey, welcome to the District! I’m ${n}. First day here? No stress, everyone starts somewhere.`,
  (n: string) => `Oh hi! I don’t think we’ve met. I’m ${n}. Are you finding your way around okay?`,
]
const GREET_SOME = [
  (n: string, p: Progress) => `Hey, good to see you again! ${p.passed} ${p.passed === 1 ? 'lesson' : 'lessons'} passed already, nice work. I’m ${n}, by the way.`,
  (n: string, p: Progress) => `Hi there! I saw your name on the Campus board with ${p.passed} ${p.passed === 1 ? 'lesson' : 'lessons'} done. Keep going! I’m ${n}.`,
]
const GREET_MANY = [
  (n: string, p: Progress) => `Hey! Look who’s back. ${p.passed} lessons passed, that’s serious progress. I’m ${n}.`,
  (n: string, p: Progress) => `Hi! You’re becoming a regular around here, ${p.passed} lessons in. I’m ${n}. What are you working on?`,
]
const GREET_BACK: Array<(n: string) => string> = [
  () => `Hey, you came back! Good to see you. What can I help with?`,
  (n: string) => `${n} again, hi! Did you get a chance to try what we talked about?`,
]

const pick = <T,>(list: T[], seed: number) => list[Math.abs(seed) % list.length]!
const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h }

/** Residents the player has chatted with during this visit, so a second chat feels like meeting again. */
const met = new Set<string>()

export type ChatTurn = { text: string; replies: Reply[] }
export type Reply = { label: string; answer: (p: Progress) => string; go?: GuideGo; end?: boolean; lesson?: boolean }

export function residentChat(r: ResidentInfo, hooks: { close: () => void; go: (g: GuideGo) => void; speak?: (text: string) => void }) {
  const bio = bioFor(r.trait)
  const lab = LAB_FOR[r.trait] ?? pg('home', 'Open the Playground')
  const seed = hash(r.name)
  const mentor = mentoringFor(r.trait)
  const lessonTitle = mentor?.next ? SKILL_META[mentor.next]?.title ?? null : null

  const box = document.createElement('section'); box.className = 'rp-chat'
  box.setAttribute('aria-label', `Chat with ${r.name}`)
  const log = document.createElement('div'); log.className = 'rp-chat-log'; log.setAttribute('aria-live', 'polite')
  const replies = document.createElement('div'); replies.className = 'rp-chat-replies'
  box.append(log, replies)

  const say = (who: 'them' | 'you', text: string) => {
    const b = document.createElement('p'); b.className = `rp-chat-msg ${who}`; b.textContent = text
    if (who === 'them') { const n = document.createElement('small'); n.textContent = r.name; b.prepend(n) }
    log.append(b)
    while (log.children.length > 6) log.firstElementChild?.remove()
    log.scrollTop = log.scrollHeight
  }

  const topics: Reply[] = [
    { label: 'What are you up to?', answer: () => `${doingLine(r.doing)} ${bio.about} Honestly, I like it here, there’s always someone new to talk to.` },
    { label: 'Any tip for me?', answer: (p) => {
      const tip = mentor?.tip ?? 'Take one small step at a time and write down what you learn.'
      if (!p.passed) return `${tip} And don’t worry about being new. Start with one short lesson and see how it feels.`
      if (lessonTitle) return `${tip} Since you’ve passed ${p.passed} ${p.passed === 1 ? 'lesson' : 'lessons'}, I’d look at ${lessonTitle} next.`
      return `${tip} You’ve already covered a lot, so practising in ${labName(lab)} would be a good next step.`
    } },
    { label: 'Where should I practise?', answer: () => `If you want hands-on practice, try ${labName(lab)} in the Playground. It’s all play money, so you can try things and see what happens without any risk.`, go: lab },
    { label: 'How do I get a certificate?', answer: (p) => p.passed ? `Pass the checks for a whole section while signed in, and the verified certificate shows up in your profile. You’re ${p.passed} ${p.passed === 1 ? 'lesson' : 'lessons'} in, so you’re on your way.` : 'Pass a lesson and it goes on your CV. For a verified certificate, sign in and pass the checks for the whole section. You’ll find it in your profile afterwards.', go: { kind: 'profile', label: 'Open my profile' } },
    { label: 'Know any events?', answer: () => 'Yes! The Conference centre runs simulated practice Spaces and there’s a mock interview room too. The interviewer really listens and follows up on what you say. Worth a try before a real interview.', go: { kind: 'conference', label: 'Open the Conference centre' } },
    { label: 'Thanks, see you!', answer: () => pick(['Anytime! See you around the District.', 'Take care! Come say hi whenever you’re passing.', 'Good luck with your lessons. I’ll be around!'], seed + log.children.length), end: true },
  ]

  const showReplies = (list: Reply[]) => {
    replies.replaceChildren()
    for (const rep of list) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rp-chat-reply'; b.textContent = rep.label
      b.onclick = () => {
        say('you', rep.label)
        replies.replaceChildren()
        const typing = document.createElement('p'); typing.className = 'rp-chat-msg them typing'; typing.textContent = `${r.name} is listening…`
        log.append(typing)
        window.setTimeout(() => {
          typing.remove()
          if (!box.isConnected) return
          const text = rep.answer(progress())
          say('them', text)
          hooks.speak?.(text)
          if (rep.end) { showReplies([{ label: 'Chat again', answer: () => `Sure! What’s on your mind?` }]); return }
          showReplies(topics.filter((x) => x !== rep))
          if (rep.go) {
            const g = rep.go
            const go = document.createElement('button'); go.type = 'button'; go.className = 'rp-chat-go'; go.textContent = g.label
            go.onclick = () => { hooks.close(); hooks.go(g) }
            replies.prepend(go)
          }
          if (rep.label === 'Any tip for me?' && mentor?.next) {
            const id = mentor.next
            const go = document.createElement('button'); go.type = 'button'; go.className = 'rp-chat-go'; go.textContent = `Start ${SKILL_META[id]?.title ?? 'this lesson'}`
            go.onclick = () => { hooks.close(); window.dispatchEvent(new CustomEvent('gd:course', { detail: id })) }
            replies.prepend(go)
          }
        }, 650)
      }
      replies.append(b)
    }
  }

  const p = progress()
  const greeting = met.has(r.name) ? pick(GREET_BACK, seed)(r.name)
    : p.passed === 0 ? pick(GREET_NEW, seed)(r.name)
    : p.passed < 6 ? pick(GREET_SOME, seed)(r.name, p)
    : pick(GREET_MANY, seed)(r.name, p)
  const streakNote = p.streak >= 3 ? ` A ${p.streak}-day streak too, love that.` : ''
  met.add(r.name)
  say('them', greeting + streakNote)
  showReplies(topics)
  return box
}

const doingLine = (s: string) => {
  const d = (s ?? '').trim().replace(/[.!]+$/, '')
  if (!d) return 'Just taking a little break between things.'
  const parts = d.split(' · ').map((x) => x.trim()).filter(Boolean)
  const act = parts[parts.length - 1] ?? d
  const feel = parts.length > 1 ? ` I’m feeling ${parts[0]!.toLowerCase()} today.` : ''
  if (/^(i|i’m|i'm)\b/i.test(act)) return act[0]!.toUpperCase() + act.slice(1) + '.' + feel
  return 'Right now I’m ' + act[0]!.toLowerCase() + act.slice(1) + '.' + feel
}

/** Shared jump used by resident chats and Zahra Mentor. */
export function followGo(g: GuideGo): void {
  if (g.kind === 'playground') {
    void import('./practiceLab.ts').then((m) => m.runLab('risk', true, { space: g.space, ...(g.tab ? { tab: g.tab } : {}) }))
  } else if (g.kind === 'lesson') {
    window.dispatchEvent(new CustomEvent('gd:course', { detail: g.id }))
  } else {
    const panel = g.kind === 'campus' ? 'learn' : g.kind === 'profile' ? 'profile' : 'conference'
    window.dispatchEvent(new CustomEvent('gd:follow', { detail: `panel:${panel}` }))
  }
}
