import { createZahraGuide } from './zahraGuide.ts'
import { BOARD_LABELS } from './cafeFlag.ts'
// Career: learning / practice / jobs progress, Earn Paths, weekly challenges, jobs, pinned certs, City Feed.
// localStorage per save slot (same pattern as the save); pins sync to Supabase via the existing /api/profile.
import { partySize } from './messages.ts'
import { getSave, onActivity, addReputation, earnCash, slotKey } from './state.ts'
import { SKILL_META, SKILL_ORDER, COURSE_CASH, type SkillId } from './logic.ts'
import { WORLDS, worldOpen, worldOf, nextMission, lockReason, worldLockText, careersOpen, tradingOpen, PATH_LESSONS } from './worlds.ts'
import { dailyCareerAdvance } from './careerPracticeProgress.ts'
import { evidencePanel, savePracticeEvidence } from './portfolioEvidence.ts'
import { assignmentFor, scoreAssignment, scheduleReview, type ReviewState } from './careerAssignments.ts'
import { COURSES, grade } from './courses.ts'
import { isCoursePassLabel } from './courseTitleHistory.ts'
import { TRACKS, JOBS, JOB_LEVELS, JOB_XP_PER_LEVEL, WEEKLY_POOL, SEASON, RANKS_LADDER, RANK_STEPS, DISCLAIMER, type TaskKind } from './careerData.ts'
import { schedule } from './events.ts'
import { courseArt, careerArt } from './courseArt.ts'
import { campusTopics, campusGroupLessons, campusTopicLessons, topicCredentialNote } from './campusSections.ts'

type FeedPost = { at: number; text: string; go?: string }
type Career = {
  week: string; weekCounts: Record<string, number>; /** Season challenge progress (was shown as pts/SP). Not a spendable currency. */ seasonPts: number; seasonWeek: Record<string, string[]>
  track: Record<string, number>; trackDay: Record<string, string>
  job: string; jobXp: number; dutyDay: string; duties: string[]
  pins: SkillId[]; frame: string; houseItems: string[]; trades: number; events: number
  feed: FeedPost[]; feedSeen: string[]
}
const key = () => `${slotKey()}.career`
const blank = (): Career => ({ week: '', weekCounts: {}, seasonPts: 0, seasonWeek: {}, track: {}, trackDay: {}, job: '', jobXp: 0, dutyDay: '', duties: [], pins: [], frame: '', houseItems: [], trades: 0, events: 0, feed: [], feedSeen: [] })
let c: Career = blank()
function load(): void { try { c = { ...blank(), ...(JSON.parse(localStorage.getItem(key()) ?? '{}') as Partial<Career>) } } catch { c = blank() } }
function store(): void { try { localStorage.setItem(key(), JSON.stringify(c)) } catch { /* private mode */ } for (const f of listeners) f() }
const listeners = new Set<() => void>()
// The account's season and job progress arrived with its save (extras.ts): read it again.
if (typeof window !== 'undefined') window.addEventListener('gd:extras-applied', () => { load(); for (const f of listeners) f() })
export const onCareer = (f: () => void) => { listeners.add(f) }

const day = () => new Date().toISOString().slice(0, 10)
export function weekKey(d = new Date()): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - dn); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  return `${t.getUTCFullYear()}-W${Math.ceil(((t.getTime() - y.getTime()) / 864e5 + 1) / 7)}`
}
/** 6 challenges per week, deterministic from the week id (no randomness at claim time). */
export function weekly(wk = weekKey()) {
  let h = 0; for (const ch of wk) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const pool = [...WEEKLY_POOL]; const out = []
  while (out.length < 6) { h = (h * 1103515245 + 12345) >>> 0; out.push(pool.splice(h % pool.length, 1)[0]) }
  return out
}
function rollWeek(): void { const wk = weekKey(); if (c.week !== wk) { c.week = wk; c.weekCounts = {} } }

