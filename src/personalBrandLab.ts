import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
// Grind District Playground: Personal Brand and InfoFi practice lab.
// Tab 1 Profile Preview Builder (X and LinkedIn), Tab 2 Post Formats and InfoFi Signal Lab.
// Practice only. Nothing here is posted, stored online, or read from any real account.

import './personalBrandLab.css'

export type PbTab = 'profile' | 'posts'
export type PbPlatform = 'x' | 'linkedin'
export type Profile = { name: string; handle: string; bio: string; headline: string; proof: string; pinned: string }
export type FormatId = 'buildlog' | 'thread' | 'casestudy' | 'reply'
export type Version = 'before' | 'after'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}
const btn = (text: string, cls = '') => {
  const b = el('button', text, cls)
  b.type = 'button'
  return b
}

// ---------------------------------------------------------------- profile presets and checks
export const PRESETS: { id: string; name: string; profile: Profile }[] = [
  {
    id: 'builder', name: 'Web3 Builder',
    profile: {
      name: 'Your Name', handle: 'yourname',
      bio: 'I build small learning apps for people new to Web3. Latest: a chart replay game where you step through candles one bar at a time.',
      headline: 'Builder of beginner friendly Web3 learning apps, chart replay and wallet practice',
      proof: 'grinddistrict.app',
      pinned: 'I shipped a chart replay that lets you step one candle at a time. Here is a short walkthrough of how it works.',
    },
  },
  {
    id: 'community', name: 'Community and Content Lead',
    profile: {
      name: 'Your Name', handle: 'yourname',
      bio: 'Community and content lead for Web3 teams. I write onboarding guides and host weekly study calls for new members.',
      headline: 'Community and content lead, onboarding guides and study calls for new Web3 members',
      proof: 'grinddistrict.app',
      pinned: 'New members kept asking the same three wallet questions, so I wrote a one page guide and pinned it in our group.',
    },
  },
  {
    id: 'research', name: 'Research Analyst',
    profile: {
      name: 'Your Name', handle: 'yourname',
      bio: 'Research analyst. I read protocol docs and write short notes on fees, token supply and risks, with sources linked.',
      headline: 'Research analyst, short sourced notes on protocol fees, token supply and risks',
      proof: 'grinddistrict.app',
      pinned: 'I compared how three swap apps show fees on the receipt. Here is what each one hides until the last step.',
    },
  },
  {
    id: 'hype', name: 'Vague hype example',
    profile: {
      name: 'Your Name', handle: 'yourname',
      bio: 'gm 🚀 passionate crypto enthusiast | visionary | LFG 🔥',
      headline: 'Passionate visionary crypto enthusiast',
      proof: '',
      pinned: 'Big things coming soon. Stay tuned.',
    },
  },
]

const BUZZ = ['passionate', 'visionary', 'guru', 'ninja', 'rockstar', 'thought leader', 'enthusiast', 'degen', 'alpha', 'disrupt', 'synergy', 'revolutionary', 'game changer', 'innovator', 'lfg', 'wagmi', 'moon', '100x', 'next big']
const ROLES = ['builder', 'build', 'developer', 'engineer', 'designer', 'analyst', 'research', 'community', 'content', 'lead', 'founder', 'writer', 'educator', 'teacher', 'moderator', 'manager', 'marketer', 'creator', 'trader']
const NICHES = ['web3', 'wallet', 'chart', 'candle', 'onboarding', 'defi', 'nft', 'token', 'smart contract', 'solidity', 'solana', 'ethereum', 'base', 'protocol', 'fees', 'study', 'guide', 'learning', 'beginner', 'community', 'research', 'security', 'supply', 'swap', 'stablecoin', 'dao', 'airdrop']
const HYPE_EMOJI = /[\u{1F680}\u{1F525}\u{1F4B0}\u{1F911}\u{1F4B8}\u{1F4C8}]/u
const LINK = /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i

export type Check = { id: string; label: string; ok: boolean; note: string; lesson: [string, string] }
export type ProfileScore = { score: number; label: string; checks: Check[]; buzz: string[] }

const hasAny = (text: string, words: string[]) => words.filter(w => text.includes(w))

