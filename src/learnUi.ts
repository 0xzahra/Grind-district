// Courses home: unit path with progress rings, continue card, streak, XP/level header, certificate gallery.
import { lessonStreak, welcomeBack } from './lessonStreak.ts'
import { COURSES } from './courses.ts'
import { getSave } from './state.ts'
import { RANKS, SKILL_META, type SkillId } from './logic.ts'
import { openCertificate } from './certs.ts'
import { courseArt } from './courseArt.ts'
import { PATH_LESSONS, WORLDS, worldOpen, worldDone, lockReason, worldLockText, nextMission, worldOf, badges, scamShield } from './worlds.ts'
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

export function renderLearnHome(onCourse: (id: SkillId) => void, onBoard?: () => void, extra?: HTMLElement): HTMLElement {
  const s = getSave()
  const root = h('div', 'lx')
  const passed = (id: SkillId) => Boolean(s.skills[id]?.passed)
  // Count what is on the path: the old World 1 sorting check is off it, so it is not counted.
  const selling = () => {
    const key = h('button', 'lx-continue marketing-link')
    key.type = 'button'
    key.append(h('small', '', 'Life skills · Open anytime'), h('b', '', 'Marketing & Selling'),
      h('span', '', passed('marketing') ? '✓ On your CV · Review clips' : '14 clips · 5 min · Earn a certificate'))
    key.onclick = () => onCourse('marketing')
    return key
  }
  const onPath = PATH_LESSONS
  const done = onPath.filter(passed).length
  const rankI = RANKS.reduce((a, r, i) => (s.xp >= r.xp ? i : a), 0)
  const next = RANKS[rankI + 1]
  const cur = RANKS[rankI]
  const frac = next ? (s.xp - cur.xp) / (next.xp - cur.xp) : 1
  // Header: level, progress bar to the next rank, streak flame (muted amber, no glow). No XP numbers: reputation only.
  const head = h('div', 'lx-head')
  const lvl = h('div', 'lx-lvl'); lvl.append(ring(frac, 56, String(rankI + 1)))
  const meta = h('div', 'lx-meta')
  meta.append(h('b', '', `Level ${rankI + 1} · ${cur.label}`), h('small', '', next ? `Reputation ${s.reputation} · next rank ${next.label}` : `Reputation ${s.reputation} · top rank`))
  const bar = h('div', 'lx-bar'); const fill = h('i'); fill.style.width = `${Math.round(frac * 100)}%`; bar.append(fill); meta.append(bar)
  const streak = h('div', 'lx-streak'); streak.innerHTML = `<svg width="18" height="22" viewBox="0 0 18 22"><path d="M9 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="#c8894a"/></svg><b>${lessonStreak()}</b><small>day streak</small>`
  head.append(lvl, meta, streak)
  root.append(head)
  // Soft streak: missed days reset it quietly; a returning player gets one gentle line, once that day.
  const back = welcomeBack()
  if (back) root.append(h('p', 'lx-welcome', back))
  // Continue: the next playable mission in World order.
  const nextId = nextMission()
  const nextCourse = nextId ? COURSES.find((c) => c.id === nextId) : undefined
  if (nextCourse) {
    const w = worldOf(nextCourse.id)
    const card = h('button', 'lx-continue')
    card.append(h('small', '', `Your next certificate · ${w?.title ?? 'Campus'}`), h('b', '', SKILL_META[nextCourse.id].title), h('span', '', `On your CV in ${nextCourse.minutes} · ${nextCourse.questions.length} decisions · +5 reputation`))
    card.onclick = () => onCourse(nextCourse.id)
    root.append(card)
  }
  if (onBoard) {
    const lb = h('button', 'lx-board'); lb.type = 'button'
    lb.append(h('span', 'lx-board-ic', '🏆'), h('div', '', '')); lb.lastElementChild!.append(h('b', '', 'Lessons leaderboard'), h('small', '', 'Weekly top 3 win in-game cash'))
    lb.append(h('span', 'lx-chev'))
    lb.onclick = onBoard
    root.append(lb)
  }
  const earned = badges()
  root.append(h('p', 'lx-sub', `Your topics · ${done}/${onPath.length} missions · ${earned.length ? `Badges: ${earned.join(', ')}` : 'no badges yet'}`))
  for (const w of WORLDS) {
    const ids = [...w.missions, ...(w.boss ? [w.boss] : [])]
    const got = ids.filter(passed).length
    const open = worldOpen(w.n)
    // Each world folds under its header so Campus is not one long scroll: a finished world closes with a tick,
    // the world you are on opens, locked ones stay shut. Tap a header to open or close it.
    const done = worldDone(w.n)
    const unit = h('details', `lx-unit lx-world${open ? '' : ' locked'}${done && w.n < 6 ? ' won' : ''}`) as HTMLDetailsElement
    const hasNext = [...ids, ...(w.extra?.missions ?? [])].includes(nextId as SkillId)
    unit.open = open && (hasNext || !done)
    const sum = h('summary', 'lx-unit-sum')
    const uh = h('div', 'lx-unit-h'); uh.append(ring(got / ids.length, 40, done ? '✓' : `${got}/${ids.length}`))
    const ut = h('div'); ut.append(h('small', '', `${open ? (done ? '✓ done' : 'Topic') : `🔒 ${worldLockText(w.n)}`}${open || !done ? '' : ' · ✓ done'}`), h('b', '', w.title), h('small', 'lx-badge', w.n < 6 ? `${done ? '🏅' : '◇'} Reward: ${w.reward} · ${w.unlocks}` : `${open ? '' : '🔒 '}The open city: ${w.unlocks}`))
    uh.append(ut, h('span', 'lx-chev')); sum.append(uh); unit.append(sum)
    const grid = h('div', 'lx-grid')
    const addCard = (id: SkillId, boss = false, target = grid) => {
      const c = COURSES.find((x) => x.id === id); if (!c) return
      const ok = passed(id), lock = lockReason(id), isNext = id === nextId
      const card = h('button', `lx-card${ok ? ' done' : ''}${isNext ? ' next' : ''}${lock ? ' locked' : ''}${boss ? ' boss' : ''}`)
      card.type = 'button'
      const body = h('div', 'lx-card-b')
      const pb = h('div', 'lx-bar'); const pf = h('i'); pf.style.width = `${ok ? 100 : isNext ? 8 : 0}%`; pb.append(pf)
      // The world's header says why a locked world is shut, so its cards only show 🔒 and what each lesson holds.
      const level = boss ? `Final check${ok ? ' · ✓ Passed' : ''}` : ok ? '✓ Done' : lock ? '🔒' : isNext ? 'Up next' : ''
      if (level) body.append(h('small', 'lx-level', level))
      body.append(h('b', '', SKILL_META[id].title), h('span', 'lx-count', lock && open ? lock : `${c.questions.length} decisions · ${c.minutes}`), pb)
      card.append(courseArt(id), body)
      card.onclick = () => { if (!lock) onCourse(id) }
      target.append(card)
    }
    w.missions.forEach((id) => addCard(id))
    if (w.boss) addCard(w.boss, true)
    unit.append(grid)
    if (w.extra) { unit.append(h('p', 'lx-sub', `${w.extra.title}${w.extra.needsShield && !scamShield() ? ' · 🔒 earn Scam Shield' : w.extra.needsShield ? '' : ' · optional'}`)); const g2 = h('div', 'lx-grid'); unit.append(g2); w.extra.missions.forEach((id) => addCard(id, false, g2)) }
    if (w.n === 5) unit.append(earningMap(onCourse, selling()))
    if (w.n === 6) unit.append(selling())
    root.append(unit)
  }
  // Extra lessons (lifeLessons.ts): life skills after the worlds, folded like a world.
  if (extra) {
    const unit = h('details', 'lx-unit lx-world lx-life') as HTMLDetailsElement
    const sum = h('summary', 'lx-unit-sum'); const uh = h('div', 'lx-unit-h'); const ut = h('div')
    ut.append(h('small', '', 'Extra lessons · free'), h('b', '', 'Life skills'), h('small', 'lx-badge', 'Career, habits, mind, people and speaking · reputation'))
    uh.append(h('span', 'xl-ico big', '🌱'), ut, h('span', 'lx-chev')); sum.append(uh); unit.append(sum, selling(), extra)
    root.append(unit)
  }
  // Certificates gallery
  root.append(h('p', 'lx-sub', 'Certificates'))
  const gal = h('div', 'lx-certs')
  const got = COURSES.filter((c) => passed(c.id))
  if (!got.length) gal.append(h('p', 'muted', 'Your first certificate lands here, and on your CV, the moment you pass a lesson.'))
  for (const c of got) {
    const card = h('button', 'lx-cert'); card.append(h('small', '', 'Certificate'), h('b', '', SKILL_META[c.id].title))
    card.onclick = () => void openCertificate(c.id)
    gal.append(card)
  }
  root.append(gal)
  return root
}