function kindOf(kind: string, label: string): { k: TaskKind; course?: SkillId } | null {
  if (kind === 'skill' && label.startsWith('Passed ')) { const id = SKILL_ORDER.find((s) => isCoursePassLabel(s, SKILL_META[s].title, label)); return { k: 'course', course: id } }
  if (kind === 'trade') return { k: 'trade' }
  if (label.startsWith('Joined ') || label.startsWith('Sat through the campus talk')) return { k: 'conference' }
  if (label === 'Posted a bounty' || label === 'Prepared a meme to share') return { k: 'bounty' }
  if (BOARD_LABELS.includes(label)) return { k: 'cafe' }
  if (label.startsWith('Gym ')) return { k: 'gym' }
  if (label.startsWith('Pledged to')) return { k: 'pledge' }
  if (label.startsWith('Read Unit 4')) return { k: 'robot' }
  return null
}
const matches = (want: TaskKind, got: { k: TaskKind; course?: SkillId }, course?: SkillId) =>
  want === got.k ? (!course || course === got.course) : want === 'any-course' && got.k === 'course'

export function post(text: string, go?: string, once?: string): void {
  if (once) { if (c.feedSeen.includes(once)) return; c.feedSeen = [once, ...c.feedSeen].slice(0, 80) }
  c.feed = [{ at: Date.now(), text, go }, ...c.feed].slice(0, 60); store()
}
let toast: (m: string) => void = () => {}

function onAct(kind: string, label: string): void {
  if (label.startsWith('Job duty') || label.startsWith('Job level')) return
  const got = kindOf(kind, label); if (!got) return
  rollWeek()
  if (got.k === 'trade') c.trades += 1
  if (got.k === 'conference') { c.events += 1; if (partySize() >= 2) earnCash(10 * Math.min(3, partySize() - 1), 'Party event bonus', `Attended with ${partySize() - 1} party member(s).`, 10 * (partySize() - 1)) }
  // Weekly
  const wk = weekly()
  for (const w of wk) if (matches(w.kind, got)) {
    const before = c.weekCounts[w.id] ?? 0
    if (before < w.count) { c.weekCounts[w.id] = before + 1; if (before + 1 === w.count) { c.seasonPts += 1; earnCash(50, `Weekly challenge: ${w.text}`, 'Weekly challenge complete (once per week).'); toast(`Weekly done: ${w.text}. +$50.00`); grantRewards() } }
  }
  // Earn Path practice (once a day per track)
  for (const t of TRACKS) if (matches(t.task.kind, got, t.task.course)) creditTrackPractice(t.id)
  // Job duties
  const job = JOBS.find((j) => j.id === c.job)
  if (job) { if (c.dutyDay !== day()) { c.dutyDay = day(); c.duties = [] }
    for (const d of job.duties) if (!c.duties.includes(d.id) && matches(d.kind, got)) {
      c.duties.push(d.id); const lvl = jobLevel(); c.jobXp += 1
      earnCash(5 + lvl, `Job pay: ${d.text}`, `${job.title} daily duty (once a day).`)
      addReputation(1 + Math.floor(lvl / 3), `Job duty: ${d.text}`, `${job.title} · reputation for showing up.`)
      if (jobLevel() > lvl) { post(`Promoted to ${JOB_LEVELS[jobLevel()]} ${job.title}.`); toast(`Promoted: ${JOB_LEVELS[jobLevel()]} ${job.title}`) }
    } }
  if (got.k === 'course' && got.course) post(`Passed ${SKILL_META[got.course].title}.`, 'place:Campus')
  store()
}
// A graded repeat review advances the career ladder, never the course, CV,
 // weekly lesson race or course bonus. Retain the existing per-track daily cap.