/** Plain-English signal check for a profile. Scores clarity and concrete proof, never popularity. */
export function scoreProfile(p: Profile, platform: PbPlatform): ProfileScore {
  const about = (platform === 'x' ? p.bio : p.headline).toLowerCase()
  const all = (about + ' ' + p.pinned).toLowerCase()
  const buzz = [...new Set([...hasAny(about, BUZZ), ...(HYPE_EMOJI.test(about) ? ['hype emoji'] : [])])]
  const roles = hasAny(about, ROLES)
  const niches = [...new Set(hasAny(all, NICHES))]
  const proof = p.proof.trim()
  const proofOk = LINK.test(proof)
  const pinned = p.pinned.trim()
  const pinnedOk = pinned.length >= 30 && hasAny(pinned.toLowerCase(), [...ROLES, ...NICHES, 'shipped', 'built', 'wrote', 'made']).length > 0 && !hasAny(pinned.toLowerCase(), BUZZ).length
  const voiceOk = buzz.length === 0 && !/!{2,}/.test(about)
  const checks: Check[] = [
    { id: 'role', label: 'Clear role', ok: roles.length > 0, note: roles.length ? 'It says what you do: ' + (() => { const r = [...roles].sort((a, b) => b.length - a.length)[0]; return r === 'build' ? 'builder' : r === 'research' ? 'researcher' : r })() + '.' : 'Name your role, like builder, analyst or community lead.', lesson: ['marketing', 'Marketing & Selling'] },
    { id: 'niche', label: 'Specific niche', ok: niches.length >= 2, note: niches.length >= 2 ? 'It points to real topics: ' + niches.slice(0, 3).join(', ') + '.' : 'Add the specific thing you work on, like wallet safety or chart practice.', lesson: ['content', 'Content & threads that grow'] },
    { id: 'proof', label: 'Shipped proof link', ok: proofOk, note: proofOk ? 'People can open your work at ' + proof + '.' : proof ? 'That does not look like a link yet. Use something like grinddistrict.app.' : 'Add a link to something you shipped or wrote.', lesson: ['builderPaths', 'Builder paths'] },
    { id: 'pinned', label: 'Pinned post with proof', ok: pinnedOk, note: pinnedOk ? 'Your pinned post shows a real piece of work.' : 'Pin a post that shows something you made, wrote or learned.', lesson: ['content', 'Content & threads that grow'] },
    { id: 'voice', label: 'Natural voice without hype', ok: voiceOk, note: voiceOk ? 'It sounds like a person, with no hype words.' : 'Swap hype words (' + buzz.join(', ') + ') for what you actually do.', lesson: ['community', 'Community management in Web3'] },
  ]
  const score = checks.filter(c => c.ok).length * 20
  const label = score >= 80 ? 'Strong signal' : score >= 60 ? 'Getting there' : score >= 40 ? 'Needs proof' : 'Hard to understand'
  return { score, label, checks, buzz }
}

// ---------------------------------------------------------------- post formats
export type PostFormat = { id: FormatId; name: string; about: string; before: string; after: string; tips: string[] }
export const FORMATS: PostFormat[] = [
  {
    id: 'buildlog', name: 'Founder Build Log', about: 'Share what you built this week and what you learned.',
    before: 'Big things coming soon 🚀🚀 Stay tuned, you are not ready for this. LFG!',
    after: 'This week I added a chart replay to my learning game. You can now step through candles one bar at a time and pause on any candle to see its name. The tricky part was keeping the replay smooth on phones.',
    tips: ['Say what you built', 'Mention one real detail or problem', 'No teaser hooks with nothing behind them'],
  },
  {
    id: 'thread', name: 'Research Thread Opener', about: 'Open a thread with a clear question and a real finding.',
    before: '🧵 THREAD: Most people are sleeping on this. You NEED to know this before it is too late.',
    after: 'A swap receipt can hide more than one fee. I checked three swap apps and wrote down where each fee shows up, so beginners can see the full cost before they confirm.',
    tips: ['Open with the actual finding', 'Say how you checked it', 'Skip fear and urgency'],
  },
  {
    id: 'casestudy', name: 'Shipped Case Study', about: 'Show a finished piece of work and the result.',
    before: 'We just shipped something HUGE. Total game changer. Link in bio 🔥',
    after: 'I shipped a practice wallet that shows every spending approval before you sign. In testing, new players found the revoke button without help. Here is the short demo.',
    tips: ['Name the thing you shipped', 'Share one result you can back up', 'Put the link where people can see it'],
  },
  {
    id: 'reply', name: 'Useful Reply', about: 'Add something helpful under someone else\'s post.',
    before: 'Great project! LFGG 🚀🚀 follow back?',
    after: 'The replay helped me see the wick apart from the candle body. One thing that confused me at first was why the volume bar changes color.',
    tips: ['Respond to what the post says', 'Add a detail, question or tip', 'No follow for follow or copy paste praise'],
  },
]

