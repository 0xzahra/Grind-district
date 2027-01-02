// A city resident's public profile, opened by tapping them on the street: the same kind of page a real player
// has (a full-body shot, who they are, what they do, what they are studying, how well you know them), built from
// their persona (npcs.ts). Residents are city characters, not players, and the page says so. Nothing here shows
// anyone's balance. Say hello and Gift are the same friendship actions as the small card had (town.ts).
import { SKILL_META, type SkillId } from './logic.ts'
import { TRACKS } from './careerData.ts'
import { getSave } from './state.ts'
import { SHOW_NPC_LEVELS } from './npcs.ts'
import { speakNpc, stopNpcSpeech, stopPassingSpeech, voiceFor } from './speech.ts'
import { t as translated } from './i18n.ts'
import { nextMission, campusLockReason, WORLD_ORDER } from './worlds.ts'
import { residentChat, followGo } from './residentChat.ts'

export type ResidentInfo = { seed?: number; gender?: 'f' | 'm'; name: string; trait: string; routine: string; doing: string; lines?: string[] }

type Bio = { about: string; tags: string[]; courses: SkillId[] }
/** What each kind of resident is about. Keys match the persona traits in npcs.ts; anything else gets the default. */
const BIOS: Record<string, Bio> = {
  'Builder': { about: 'Ships small things fast and fixes them in public. Always has a side project open on a café table.', tags: ['Building', 'Hackathons', 'Open source'], courses: ['building', 'agents', 'apps'] },
  'Researcher': { about: 'Reads the whitepaper before the thread. Keeps notes on every protocol she looks at.', tags: ['Research', 'Docs', 'Layer 2s'], courses: ['layers', 'trilemma', 'explorer'] },
  'Designer': { about: 'Cares how things feel to use. Thinks most wallets still have too many buttons.', tags: ['Design', 'Fashion', 'Brand'], courses: ['nfts', 'content', 'wallets'] },
  'Founder': { about: 'Building a payments app for small shops. Talks to customers every week, tokens later.', tags: ['Startups', 'Fundraising', 'Payments'], courses: ['building', 'stables', 'daos'] },
  'Analyst': { about: 'Charts first, opinions later. Keeps a trade journal and shares the losing trades too.', tags: ['Markets', 'Charts', 'Journaling'], courses: ['spot', 'risk', 'liquidity'] },
  'Community manager': { about: 'Runs the plaza meetups and knows every new face by the second visit.', tags: ['Community', 'Events', 'Moderation'], courses: ['community', 'content', 'scams'] },
  'Product designer': { about: 'Tests every flow with someone who has never used crypto. Sketching a calmer wallet.', tags: ['Product', 'UX', 'Research'], courses: ['wallets', 'defi', 'apps'] },
  'Content creator': { about: 'Explains Web3 in plain words on video. Discloses every holding, cites every source.', tags: ['Video', 'Threads', 'Education'], courses: ['content', 'community', 'memes'] },
  'Careful trader': { about: 'Sizes every position before he thinks about the story. Stop-loss is self-respect.', tags: ['Trading', 'Risk', 'Discipline'], courses: ['risk', 'spot', 'stables'] },
  'Community lead': { about: 'Hosts the podium talks and believes good communities compound like interest.', tags: ['Community', 'Speaking', 'Governance'], courses: ['community', 'daos', 'content'] },
  'Security nerd': { about: 'Hardware wallet, always. Checks every address twice and revokes old approvals monthly.', tags: ['Security', 'Wallets', 'Audits'], courses: ['wallets', 'custody', 'scams'] },
  'Calm saver': { about: 'Slow money is still money. Runs every morning and reviews his budget every Sunday.', tags: ['Saving', 'Stablecoins', 'Fitness'], courses: ['stables', 'staking', 'money'] },
  'Smart-contract dev': { about: 'Writes tests before deploys and reads contracts, not tweets. Audits at the library.', tags: ['Solidity', 'Audits', 'Testing'], courses: ['building', 'explorer', 'defi'] },
  'Market maker': { about: 'Watches spreads all morning. Says liquidity is a promise and never trades tired.', tags: ['Liquidity', 'Markets', 'Spreads'], courses: ['liquidity', 'spot', 'risk'] },
  'Game designer': { about: 'Fun first, tokens later. Playtests the arcade every week and builds tools for guilds.', tags: ['Games', 'Guilds', 'NFTs'], courses: ['nfts', 'building', 'community'] },
  'Student': { about: 'Working through the Campus topics one course at a time. Group study at seven.', tags: ['Learning', 'Campus', 'Study group'], courses: ['wallets', 'internet', 'money'] },
}
const DEFAULT_BIO: Bio = { about: 'Lives and works in Grind District.', tags: ['Grind District'], courses: ['internet', 'wallets'] }
export const bioFor = (trait: string): Bio => BIOS[trait] ?? DEFAULT_BIO