function creditTrackPractice(id: string): boolean {
  const t = TRACKS.find(track => track.id === id)
  if (!t) return false
  const next = dailyCareerAdvance(c.track[id] ?? 0,c.trackDay[id],day(),true)
  if(!next) return false
  const before = rankIdx(c.track[id] ?? 0)
  c.track[id] = next.count
  c.trackDay[id] = next.day
  store()
  earnCash(10, `Earn Path practice: ${t.title}`, 'Daily practice task (once a day per path).')
  toast(`${t.title} practice · +$10`)
  const after = rankIdx(c.track[id]!)
  if (after > before) post(`${getSave().name || 'You'} reached ${RANKS_LADDER[after]} in ${t.title}.`, t.place ? `place:${t.place}` : undefined)
  return true
}
function careerReview(track: typeof TRACKS[number]): HTMLElement {
  const host = el('section', '', 'cr-more')
  const course = COURSES.find(c => c.id === track.task.course)
  if (!course || !getSave().skills[course.id]?.passed) return host
  const accountSlot = slotKey()
  const eligible = () => slotKey() === accountSlot && !!getSave().skills[course.id]?.passed &&
    c.trackDay[track.id] !== day()
  const show = () => {
    host.replaceChildren(el('p', 'Daily knowledge re-check · practice only. Does not issue another certificate or lesson pass.', 'cc-muted'))
    const start = btn('Take daily career re-check', run, 'cr-btn primary'); start.disabled = !eligible(); host.append(start)
  }
  const run = () => {
    if (!eligible()) return show()
    const picks: number[] = []
    let idx = 0
    const next = () => {
      if (idx === course.questions.length) {
        const checked = grade(course, picks)
        const earned = checked.ok && eligible() && creditTrackPractice(track.id)
        host.replaceChildren(el('p', earned ? 'Passed · daily career progress recorded.' : checked.ok ? 'Daily credit already used or account changed.' : 'Review the hints and try again.', 'cr-say'))
        if (!checked.ok) for (const hint of checked.hints.filter(Boolean)) host.append(el('p', hint, 'cc-muted'))
        host.append(btn('Back to career', show))
        return
      }
      const q = course.questions[idx]!
      host.replaceChildren(el('p', `Question ${idx + 1} of ${course.questions.length}`, 'cc-muted'), el('strong', q.prompt))
      // Shuffle the visible order without changing answer indices.
      q.choices.map((label, i) => ({label, i})).sort((a,b) => ((a.i + idx + (c.track[track.id] ?? 0)) % q.choices.length) - ((b.i + idx + (c.track[track.id] ?? 0)) % q.choices.length)).forEach(({label,i}) => {
        const key = btn(label, () => { picks[idx++] = i; next() })
        host.append(key)
      })
      host.append(btn('Cancel review', show))
    }
    next()
  }
  show()
  return host
}

// Independent work samples: graded decisions, learner-authored note, personal review dates.
function careerAssignment(track: typeof TRACKS[number]): HTMLElement {
  const host = el('section', '', 'cr-more')
  const slot = slotKey()
  const reviewKey = slot+'.careerAssignments.v1'
  type Progress = {level:number; review?:ReviewState}
  const read = (): Progress => {try {const v=JSON.parse(localStorage.getItem(reviewKey)??'{}')[track.id];return {level: Math.max(0,Math.min(2,Math.floor(Number(v?.level)||0))),review:v?.review}}catch{return {level:0}}}
  const write = (v:Progress) => {if(slotKey()!==slot)return false;try{const all=JSON.parse(localStorage.getItem(reviewKey)??'{}');all[track.id]=v;localStorage.setItem(reviewKey,JSON.stringify(all));return true}catch{return false}}
  if(!assignmentFor(track.id,0))return host
  const eligible=()=>slotKey()===slot&&track.courses.every(id=>getSave().skills[id]?.passed)
  const show=()=>{
    const progress=read()
    host.replaceChildren(el('h4','Practical portfolio assignment'),el('p','Three progressively harder fictional work cases. Practice evidence is private and not a credential. No real trades, jobs, or funds.', 'cc-muted'))
    if(!eligible()){host.append(el('p','Finish this career’s listed lessons to unlock independent assignments.','cc-muted'));return}
    if(progress.review)host.append(el('p',(progress.review.due<=day()?'Knowledge review due today or overdue: ':'Next recommended knowledge review: ')+progress.review.due+' (UTC). You may practice sooner.','cc-muted'))
    host.append(btn('Start '+assignmentFor(track.id,progress.level)!.title,run,'cr-btn primary'))
  }
  const run=()=>{
    if(!eligible())return show()
    const progress=read(),a=assignmentFor(track.id,progress.level)!
    const picks:number[]=[]
    const next=()=>{
      if(!eligible())return show()
      const i=picks.length,q=a.questions[i]
      if(q){host.replaceChildren(el('h4',a.title),el('p',a.brief),el('p',q.prompt));q.choices.forEach((label,k)=>host.append(btn(label,()=>{picks.push(k);next()})));host.append(btn('Cancel',show));return}
      const result=scoreAssignment(a,picks)
      const due=progress.review?.due
      const review=due&&day()<due&&result.passed?progress.review:scheduleReview(progress.review,result.passed,day())
      host.replaceChildren(el('h4',a.title),el('p',`Decisions: ${result.score}/${result.total} · ${result.passed?'Passed':'Review and retry'}`,'cr-say'))
      a.questions.forEach((q,i)=>host.append(el('p',`${picks[i]===q.correct?'Correct':'Review'}: ${q.reason}`,'cc-muted')))
      if(!result.passed){write({...progress,review});host.append(btn('Try again',show));return}
      const note=document.createElement('textarea');note.rows=5;note.maxLength=1500;note.placeholder=a.workPrompt;note.setAttribute('aria-label',a.workPrompt);note.style.width='100%'
      host.append(el('p',a.workPrompt),el('p','Do not include private details, wallet addresses or secrets. The written sample is self-authored and not independently graded.','cc-muted'),note)
      const status=el('p','','cc-muted')
      host.append(btn('Save work privately and continue',()=>{
        if(!eligible())return show()
        if(note.value.trim().length<30){status.textContent='Add at least 30 characters of your own reasoning.';return}
        const saved=savePracticeEvidence(slot,{id:a.id+'-'+Date.now(),title:a.title,at:new Date().toISOString(),rubric:`Practice decisions ${result.score}/${result.total}. Written work not graded.`,work:a.brief+'\n'+a.questions.map((q,i)=>q.prompt+' '+q.choices[picks[i]!] ).join('\n')+'\n'+note.value.trim(),source:'local-practice-v1'})
        if(!saved){status.textContent='Local storage could not save this work.';return}
        write({level: Math.min(2,progress.level+1),review})
        show()
      },'cr-btn primary'),status,btn('Finish without saving work',()=>{write({level:Math.min(2,progress.level+1),review});show()}))
    }
    next()
  }
  show();return host
}

