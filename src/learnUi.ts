import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import './campusHome.css'
import { campusTradingReference } from './academyReference.ts'
// Courses home: unit path with progress rings, continue card, streak, rank header, certificate gallery.
import { lessonStreak, welcomeBack } from './lessonStreak.ts'
import { COURSES } from './courses.ts'
import { getSave } from './state.ts'
import { RANKS, SKILL_META, type SkillId } from './logic.ts'
import { openSectionCertificate } from './sectionCertificate.ts'
import { campusTopics, campusTopicLessons, sectionCredentials, missingSectionLessons } from './campusSections.ts'
import { courseArt } from './courseArt.ts'
import { PATH_LESSONS, worldOpen, lockReason, worldLockText, nextMission, badges, scamShield } from './worlds.ts'
import { EARNING_MAP, EARNING_WARNING } from './worldCourses.ts'

/** World 5's browsable Earning Map: four groups, each branch expands to its list. */
function earningMap(onCourse: (id: SkillId) => void, link: HTMLElement): HTMLElement {
  const box = h('details', 'lx-map')
  box.append(h('summary', '', '🗺️ Open the Earning Map · Money · Skills · Time · Builder'))
  box.append(link)
  for (const g of EARNING_MAP) {
    const grp = h('details', 'lx-map-g'); grp.append(h('summary', '', `${g.group} — ${g.note}`))
    for (const [name, items] of g.branches) {
      const br = h('details', 'lx-map-b'); br.append(h('summary', '', `${name} · ${items.length}`))
      const ul = h('ul'); for (const it of items) ul.append(h('li', '', it)); br.append(ul); grp.append(br)
    }
    const routes: Record<string,[SkillId,string]> = {
      Money: ['moneyPaths','Compare fees and downside with a practice budget.'],
      Skills: ['web2Skill','Turn a degree project into a portfolio sample.'],
      Time: ['timePaths','Check eligibility, payout and hours before entering.'],
      Builder: ['builderPaths','Test a campus problem with three classmates.'],
    }
    const [id, task] = routes[g.group]!
    grp.append(h('p', '', task))
    if (!lockReason(id)) {
      const start = h('button','ghost', SKILL_META[id].title + ' →')
      start.onclick = () => onCourse(id)
      grp.append(start)
    }
    box.append(grp)
  }
  box.append(h('p', 'lx-map-warn', `⚠️ ${EARNING_WARNING}`))
  return box
}

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n
}

export function ring(frac: number, size = 44, label = ''): HTMLElement {
  const r = size / 2 - 4, c = 2 * Math.PI * r
  const w = h('div', 'lx-ring')
  w.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="4"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#d8b46a" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(1, frac)))}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><span>${label}</span>`
  return w
}