export type PostScore = { total: number; label: string; parts: { id: string; label: string; value: number; note: string }[] }

const SPECIFIC = ['shipped', 'built', 'added', 'wrote', 'checked', 'tested', 'testing', 'compared', 'demo', 'link', 'replay', 'wallet', 'fee', 'candle', 'guide', 'app', 'game', 'players', 'revoke', 'receipt', 'wick', 'volume', 'confused', 'helped']
const SPAM = ['lfg', 'stay tuned', 'not ready', 'sleeping', 'need to know', 'too late', 'huge', 'game changer', 'link in bio', 'follow back', 'follow for follow', 'gm', 'wagmi', '🚀', '🔥', '🧵']

/** InfoFi practice scorecard: clarity, concrete artifact, natural voice, zero spammy hooks. Each part is 0 to 25. */
export function scorePost(text: string): PostScore {
  const t = text.trim()
  const low = t.toLowerCase()
  const words = t ? t.split(/\s+/).length : 0
  const specific = [...new Set(hasAny(low, SPECIFIC))]
  const numbers = (t.match(/\d+/g) || []).length
  const spam = [...new Set(hasAny(t, SPAM).concat(hasAny(low, SPAM)))]
  const caps = (t.match(/\b[A-Z]{3,}\b/g) || []).length
  const bangs = (t.match(/!/g) || []).length

  let clarity = 0
  if (words >= 12) clarity += 10
  if (words >= 20) clarity += 5
  if (/\b(i|my|we)\b/i.test(t)) clarity += 5
  if (/[.?!]/.test(t)) clarity += 5
  if (!t) clarity = 0

  const artifact = Math.min(25, specific.length * 6 + Math.min(numbers, 2) * 4)

  let voice = 25 - caps * 6 - bangs * 3 - (HYPE_EMOJI.test(t) ? 6 : 0)
  if (words < 6) voice = Math.min(voice, 8)
  voice = Math.max(0, voice)

  const spamFree = Math.max(0, 25 - spam.length * 8)

  const parts = [
    { id: 'clarity', label: 'Clarity', value: clarity, note: clarity >= 20 ? 'A reader can tell what this is about.' : 'Say plainly what happened or what you found, in a full sentence or two.' },
    { id: 'artifact', label: 'Concrete proof', value: artifact, note: artifact >= 18 ? 'It points to something real: ' + specific.slice(0, 3).join(', ') + '.' : 'Name the thing you built, checked or learned.' },
    { id: 'voice', label: 'Natural voice', value: voice, note: voice >= 20 ? 'It reads like a person talking.' : 'Drop the all caps, extra exclamation marks and hype emoji.' },
    { id: 'spam', label: 'No spammy hooks', value: spamFree, note: spamFree === 25 ? 'No engagement bait or filler hooks.' : 'Found hooks like: ' + spam.slice(0, 3).join(', ') + '.' },
  ]
  const total = parts.reduce((s, p) => s + p.value, 0)
  const label = total >= 80 ? 'High signal' : total >= 60 ? 'Some signal' : total >= 40 ? 'Mostly filler' : 'Engagement farming filler'
  return { total, label, parts }
}

// ---------------------------------------------------------------- state
type LogEntry = { n: number; format: string; version: Version; score: number; label: string; text: string }
const state = {
  tab: 'profile' as PbTab,
  platform: 'x' as PbPlatform,
  preset: 'builder',
  profile: { ...PRESETS[0].profile },
  format: 'buildlog' as FormatId,
  versions: {} as Partial<Record<FormatId, Version>>,
  drafts: {} as Partial<Record<FormatId, string>>,
  log: [] as LogEntry[],
}