/** Wear a plate frame ('' takes it off). */
export function equipFrame(id: string): void { c.frame = id; store() }
function grantRewards(): void { for (const r of SEASON) if (c.seasonPts === r.at && r.kind === 'house' && !c.houseItems.includes(r.id)) c.houseItems.push(r.id) }

export const rankIdx = (n: number) => RANK_STEPS.reduce((a, s, i) => (n >= s ? i : a), 0)
export const jobLevel = () => Math.min(JOB_LEVELS.length - 1, Math.floor(c.jobXp / JOB_XP_PER_LEVEL))
export const getCareer = (): Readonly<Career> => c
export function pinnedTitles(): string[] { return c.pins.filter((p) => getSave().skills[p]?.passed).map((p) => SKILL_META[p].title) }

export function initCareer(opts: { toast: (m: string) => void; rankUp: (label: string) => void }): void {
  load(); rollWeek(); toast = opts.toast
  onActivity((k, l) => onAct(k, l))
  const tickEvents = () => { for (const e of schedule(new Date(), 1)) if (e.open && Math.abs(e.day.getTime() + e.hour * 36e5 - Date.now()) < 36e5) post(`${e.kind} starting: ${e.title} with ${e.host}.`, 'place:Conference centre', `ev-${e.id}`) }
  tickEvents(); window.setInterval(tickEvents, 60_000)
}
// Live city moments: a deterministic rotation (every 3 hours, 45 minutes long). Show up nearby for $15 in-game (once per moment).
const MOMENTS = [
  { id: 'market', title: 'Pop-up market on the plaza', place: 'Plaza', go: 'place:The Grind Ring', x: 0, z: 0 },
  { id: 'lecture', title: 'Guest lecturer at the Campus', place: 'Campus', go: 'place:Campus', x: 0, z: -44 },
  { id: 'cars', title: 'Car show outside Gadgets', place: 'Gadgets', go: 'place:Gadgets', x: -36, z: 12 },
]
export function currentMoment(now = Date.now()) {
  const slot = Math.floor(now / (3 * 36e5)); const into = now - slot * 3 * 36e5
  return into < 45 * 60_000 ? { ...MOMENTS[slot % MOMENTS.length]!, key: `m-${slot}` } : null
}
export function startMoments(pos: () => { x: number; z: number }): void {
  const tick = () => {
    const m = currentMoment(); if (!m) return
    post(`Live now: ${m.title}. Drop by for $15 in-game.`, m.go, m.key)
    const p = pos()
    if (Math.hypot(p.x - m.x, p.z - m.z) < 14 && !c.feedSeen.includes(`${m.key}-xp`)) {
      c.feedSeen = [`${m.key}-xp`, ...c.feedSeen].slice(0, 80); store()
      earnCash(15, `City moment: ${m.title}`, 'Showed up to a live city moment.', 15); toast(`${m.title} · +$15`)
    }
  }
  tick(); window.setInterval(tick, 10_000)
}
export function feedRankUp(label: string): void { post(`${getSave().name || 'A player'} ranked up to ${label}.`, 'place:The Grind Ring') }