/** Residents whose work is a career path mentor it: a short tip from that path, and the lesson to take next. */
const MENTOR_TRACK: Record<string, string> = {
  'Builder': 'building', 'Researcher': 'infofi', 'Designer': 'nfts', 'Founder': 'business', 'Analyst': 'trading',
  'Community manager': 'jobs', 'Product designer': 'building', 'Content creator': 'content', 'Careful trader': 'trading',
  'Community lead': 'daos', 'Security nerd': 'scams', 'Calm saver': 'defi', 'Smart-contract dev': 'building',
  'Market maker': 'trading', 'Game designer': 'gaming',
}
export type Mentoring = { track: string; tip: string; next: SkillId | null; nextNote: string }
/** What this resident mentors and what they would have you study next (from your own progress). */
export function mentoringFor(trait: string, passed: (id: SkillId) => boolean = (id) => !!getSave().skills[id]?.passed): Mentoring | null {
  const t = TRACKS.find((x) => x.id === MENTOR_TRACK[trait])
  if (!t) return null
  const tip = (t.lesson.match(/^[^.!?]+[.!?]/)?.[0] ?? t.lesson).trim()
  // Their own courses first (open ones only), then the next mission on your Campus path.
  const pool = [...new Set([...bioFor(trait).courses, ...t.courses])].sort((a,b) => WORLD_ORDER.indexOf(a)-WORLD_ORDER.indexOf(b))
  const next = nextMission()
  const open = pool.find((id) => !passed(id) && !campusLockReason(id) && (next === null || next === undefined || WORLD_ORDER.indexOf(id) <= WORLD_ORDER.indexOf(next)))
  if (open) return { track: t.title, tip, next: open, nextNote: 'Their pick for you' }
  const mission = nextMission() ?? null
  return { track: t.title, tip, next: mission, nextNote: mission ? 'Next on your Campus path' : 'You have passed every course they would set' }
}
/** Short label for the nearby card: "Mentor · Trading". */
export const mentorLabel = (trait: string): string | null => { const t = TRACKS.find((x) => x.id === MENTOR_TRACK[trait]); return t ? `Mentor · ${t.title}` : null }

const hash = (s: string): number => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h }
/** A stable handle and standing for a resident, so the same person always shows the same page. */
export const handleFor = (name: string): string => `${name.toLowerCase().replace(/[^a-z]/g, '')}.grind`
export const standingFor = (name: string): { rep: number; since: string } => {
  const h = hash(name)
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October']
  return { rep: 40 + (h % 56), since: `${months[(h >>> 8) % months.length]} 2026` }
}

type Friendship = { level: string; hello: () => { ok: boolean; message: string }; gift: () => { ok: boolean; message: string } }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const key = (label: string, cls: string, on: (e?: Event) => void) => { const b = el('button', label, `gm-key ${cls}`); b.type = 'button'; b.onclick = on; return b }