export function renderLearnHome(onCourse: (id: SkillId) => void, onBoard?: () => void, extra?: HTMLElement, onChallenge?: () => void, onChartLab?: () => void): HTMLElement {
  const s = getSave()
  const root = h('div', 'lx')
  const passed = (id: SkillId) => Boolean(s.skills[id]?.passed)
  // Count what is on the path: the old World 1 sorting check is off it, so it is not counted.
  const selling = () => {
    const key = h('button', 'lx-continue marketing-link')
    key.type = 'button'
    key.append(h('small', '', 'Life skills · Open anytime'), h('b', '', 'Marketing & Selling'),
      h('span', '', passed('marketing') ? '✓ On your CV · Review clips' : '14 clips · 5 min · Adds to your CV'))
    key.onclick = () => onCourse('marketing')
    return key
  }
  const onPath = PATH_LESSONS
  const done = onPath.filter(passed).length
  const rankI = RANKS.reduce((a, r, i) => (s.xp >= r.xp ? i : a), 0)
  const next = RANKS[rankI + 1]
  const cur = RANKS[rankI]
  const frac = next ? (s.xp - cur.xp) / (next.xp - cur.xp) : 1
  // Feature the next playable course once. The topic grid below still lists
  // every other course, including locked and completed ones.
  const nextId = nextMission()
  const nextCourse = nextId ? COURSES.find((c) => c.id === nextId) : undefined
  if (nextCourse) {
    const card = h('button', 'lx-continue lx-feature')
    card.type = 'button'
    const title = lessonDisplayTitle(nextCourse.id)
    const label = h('span', 'lx-feature-copy')
    label.append(h('small', '', done ? 'Next lesson' : 'First lesson'),
      h('b', '', title), h('span', 'lx-time', nextCourse.minutes + ' · ' + nextCourse.questions.length + ' decisions'),
      h('span', 'lx-start', 'Start lesson'))
    card.append(label, courseArt(nextCourse.id, 'lx-medallion'))
    card.onclick = () => onCourse(nextCourse.id)
    root.append(card)
  }
  // Soft streak: missed days reset it quietly; a returning player gets one gentle line, once that day.
  const back = welcomeBack()
  if (back) root.append(h('p', 'lx-welcome', back))
  const head = h('div', 'lx-head')
  const meta = h('div', 'lx-meta')
  meta.append(h('b', '', 'Level ' + (rankI + 1) + ' · ' + cur.label),
    h('small', '', 'Reputation ' + s.reputation + (next ? ' · Next: ' + next.label : ' · Top rank')))
  const streak = h('div', 'lx-streak')
  streak.append(h('b', '', String(lessonStreak())), h('small', '', 'day streak'))
  head.append(ring(frac, 36, String(rankI + 1)), meta, streak)
  root.append(head)
  if (onBoard || onChallenge) {
    const shortcuts = h('div', 'lx-shortcuts')
    const link = (action: () => void, cls: string, title: string, detail: string) => {
      const key = h('button', cls)
      key.type = 'button'
      key.append(h('b', '', title), h('small', '', detail))
      key.onclick = action
      shortcuts.append(key)
    }
    if (onChallenge) link(onChallenge, 'st-event', 'Campus Challenge', '4 decisions')
    if (onBoard) link(onBoard, 'lx-board', 'Leaderboard', 'Weekly & all-time')
    root.append(shortcuts)
  }
  const path = h('div', 'lx-path-heading')
  path.append(h('h3', '', 'Your path'), h('span', '', done + ' / ' + onPath.length + ' passed'))
  root.append(path)
  const earned = badges()
  if (earned.length) root.append(h('p', 'lx-sub', 'Badges: ' + earned.join(', ')))
  for (const w of campusTopics) {
    const ids = campusTopicLessons(w, true)
    const got = ids.filter(passed).length
    const open = w.n === 6 || worldOpen(w.n)
    // Each world folds under its header so Campus is not one long scroll: a finished world closes with a tick,
    // the world you are on opens, locked ones stay shut. Tap a header to open or close it.
    const done = ids.every(passed)
    const unit = h('details', `lx-unit lx-world${open ? '' : ' locked'}${done && w.n < 6 ? ' won' : ''}`) as HTMLDetailsElement
    const hasNext = campusTopicLessons(w).includes(nextId as SkillId)
    unit.open = open && hasNext
    const sum = h('summary', 'lx-unit-sum')
    const uh = h('div', 'lx-unit-h'); uh.append(ring(got / ids.length, 36, done ? '✓' : `${got}/${ids.length}`))
    const ut = h('div')
    const detail = !open ? worldLockText(w.n) : w.summary
    ut.append(h('b', '', w.title), h('small', 'lx-badge', detail))
    uh.append(ut, h('span', 'lx-chev')); sum.append(uh); unit.append(sum)
    const addCard = (id: SkillId, boss: boolean, target: HTMLElement) => {
      const c = COURSES.find((x) => x.id === id); if (!c) return
      if (id === nextCourse?.id) return
      const ok = passed(id), lock = lockReason(id)
      const card = h('button', `lx-card${ok ? ' done' : ''}${lock ? ' locked' : ''}${boss ? ' boss' : ''}`)
      card.type = 'button'
      const body = h('div', 'lx-card-b')
      if (lock) card.disabled = true
      // A world header explains its lock. For an open world, show any remaining requirement on the card.
      const level = boss ? `Final check${ok ? ' · ✓ Passed' : ''}` : ok ? '✓ Done' : ''
      if (level) body.append(h('small', 'lx-level' + (ok ? ' lx-pass' : ''), level))
      body.append(h('b', '', lessonDisplayTitle(id)), h('span', 'lx-count', lock && open && w.n !== 6 ? lock : c.minutes + ' · ' + c.questions.length + ' decisions'))
      card.append(courseArt(id), body)
      card.onclick = () => { if (!lock) onCourse(id) }
      target.append(card)
    }
    if (w.n === 6) unit.append(campusTradingReference(onCourse, onChartLab))
    for (const g of w.groups) {
      if (g.title) unit.append(h('h4', 'lx-sub lx-group-title', g.title + (g.note === 'optional' ? ' · optional' : '')))
      if (g.note === 'trading' && !worldOpen(6)) unit.append(h('p', 'lx-group-note', worldLockText(6)))
      if (g.note === 'shield' && !scamShield()) unit.append(h('p', 'lx-group-note', 'Earn the Scam Shield badge to unlock'))
      const grid = h('div', 'lx-grid')
      g.missions.forEach(id => addCard(id, false, grid))
      if (g.boss) addCard(g.boss, true, grid)
      unit.append(grid)
    }
    if (w.careerMap) unit.append(earningMap(onCourse, selling()))
    root.append(unit)
  }
  // Extra lessons (lifeLessons.ts): life skills after the worlds, folded like a world.
  if (extra) {
    const unit = h('details', 'lx-unit lx-world lx-life') as HTMLDetailsElement
    const sum = h('summary', 'lx-unit-sum'); const uh = h('div', 'lx-unit-h'); const ut = h('div')
    ut.append(h('small', '', 'Extra lessons · free'), h('b', '', 'Life skills'), h('small', 'lx-badge', 'Watch short videos · practise · earn reputation'))
    uh.append(h('span', 'xl-ico big', '🌱'), ut, h('span', 'lx-chev')); sum.append(uh); unit.append(sum, selling(), extra)
    root.append(unit)
  }
  // Certificates gallery
  root.append(h('p', 'lx-sub', 'Certificates'))
  const gal = h('div', 'lx-certs')
  const got = sectionCredentials.filter((c) => missingSectionLessons(c.id, s.skills)?.length === 0)
  if (!got.length) gal.append(h('p', 'muted', 'Complete every required lesson and the final check, if there is one, to earn a section certificate. Each passed lesson still adds to your CV.'))
  for (const c of got) {
    const card = h('button', 'lx-cert'); card.type = 'button'; card.append(h('small', '', 'Section certificate'), h('b', '', c.title))
    card.onclick = () => void openSectionCertificate(c.id)
    gal.append(card)
  }
  root.append(gal)
  return root
}