// ---------- UI ----------
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
const bar = (label: string, v: number, max: number) => { const w = el('div', '', 'cr-bar'); const l = el('div', '', 'cr-bar-head'); l.append(el('span', label), el('span', `${Math.min(v, max)}/${max}`)); const t = el('div', '', 'cr-track'); const f = el('i'); f.style.width = `${Math.min(100, (v / max) * 100)}%`; t.append(f); w.append(l, t); return w }
const btn = (text: string, on: () => void, cls = 'cr-btn') => { const b = el('button', text, cls); b.type = 'button'; b.onclick = on; return b }
/** Open the first lesson of The Earning Map (World 5) not yet passed: the way into Careers and jobs. */
const startEarningMap = () => {
  const w5 = WORLDS.find((w) => w.n === 5)
  const save = getSave()
  const id = w5 ? [...w5.missions, ...(w5.boss ? [w5.boss] : [])].find((m) => !save.skills[m]?.passed && !lockReason(m)) : undefined
  window.dispatchEvent(new CustomEvent('gd:course', { detail: id ?? nextMission() }))
}


type StepView = { text: string; sub: string; run: () => void }
let stepSource: (() => StepView) | null = null
/** main.ts hands in the HUD's next-step logic so the Career sheet always leads with the same single action. */
export function setStepSource(f: () => StepView): void { stepSource = f }
let upgradeCard: (() => HTMLElement) | null = null
/** main.ts hands in the Free Will upgrade card for the Progress tab. */
export function setUpgradeCard(f: () => HTMLElement): void { upgradeCard = f }
function nextStepCard(): HTMLElement | null {
  if (!stepSource) return null
  const st = stepSource()
  const b = el('button', '', 'cr-next'); b.type = 'button'
  b.append(el('small', 'Your next step'), el('strong', st.text), el('span', st.sub))
  b.onclick = st.run
  return b
}