export function openPersonalBrandLab(initialTab: PbTab = 'profile', onClose?: () => void): void {
  document.querySelector('dialog.gd-pb-lab')?.remove()
  state.tab = initialTab

  const dlg = el('dialog', '', 'gd-pb-lab')
  dlg.setAttribute('aria-label', 'Personal Brand and InfoFi')
  dlg.addEventListener('keydown', e => e.stopPropagation())

  const head = el('div', '', 'pb-head')
  const headLeft = el('div', '', 'pb-head-left')
  headLeft.append(el('span', 'Personal Brand and InfoFi', 'pb-title'))
  const tabs = el('div', '', 'pb-tabs')
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', 'Personal Brand lab tab')
  const tabDefs: [PbTab, string, string][] = [['profile', 'Profile Preview', 'Profile Preview Builder'], ['posts', 'Post Formats', 'Post Formats and InfoFi']]
  for (const [id, short, full] of tabDefs) {
    const b = btn('', 'pb-tab')
    b.setAttribute('role', 'tab')
    b.dataset.tab = id
    b.setAttribute('aria-label', full)
    b.append(el('span', short, 'pb-tab-short'), el('span', full, 'pb-tab-full'))
    b.onclick = () => { state.tab = id; render(); scroll.scrollTop = 0 }
    tabs.append(b)
  }
  headLeft.append(tabs, el('span', 'Practice only · Play money', 'pb-practice-badge'))
  const headRight = el('div', '', 'pb-head-right')
  const resetBtn = btn('Reset', 'pb-reset-btn')
  const closeBtn = btn('×', 'pb-close-btn')
  closeBtn.setAttribute('aria-label', 'Close Personal Brand and InfoFi')
  headRight.append(resetBtn, closeBtn)
  head.append(headLeft, headRight)

  const scroll = el('div', '', 'pb-scroll')
  const body = el('div', '', 'pb-body')
  scroll.append(body)
  const foot = el('div', '', 'pb-foot')
  const feedback = el('div', '', 'pb-feedback')
  feedback.setAttribute('aria-live', 'polite')
  foot.append(feedback, el('span', 'Practice only · Play money', 'pb-foot-badge'))
  dlg.append(head, scroll, foot)
  document.body.append(dlg)

  const say = (t: string) => { feedback.textContent = t }

  const lessonBtn = (id: string, title: string) => {
    const b = btn('', 'pb-lesson')
    b.dataset.lesson = id
    b.append(el('span', 'Campus lesson'), el('b', title), el('i', '›'))
    b.onclick = () => {
      document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d => { if (d !== dlg) d.close() })
      dlg.close()
      document.getElementById('gd-modal')?.remove()
      window.dispatchEvent(new CustomEvent('gd:course', { detail: id }))
    }
    return b
  }

  const card = (title: string, tag?: string) => {
    const c = el('section', '', 'pb-card')
    const h = el('div', '', 'pb-card-head')
    h.append(el('h3', title, 'pb-card-title'))
    if (tag) h.append(el('span', tag, 'pb-tag'))
    c.append(h)
    return c
  }
  const chips = <T extends string>(items: readonly (readonly [T, string])[], current: T, onPick: (v: T) => void, label: string, cls = '') => {
    const row = el('div', '', 'pb-chips ' + cls)
    row.setAttribute('role', 'group')
    row.setAttribute('aria-label', label)
    for (const [v, n] of items) {
      const b = btn(n, 'pb-chip')
      b.dataset.v = v
      b.setAttribute('aria-pressed', String(v === current))
      b.onclick = () => onPick(v)
      row.append(b)
    }
    return row
  }

  const initials = () => state.profile.name.trim().split(/\s+/).map(w => w[0] ?? '').join('').slice(0, 2).toUpperCase() || 'YN'

  // ------------------------------------------------ tab 1: profile preview
  function renderProfile() {
    const left = el('div', '', 'pb-col')
    const right = el('div', '', 'pb-col')
    const p = state.profile

    const edit = card('Build your practice profile')
    edit.append(el('p', 'Start from a preset, then edit any field. The preview and signal meter update as you type.', 'pb-note'))
    edit.append(chips(PRESETS.map(x => [x.id, x.name] as const), state.preset, v => {
      state.preset = v
      state.profile = { ...PRESETS.find(x => x.id === v)!.profile }
      render(); say('Loaded the ' + PRESETS.find(x => x.id === v)!.name + ' preset.')
    }, 'Starter preset', 'pb-presets'))

    const fields: [keyof Profile, string, boolean, number][] = [
      ['name', 'Display name', false, 50],
      ['handle', 'Handle', false, 30],
      ['bio', 'X bio', true, 160],
      ['headline', 'LinkedIn headline', true, 220],
      ['proof', 'Featured proof link', false, 120],
      ['pinned', 'Pinned post', true, 280],
    ]
    for (const [key, label, multi, max] of fields) {
      const wrap = el('label', '', 'pb-field')
      wrap.append(el('span', label, 'pb-label'))
      const input = multi ? el('textarea') : el('input')
      input.className = 'pb-input'
      input.dataset.field = key
      input.maxLength = max
      if (multi) (input as HTMLTextAreaElement).rows = key === 'pinned' ? 3 : 2
      else (input as HTMLInputElement).type = 'text'
      input.value = p[key]
      if (key === 'handle') input.setAttribute('autocapitalize', 'off')
      input.addEventListener('input', () => {
        p[key] = key === 'handle' ? input.value.replace(/^@+/, '').replace(/\s+/g, '') : input.value
        state.preset = ''
        paintPreview()
        paintMeter()
        edit.querySelectorAll('.pb-chip').forEach(c => c.setAttribute('aria-pressed', 'false'))
      })
      wrap.append(input)
      edit.append(wrap)
    }
    left.append(edit)

    const prev = card('Live preview', 'Mock profile')
    prev.append(chips<PbPlatform>([['x', 'X profile'], ['linkedin', 'LinkedIn profile']], state.platform, v => { state.platform = v; render() }, 'Preview platform', 'pb-platform'))
    const stage = el('div', '', 'pb-stage')
    stage.dataset.platform = state.platform
    prev.append(stage)
    left.append(prev)

    function paintPreview() {
      const pr = state.profile
      stage.replaceChildren()
      stage.dataset.platform = state.platform
      const top = el('div', '', 'pb-profile-top')
      top.append(el('div', initials(), 'pb-avatar'))
      const who = el('div', '', 'pb-who')
      who.append(el('b', pr.name.trim() || 'Your Name', 'pb-name'))
      who.append(el('span', state.platform === 'x' ? '@' + (pr.handle.trim() || 'yourname') : pr.headline.trim() || 'Your headline goes here', 'pb-sub'))
      top.append(who)
      stage.append(top)
      if (state.platform === 'x') {
        stage.append(el('p', pr.bio.trim() || 'Your bio goes here.', 'pb-bio'))
        const link = el('div', '', 'pb-link')
        link.append(el('span', '🔗', 'pb-link-icon'), el('span', pr.proof.trim() || 'No featured link yet', pr.proof.trim() ? '' : 'pb-empty'))
        stage.append(link)
        const pin = el('div', '', 'pb-pinned')
        pin.append(el('span', 'Pinned', 'pb-pin-label'))
        pin.append(el('p', pr.pinned.trim() || 'No pinned post yet.', 'pb-pin-text'))
        stage.append(pin)
      } else {
        stage.append(el('p', pr.bio.trim() || 'Your About section goes here.', 'pb-bio'))
        const feat = el('div', '', 'pb-featured')
        feat.append(el('span', 'Featured', 'pb-pin-label'))
        const item = el('div', '', 'pb-featured-item')
        item.append(el('div', '', 'pb-featured-thumb'), el('b', pr.proof.trim() || 'No featured proof yet', pr.proof.trim() ? '' : 'pb-empty'))
        feat.append(item)
        stage.append(feat)
        const pin = el('div', '', 'pb-pinned')
        pin.append(el('span', 'Latest post', 'pb-pin-label'))
        pin.append(el('p', pr.pinned.trim() || 'No post yet.', 'pb-pin-text'))
        stage.append(pin)
      }
    }

    const meter = card('Signal meter')
    meter.classList.add('pb-meter')
    right.append(meter)

    function paintMeter() {
      meter.replaceChildren()
      const s = scoreProfile(state.profile, state.platform)
      const h = el('div', '', 'pb-card-head')
      h.append(el('h3', 'Signal meter', 'pb-card-title'), el('span', state.platform === 'x' ? 'X' : 'LinkedIn', 'pb-tag'))
      meter.append(h)
      const row = el('div', '', 'pb-meter-row')
      const num = el('b', s.score + '/100', 'pb-meter-num ' + (s.score >= 80 ? 'good' : s.score >= 40 ? 'warn' : 'bad'))
      num.dataset.score = String(s.score)
      row.append(num, el('span', s.label, 'pb-meter-label'))
      const bar = el('div', '', 'pb-bar')
      const fill = el('div', '', 'pb-bar-fill ' + (s.score >= 80 ? 'good' : s.score >= 40 ? 'warn' : 'bad'))
      fill.style.width = s.score + '%'
      bar.append(fill)
      meter.append(row, bar)
      const ul = el('ul', '', 'pb-checks')
      for (const c of s.checks) {
        const li = el('li', '', 'pb-check ' + (c.ok ? 'ok' : 'todo'))
        li.dataset.check = c.id
        li.dataset.ok = String(c.ok)
        const top = el('div', '', 'pb-check-top')
        top.append(el('span', c.ok ? '✓' : '○', 'pb-check-mark'), el('b', c.label))
        li.append(top, el('p', c.note))
        if (!c.ok) li.append(lessonBtn(c.lesson[0], c.lesson[1]))
        ul.append(li)
      }
      meter.append(ul)
      meter.append(el('p', 'Signal here means a stranger can quickly tell what you do and see proof. It is not about follower counts.', 'pb-note'))
    }

    const lessons = card('Learn more on Campus')
    lessons.append(lessonBtn('content', 'Content & threads that grow'), lessonBtn('marketing', 'Marketing & Selling'), lessonBtn('community', 'Community management in Web3'))
    right.append(lessons)

    body.append(left, right)
    paintPreview()
    paintMeter()
  }

  // ------------------------------------------------ tab 2: post formats and InfoFi
  const versionOf = (id: FormatId): Version => state.versions[id] ?? 'before'
  const draftOf = (id: FormatId) => {
    const f = FORMATS.find(x => x.id === id)!
    return state.drafts[id] ?? (versionOf(id) === 'before' ? f.before : f.after)
  }

  function renderPosts() {
    const left = el('div', '', 'pb-col')
    const right = el('div', '', 'pb-col')
    const f = FORMATS.find(x => x.id === state.format)!

    const pick = card('Choose a post format')
    pick.append(chips(FORMATS.map(x => [x.id, x.name] as const), state.format, v => { state.format = v; render() }, 'Post format', 'pb-formats'))
    pick.append(el('p', f.about, 'pb-note'))
    const tips = el('ul', '', 'pb-tips')
    for (const t of f.tips) tips.append(el('li', t))
    pick.append(tips)
    left.append(pick)

    const comp = card('Practice composer', f.name)
    comp.append(chips<Version>([['before', 'Before: filler version'], ['after', 'After: proof version']], state.drafts[f.id] === undefined ? versionOf(f.id) : ('' as Version), v => {
      state.versions[f.id] = v
      delete state.drafts[f.id]
      render(); say(v === 'before' ? 'Showing the filler version.' : 'Showing the rewrite with concrete proof.')
    }, 'Compare versions', 'pb-versions'))
    const ta = el('textarea', '', 'pb-input pb-composer')
    ta.rows = 5
    ta.maxLength = 500
    ta.dataset.field = 'post'
    ta.setAttribute('aria-label', 'Practice post text')
    ta.value = draftOf(f.id)
    const count = el('span', '', 'pb-count')
    const paintCount = () => { count.textContent = ta.value.length + ' of 500 characters' }
    paintCount()
    ta.addEventListener('input', () => { state.drafts[f.id] = ta.value; paintCount(); paintScore(); comp.querySelectorAll('.pb-versions .pb-chip').forEach(c => c.setAttribute('aria-pressed', 'false')) })
    comp.append(ta, count)

    const compare = el('div', '', 'pb-compare')
    const cmpBox = (v: Version, label: string, text: string) => {
      const b = btn('', 'pb-compare-box ' + v)
      b.dataset.v = v
      b.setAttribute('aria-pressed', String(state.drafts[f.id] === undefined && versionOf(f.id) === v))
      b.setAttribute('aria-label', 'Use the ' + label.toLowerCase() + ' version')
      b.append(el('span', label + ', tap to use', 'pb-pin-label'), el('p', text))
      b.onclick = () => { state.versions[f.id] = v; delete state.drafts[f.id]; render(); say(v === 'before' ? 'Showing the filler version.' : 'Showing the rewrite with concrete proof.') }
      return b
    }
    compare.append(cmpBox('before', 'Before', f.before), cmpBox('after', 'After', f.after))
    comp.append(compare)

    const actions = el('div', '', 'pb-actions')
    const publish = btn('Add to practice publish log', 'pb-btn pb-primary')
    publish.onclick = () => {
      const text = ta.value.trim()
      if (!text) { say('Write something in the composer first.'); return }
      const s = scorePost(text)
      finishStandalonePractice('brand')
      state.log.unshift({ n: state.log.length + 1, format: f.name, version: state.drafts[f.id] === undefined ? versionOf(f.id) : 'after', score: s.total, label: s.label, text })
      say('Added to your practice publish log with ' + s.total + '/100 (' + s.label + '). Nothing was posted online.')
      render()
      body.querySelector('.pb-log')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
    actions.append(publish)
    comp.append(actions)
    left.append(comp)

    const score = card('InfoFi signal scorecard')
    score.classList.add('pb-score')
    right.append(score)
    function paintScore() {
      score.replaceChildren()
      const s = scorePost(ta.value)
      const h = el('div', '', 'pb-card-head')
      h.append(el('h3', 'InfoFi signal scorecard', 'pb-card-title'), el('span', 'Practice score', 'pb-tag'))
      score.append(h)
      const row = el('div', '', 'pb-meter-row')
      const num = el('b', s.total + '/100', 'pb-meter-num ' + (s.total >= 80 ? 'good' : s.total >= 40 ? 'warn' : 'bad'))
      num.dataset.score = String(s.total)
      row.append(num, el('span', s.label, 'pb-meter-label'))
      score.append(row)
      const ul = el('ul', '', 'pb-parts')
      for (const p of s.parts) {
        const li = el('li', '', 'pb-part')
        li.dataset.part = p.id
        const top = el('div', '', 'pb-part-top')
        top.append(el('b', p.label), el('span', p.value + '/25'))
        const bar = el('div', '', 'pb-bar small')
        const fill = el('div', '', 'pb-bar-fill ' + (p.value >= 20 ? 'good' : p.value >= 10 ? 'warn' : 'bad'))
        fill.style.width = (p.value / 25 * 100) + '%'
        bar.append(fill)
        li.append(top, bar, el('p', p.note))
        ul.append(li)
      }
      score.append(ul)
      score.append(el('p', 'InfoFi rewards attention, but real mindshare grows from posts people can check and learn from. Specific proof beats engagement farming because it shows you did the work.', 'pb-note'))
    }

    const log = card('Practice publish log', state.log.length ? String(state.log.length) : '')
    log.classList.add('pb-log')
    if (!state.log.length) log.append(el('p', 'No practice posts yet. Write or pick a version, then tap Add to practice publish log.', 'pb-note'))
    else {
      const ul = el('ul', '', 'pb-log-list')
      for (const r of state.log.slice(0, 8)) {
        const li = el('li', '', 'pb-log-item')
        const top = el('div', '', 'pb-log-top')
        top.append(el('b', '#' + r.n + ' ' + r.format), el('span', r.score + '/100 ' + r.label, 'pb-log-score ' + (r.score >= 80 ? 'good' : r.score >= 40 ? 'warn' : 'bad')))
        li.append(top, el('p', r.text, 'pb-log-text'))
        ul.append(li)
      }
      log.append(ul)
    }
    right.append(log)

    const lessons = card('Learn more on Campus')
    lessons.append(lessonBtn('content', 'Content & threads that grow'), lessonBtn('marketing', 'Marketing & Selling'))
    right.append(lessons)

    body.append(left, right)
    paintScore()
  }

  function render() {
    tabs.querySelectorAll<HTMLButtonElement>('.pb-tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === state.tab)))
    body.replaceChildren()
    if (state.tab === 'profile') renderProfile()
    else renderPosts()
  }

  resetBtn.onclick = () => {
    state.platform = 'x'; state.preset = 'builder'; state.profile = { ...PRESETS[0].profile }
    state.format = 'buildlog'; state.versions = {}; state.drafts = {}; state.log = []
    say('Reset to the starting practice setup.')
    render()
  }
  closeBtn.onclick = () => dlg.close()
  dlg.addEventListener('close', () => { dlg.remove(); onClose?.() })

  render()
  dlg.showModal(); beginStandalonePractice('brand')
}