/** Open the profile. `shot` is a full-body portrait (data URL) or null; `friend` comes from town.ts. */
export function openResidentProfile(r: ResidentInfo, o: { shot: string | null; friend: () => Promise<Friendship>; toast: (m: string) => void }): void {
  stopPassingSpeech()
  document.getElementById('gd-modal')?.remove()
  const bio = bioFor(r.trait), st = standingFor(r.name)
  const shade = el('div', '', 'gm-shade'); shade.id = 'gd-modal'
  shade.setAttribute('role', 'dialog'); shade.setAttribute('aria-modal', 'true'); shade.setAttribute('aria-label', `${r.name}'s profile`)
  const card = el('div', '', 'gm-card rp-card')
  let stopTip = () => {}
  const close = () => { stopTip(); shade.remove() }
  shade.addEventListener('click', (e) => { if (e.target === shade) close() })
  const head = el('div', '', 'gm-head'), t = el('div')
  const kick = el('p', '', 'gm-kick rp-kick'); kick.append(el('span', 'NPC', 'npc-pill'), el('span', r.trait))
  t.append(kick, el('h3', r.name, 'gm-title'), el('p', 'Lives in Grind District', 'gm-sub'))
  const dismiss = key(__STUDIO_TITLE__ ? '×' : 'Close', 'gm-ghost', close); dismiss.setAttribute('aria-label','Close resident profile'); head.append(t,dismiss)
  card.append(head)
  // Said up front, not in small print: this is one of the city's characters, not a person playing.
  const badge = el('div', '', 'rp-resident')
  badge.append(el('b', '🏙️ City character, not a real player'), el('span', 'Residents live in the city to chat, mentor and show you around. Real players have a gold ring at their feet and a @username.'))
  if (__STUDIO_TITLE__) {
    const note = el('details', '', 'rp-identity')
    note.append(el('summary', 'About city characters'), badge)
    card.append(note)
  } else card.append(badge)
  const top = el('div', '', 'rp-top')
  if (o.shot) { const img = el('img', '', 'rp-shot'); img.src = o.shot; img.alt = `${r.name}, full body`; top.append(img) }
  const facts = el('div', '', 'rp-facts')
  const fact = (k: string, v: string) => { const d = el('div', '', 'rp-fact'); d.append(el('span', k), el('b', v)); facts.append(d) }
  if (__STUDIO_TITLE__) { fact('Right now', r.doing) }
  else { fact('Right now', r.doing); fact('Daily routine', r.routine); fact('In the city since', st.since) }
  const you = el('div', '', 'rp-fact'); you.append(el('span', 'You and them'), el('b', '…')); facts.append(you)
  if (!SHOW_NPC_LEVELS) you.hidden = true // NPC levels stay hidden
  top.append(facts)
  const keys = el('div', '', 'gm-keys rp-social-keys')
  if (__STUDIO_TITLE__) facts.append(keys)
  card.append(top)
  // Career mentor: one tip from their path and the lesson they would set you next, one tap away.
  const m = mentoringFor(r.trait)
  if (m) {
    const box = el('div', '', 'rp-mentor')
    const heading = el('div', '', 'rp-mentor-next')
    heading.append(el('p', `Career mentor · ${m.track}`, 'gm-kick'))
    if (r.seed != null && r.gender && voiceFor(translated(m.tip)) === 'device') {
      const npc = `resident-tip-${r.seed}`
      let active = false
      const reset = () => { active = false; listen.textContent = translated('Listen'); observer.disconnect() }
      // Opening another profile or lesson can replace the entire modal directly.
      const observer = new MutationObserver(() => { if (!shade.isConnected) stopTip() })
      stopTip = () => { if (active) stopNpcSpeech(npc) }
      const listen = key(translated('Listen'), 'gm-ghost rp-listen', () => {
        if (active) return stopTip()
        if (!speakNpc(m.tip, { npc, gender: r.gender!, seed: r.seed!, done: reset })) return
        active = true; listen.textContent = translated('Stop')
        observer.observe(document.body, { childList: true })
      })
      heading.append(listen)
    }
    box.append(heading, el('p', m.tip, 'rp-mentor-tip'))
    if (m.next) {
      const row = el('div', '', 'rp-mentor-next')
      row.append(el('span', `${m.nextNote}: ${SKILL_META[m.next]?.title ?? m.next}`))
      const go = key('Start this lesson', 'gm-go', () => { close(); window.dispatchEvent(new CustomEvent('gd:course', { detail: m.next })) })
      row.append(go); box.append(row)
    } else box.append(el('p', m.nextNote, 'gm-sub'))
    card.append(box)
  }
  // A real little conversation: they greet you, listen, and reply to what you pick.
  card.append(residentChat(r, {
    close,
    go: followGo,
    speak: r.seed != null && r.gender ? (text) => { speakNpc(text, { npc: `resident-chat-${r.seed}`, gender: r.gender!, seed: r.seed! }) } : undefined,
  }))
  const more = __STUDIO_TITLE__ ? el('details', '', 'rp-more') : card
  if (__STUDIO_TITLE__) { more.append(el('summary', 'More about this resident'), el('p', r.routine, 'gm-sub'), el('p', `In the city since ${st.since}`, 'gm-sub')); card.append(more) }
  more.append(el('h4', 'About', 'rp-h'), el('p', bio.about, 'rp-about'))
  const tags = el('div', '', 'rp-tags'); for (const tg of bio.tags) tags.append(el('span', tg, 'rp-tag'))
  more.append(tags)
  more.append(el('h4', 'Studying on Campus', 'rp-h'))
  const studying = el('ul', '', 'rp-list'); for (const c of bio.courses) studying.append(el('li', SKILL_META[c]?.title ?? c)); more.append(studying)
  if (r.lines?.length) {
    more.append(el('h4', 'Often says', 'rp-h'))
    const q = el('div', '', 'rp-quotes'); for (const l of r.lines.slice(0, 3)) q.append(el('p', `“${l}”`)); more.append(q)
  }
  if (!__STUDIO_TITLE__) card.append(keys)
  shade.append(card); document.body.append(shade)
  void o.friend().then((f) => {
    if (!card.isConnected) return
    const paint = (lv: string) => { (you.querySelector('b') as HTMLElement).textContent = lv }
    paint(f.level)
    // One action at a time: both keys rest while one runs, show that it is working, then say what happened.
    // (A gift is charged once a day by town.ts; this also stops a quick second tap from looking like a second try.)
    let busy = false
    const btns: HTMLButtonElement[] = []
    const run = (fn: () => { ok: boolean; message: string }, label: string, working: string, doneLabel: string) => (e?: Event) => {
      const b = e?.currentTarget as HTMLButtonElement | undefined
      if (busy) return
      busy = true
      for (const x of btns) { x.disabled = true; x.setAttribute('aria-busy', 'true') }
      if (b) b.textContent = working
      const out = fn()
      o.toast(out.message)
      void o.friend().then((g) => paint(g.level))
      window.setTimeout(() => {
        busy = false
        for (const x of btns) { x.disabled = false; x.removeAttribute('aria-busy') }
        if (b) { b.textContent = out.ok ? doneLabel : label; if (out.ok) b.disabled = true }
      }, 1800)
    }
    const hi = key('Say hello', 'gm-ghost', run(f.hello, 'Say hello', 'Saying hello…', 'Said hello ✓'))
    const gift = key('Gift · $10', 'gm-go', run(f.gift, 'Gift · $10', 'Giving…', 'Gift given ✓'))
    btns.push(hi, gift)
    if (__STUDIO_TITLE__) keys.append(gift, hi)
    else keys.append(hi, gift)
  })
}