const lessonSize = (id: SkillId): string => { const c = COURSES.find((x) => x.id === id); return c ? `${c.questions.length} checks · ${c.minutes}` : '' }
/** One lesson row: title, status, and a Start/Review button that opens that exact course. */
function lessonRow(id: SkillId, passed: boolean, next: boolean): HTMLElement {
  const row = el('div', '', 'cr-lesson' + (passed ? ' done' : next ? ' next' : ''))
  const info = el('div', '', 'cr-lesson-info')
  row.append(courseArt(id, 'cr-lesson-art'))
  const lock = lockReason(id)
  const shut = !!lock && !worldOpen(worldOf(id)?.n ?? 0) // the World's header says why
  const title = el('strong', SKILL_META[id].title)
  if (passed) { const check = el('span', '✓', 'cr-pass'); check.setAttribute('aria-hidden', 'true'); title.prepend(check) }
  info.append(title, el('small', passed ? 'Passed · on your CV' : lock ? (shut ? lessonSize(id) : `🔒 ${lock}`) : `${next ? 'Up next' : 'Not started'} · +$${COURSE_CASH} on pass`))
  const b = btn(passed ? 'Review' : lock ? '🔒' : 'Start', () => { if (!lock) window.dispatchEvent(new CustomEvent('gd:course', { detail: id })) }, passed || lock ? 'cr-btn' : 'cr-btn primary')
  if (lock) b.setAttribute('aria-disabled', 'true')
  row.append(info, b)
  return row
}
export function renderCareer(root: HTMLElement, go: (to: string) => void, onPins: () => void, tab = 'overview'): void {
  if (tab === 'passport') tab = 'courses' // Old shortcuts now open Lessons.
  rollWeek()
  const s = getSave()
  const tabs = el('div', '', 'cr-tabs')
  const body = el('div', '', 'cr-body')
  // Keep related destinations in one section. Direct links still open the exact view.
  const groups = [
    { name: 'Lessons', views: [['courses', 'Courses'], ['history', 'History']] },
    { name: 'Work', views: [['paths', 'Careers'], ['jobs', 'Jobs']] },
    { name: 'Progress', views: [['overview', 'Overview'], ['weekly', 'Weekly']] },
  ] as const
  const select = (id: string, label: string, active: boolean) => {
    const b = btn(label, () => renderCareer(root, go, onPins, id), 'cr-tab' + (active ? ' on' : ''))
    b.setAttribute('aria-pressed', String(active))
    return b
  }
  const current = groups.find(group => group.views.some(([id]) => tab === id))
  for (const group of groups) tabs.append(select(group.views[0][0], group.name, current === group))
  root.replaceChildren(tabs)
  if (current && current.views.length > 1) {
    const sub = el('div', '', 'cr-switch')
    for (const [id, label] of current.views) sub.append(select(id, label, id === tab))
    root.append(sub)
  }
  root.append(createZahraGuide('career', body).el)
  root.append(body)
  // The next-step card guides learning; Weekly, History and Jobs open straight on their own content.
  if (tab === 'courses' || tab === 'paths' || tab === 'overview') { const n = nextStepCard(); if (n) body.append(n) }
  const selling = (label = 'Marketing & Selling · 14 clips', clip = 0) =>
    btn(label, () => window.dispatchEvent(new CustomEvent('gd:marketing', { detail: clip })), 'cr-btn marketing-link')
  if (['paths', 'overview'].includes(tab)) body.append(selling())
  if (tab === 'courses') {
    const passed = PATH_LESSONS.filter((id) => s.skills[id]?.passed).length
    body.append(el('h3', 'Courses on Campus'), bar('Courses passed', passed, PATH_LESSONS.length), el('p', 'Each pass adds to your CV. Finish a section to earn its certificate.', 'cc-muted'),
      btn('Visit Campus', () => go('place:Campus')))
    const firstOpen = nextMission()
    // Each World folds into a dropdown: its name, reward and progress on one line, the lessons inside. The World
    // with your next lesson opens by itself; tap any World to open or close it.
    for (const w of campusTopics) {
      const required = campusTopicLessons(w, true)
      const got = required.filter(id => s.skills[id]?.passed).length, done = got === required.length
      const ids = campusTopicLessons(w)
      const box = el('details', '', `cr-world${done ? ' done' : ''}`) as HTMLDetailsElement
      box.open = ids.includes(firstOpen as SkillId) || (!firstOpen && w.n === 1)
      const sum = el('summary', '', 'cr-world-sum')
      const words = el('span', '', 'cr-world-words'); words.append(el('small', `${(w.n === 6 || worldOpen(w.n)) ? (done ? '✓ done' : 'Topic') : `🔒 ${worldLockText(w.n)}`}`), el('b', w.title), el('span', w.summary, 'cr-world-reward'))
      sum.append(words, el('span', `${got}/${required.length}`, `cr-world-count${done ? ' full' : ''}`), el('i', '', 'cr-world-chev'))
      box.append(sum)
      const note = topicCredentialNote(w.n, s.skills); if(note) box.append(el('p',note,'cc-muted'))
      for (const g of w.groups) {
        if (g.title) box.append(el('h4', g.title + (g.note === 'optional' ? ' · optional' : ''), 'cr-world-group'))
        if (g.note === 'trading' && !worldOpen(6)) box.append(el('p', worldLockText(6), 'cc-muted'))
        for (const id of campusGroupLessons(g)) box.append(lessonRow(id, !!s.skills[id]?.passed, id === firstOpen))
      }
      if (w.careerMap) box.append(selling())
      body.append(box)
    }
    return
  }
  if (tab === 'history') { renderFeed(body, go); return }
  if (tab === 'overview') {
    const passed = SKILL_ORDER.filter((id) => s.skills[id]?.passed)
    if (upgradeCard) body.append(upgradeCard())
    body.append(el('h3', 'Progress'), bar('Learning · courses passed', passed.filter((id) => PATH_LESSONS.includes(id)).length, PATH_LESSONS.length), bar('Trading practice · sized trades', c.trades, 25), bar(`Jobs · ${c.job ? JOB_LEVELS[jobLevel()] : 'no job yet'}`, jobLevel() + (c.job ? 1 : 0), 10))
    body.append(el('h3', 'Pinned certificates'), el('p', 'Pin up to 3. They show on your /cv page and share card.', 'cc-muted'))
    if (!passed.length) body.append(el('p', 'Pass a course to update your CV. Complete a verified section for its certificate.', 'cc-muted'))
    const list = el('div', '', 'cr-pins')
    for (const id of passed) {
      const on = c.pins.includes(id)
      list.append(btn(`${on ? '✓ ' : ''}${SKILL_META[id].title}`, () => {
        if (on) c.pins = c.pins.filter((p) => p !== id); else if (c.pins.length < 3) c.pins = [...c.pins, id]; else { toast('Unpin one first (max 3).'); return }
        store(); onPins(); renderCareer(root, go, onPins, tab)
      }, 'cr-chip' + (on ? ' on' : '')))
    }
    body.append(list)
  } else if (tab === 'paths' && !careersOpen()) {
    body.append(el('h3', 'Careers in the city'), el('p', 'Careers and jobs open when you finish The Earning Map (on Campus): five short lessons on the real ways people earn in Web3, with your skills, your time, your money or by building, then one final check. It is open to you now.', 'cc-muted'), btn('Start The Earning Map', startEarningMap, 'cr-btn primary'))
  } else if (tab === 'paths') {
    body.append(evidencePanel(slotKey(),slotKey))
    body.append(el('h4','After your certificate'),el('p','Choose a relevant role, prepare a private work sample from these assignments, check the actual organisation’s official careers or grants page, and share only the evidence you choose. Never pay to apply or send secrets. No job or income is guaranteed.','cc-muted'))
    body.append(el('h3', 'Careers in the city'), el('p', 'Pick one. Do its task at the building once a day to rank up.', 'cc-muted'))
    const first = (txt: string) => (txt.match(/^[^.!?]+[.!?]/)?.[0] ?? txt)
    for (const t of TRACKS) {
      const n = c.track[t.id] ?? 0; const r = rankIdx(n)
      const card = el('details', '', 'cr-card')
      const done = c.trackDay[t.id] === day()
      const sum = el('summary'); const words = el('span', '', 'cr-sum-t'); words.append(el('strong', t.title), el('span', `${RANKS_LADDER[r]}${done ? ' · done today ✓' : ''}`, 'cr-sub'), el('span', t.topics, 'cr-topics')); sum.append(careerArt(t.id), words); card.append(sum)
      card.append(el('p', first(t.lesson), 'cr-say'))
      card.append(el('p', `Today: ${t.task.text} · +$10 once a day`, 'cr-task'))
      if (t.id === 'trading' && !tradingOpen()) { card.append(el('p', '🔒 Trading opens after the five Campus topics. Learn the map and the scams first.', 'cr-risk')); body.append(card); continue }
      const related: Record<string, [string, number]> = {
        jobs: ['Freelancing · First client', 10], content: ['Content · Distribution', 8],
        daos: ['Community · Public proof', 12], ai: ['AI agents · Responsible promotion', 12],
        grants: ['Grants · Proposal', 13], business: ['Position your offer', 4],
      }
      const link = related[t.id]
      if (link) card.append(selling(...link))
      if (__STUDIO_TITLE__ && t.task.kind === 'robot') card.append(btn('Open AI agent notice ›', () => go('panel:robot'), 'cr-btn primary'))
      else if (t.place) card.append(btn(`Walk to ${t.place} ›`, () => go(`place:${t.place}`), 'cr-btn primary'))
      const nextR = RANK_STEPS[r + 1]
      card.append(nextR != null ? bar(`Next rank: ${RANKS_LADDER[r + 1]}`, n, nextR) : el('p', `Top rank: ${RANKS_LADDER[r]}`, 'cc-muted'))
      const more = el('details', '', 'cr-more'); const ms = el('summary', 'More about this career'); more.append(ms, el('p', t.lesson), el('p', `Risk: ${t.risk}`, 'cr-risk'), el('p', DISCLAIMER, 'cc-muted')); card.append(more)
      if (t.courses.length) {
        const nextId = t.courses.find((id) => !s.skills[id]?.passed)
        const doneN = t.courses.filter((id) => s.skills[id]?.passed).length
        card.append(el('h4', `Lessons for this career · ${doneN}/${t.courses.length} passed`))
        for (const id of t.courses) card.append(lessonRow(id, !!s.skills[id]?.passed, id === nextId))
      }
      if (t.task.kind === 'course') card.append(careerReview(t))
      if (assignmentFor(t.id,0)) card.append(careerAssignment(t))
      body.append(card)
    }
  } else if (tab === 'weekly') {
    body.append(el('h3', `This week · ${c.week}`), el('p', 'Each challenge pays +$50 once a week. Nothing random.', 'cc-muted'))
    for (const w of weekly()) body.append(bar(`${w.text} · +$50`, c.weekCounts[w.id] ?? 0, w.count))
  } else {
    const job = JOBS.find((j) => j.id === c.job)
    if (!job && !careersOpen()) {
      body.append(el('p', 'Jobs open when you finish The Earning Map (on Campus), which is open to you now. Until then, every mission you pass on Campus pays +$' + COURSE_CASH + '.', 'cc-muted'), btn('Start The Earning Map', startEarningMap, 'cr-btn primary'))
    } else if (!job) {
      body.append(el('p', 'Pick a job. Each daily duty at a city building pays +$5 or more in-game, raises Reputation and levels you through 10 ranks.', 'cc-muted'))
      for (const j of JOBS) body.append(btn(j.title, () => { c.job = j.id; c.jobXp = 0; store(); post(`Started work as ${JOB_LEVELS[0]} ${j.title}.`); renderCareer(root, go, onPins, tab) }, 'cr-btn wide'))
    } else {
      if (c.dutyDay !== day()) { c.dutyDay = day(); c.duties = []; store() }
      body.append(el('h3', `${JOB_LEVELS[jobLevel()]} ${job.title}`), bar(`Level ${jobLevel() + 1} of 10`, c.jobXp % JOB_XP_PER_LEVEL, JOB_XP_PER_LEVEL), el('p', `Reputation ${s.reputation}`, 'cc-muted'), el('h3', 'Today\u2019s duties'))
      for (const d of job.duties) { const row = el('div', '', 'cr-duty' + (c.duties.includes(d.id) ? ' on' : '')); row.append(el('span', (c.duties.includes(d.id) ? '✓ ' : '') + d.text + ` · +$${5 + jobLevel()}`)); row.append(btn('Go ›', () => go(__STUDIO_TITLE__ && d.kind === 'robot' ? 'panel:robot' : `place:${d.place}`), 'cr-chip')); body.append(row) }
      body.append(el('p', 'Ladder: ' + JOB_LEVELS.join(' → '), 'cc-muted'))
      body.append(btn('Change job (keeps reputation)', () => { c.job = ''; c.jobXp = 0; store(); renderCareer(root, go, onPins, tab) }, 'cc-link'))
    }
  }
}

export function renderFeed(root: HTMLElement, go: (to: string) => void): void {
  const list = el('ol', '', 'cr-feed')
  for (const p of c.feed) {
    const li = el('li')
    const stamp = new Date(p.at)
    const time = el('time', stamp.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))
    if (Number.isFinite(stamp.valueOf())) time.dateTime = stamp.toISOString()
    li.append(time, el('p', p.text.replace(/^Live now: /i, 'Event: ')))
    if (p.go && !/^Live now: /i.test(p.text)) {
      li.append(btn(p.go.startsWith('place:') ? `Go to ${p.go.slice(6)} ›` : 'Open ›', () => go(p.go!), 'cr-feed-action'))
    }
    list.append(li)
  }
  if (!c.feed.length) list.append(el('li', 'Quiet so far. Pass a course, rank up or join an event.', 'empty'))
  root.replaceChildren(el('p', 'Recent lessons, milestones and city events.', 'cc-muted'), list)
}

/** Equipped plate frame id ('' when none), for the profile nameplate. */
export function equippedFrame(): string { return c.frame }
/** House rewards the player has unlocked, plus the former season-track pieces, which are always available. */
export function ownedHouseItems(): string[] {
  const always = SEASON.filter((r) => r.kind === 'house').map((r) => r.id)
  return [...new Set([...always, ...c.houseItems])]
}
