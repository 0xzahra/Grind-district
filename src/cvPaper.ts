// The CV is a read-only Campus record. Course-level certificates remain individual; programme and
// topic completion are a summary of the existing Campus rules, not new credentials.
import { SKILL_META, SKILL_ORDER, type SkillId } from './logic.ts'
import { isCoursePassLabel } from './courseTitleHistory.ts'
import { getSave, isAccountBound } from './state.ts'
import { getCareer, jobLevel } from './career.ts'
import { JOBS, JOB_LEVELS, TRACKS } from './careerData.ts'
import { courseById } from './courses.ts'
import { WORLDS, type World } from './worlds.ts'
import { missingSectionLessons } from './campusSections.ts'
import './cvProof.css'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e }
const month = (ts: number) => new Date(ts).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' })
const count = (n: number, label: string) => `${n} ${label}${n === 1 ? '' : 's'}`
const MODULE_SKILL: Record<number, string> = { 1: 'Internet and Web3 fundamentals', 2: 'Scam and fraud awareness', 3: 'Blockchain fundamentals', 4: 'Blockchain layers and use cases', 5: 'Web3 career planning', 6: 'Practice-market literacy and risk sizing' }

const progressFor = (world: World, passed: Set<SkillId>) => {
  const required = [...world.missions, ...(world.boss ? [world.boss] : [])]
  const requiredPassed = required.filter((id) => passed.has(id))
  const optionalPassed = (world.extra?.missions ?? []).filter((id) => passed.has(id))
  return { world, complete: requiredPassed.length === required.length, requiredCount: required.length, requiredPassed, optionalPassed, evidence: [...requiredPassed, ...optionalPassed] }
}

export function renderCvPaper(openCertificate?: (id: SkillId) => void, openSection?: (id: string) => void): HTMLElement {
  const s = getSave(), c = getCareer(), bound = isAccountBound()
  const passed = SKILL_ORDER.filter((id) => s.skills[id]?.passed)
  const passedSet = new Set(passed)
  const topics = WORLDS.map((w) => progressFor(w, passedSet))
  const foundations = topics.filter(({ world }) => world.n < 6)
  const foundationsDone = foundations.filter(({ complete }) => complete)
  const topicDone = topics.filter(({ complete }) => complete)
  const topicsInProgress = topics.filter(({ complete, evidence }) => !complete && evidence.length)
  const specialist = passed.filter((id) => parseInt(courseById(id)?.minutes ?? '0', 10) >= 5)
  const passedAt = (id: SkillId) => s.activities.find((a) => a.kind === 'skill' && isCoursePassLabel(id, SKILL_META[id].title, a.label))?.at
  const job = JOBS.find((j) => j.id === c.job)
  const tracks = TRACKS.filter((t) => t.courses.some((id) => specialist.includes(id)))

  const page = el('div', 'cv-paper')
  const head = el('div', 'cv-head')
  head.append(el('div', 'cv-source', bound ? 'Grind District · Campus record' : 'Grind District · Guest record'),
    el('div', 'cv-name', s.name || 'Player'), el('div', 'cv-role', job ? 'Practice focus: ' + job.title : 'Web3 learning record'))
  head.append(el('div', 'cv-contact', [bound && s.username ? `@${s.username}` : '', 'grinddistrict.app'].filter(Boolean).join('   ·   ')))
  page.append(head)
  const section = (name: string) => { const sec = el('section', 'cv-sec'); sec.append(el('h3', 'cv-h', name)); page.append(sec); return sec }
  const item = (sec: HTMLElement, name: string, where: string, when: string, lines: string[] = []) => {
    const row = el('div', 'cv-item')
    const top = el('div', 'cv-item-top')
    top.append(el('strong', '', name))
    if (when) top.append(el('span', 'cv-when', when))
    row.append(top)
    if (where) row.append(el('em', '', where))
    if (lines.length) { const ul = el('ul'); for (const line of lines) ul.append(el('li', '', line)); row.append(ul) }
    sec.append(row)
    return row
  }
  const edu = section('Campus learning')
  edu.dataset.sec = 'edu' // nftAccess.ts places already-verified on-chain credentials here
  const foundationStatus = foundationsDone.length === foundations.length ? 'Completed' : foundations.some(({ evidence }) => evidence.length) ? 'In progress' : 'Not started'
  const source = bound ? 'Grind District Campus' : 'Grind District Campus · saved on this device'
  const summary = item(edu, 'Web3 Foundations Programme', source, foundationStatus)
  summary.dataset.cvProgramme = foundationStatus.toLowerCase().replaceAll(' ', '-')
  summary.append(el('p', 'cv-p cv-progress', `${foundationsDone.length} of ${foundations.length} foundation topics completed`))
  if (passed.length === 1) summary.append(el('p', 'cv-p cv-first-pass', `Lesson passed: ${SKILL_META[passed[0]!].title}`))

  if (topicDone.length) {
    const block = el('div', 'cv-topic-group')
    block.dataset.cvTopics = 'completed'
    block.append(el('h4', 'cv-subhead', 'Completed Campus topics'))
    const list = el('ul', 'cv-topic-list')
    for (const { world } of topicDone) {
      const row = el('li')
      row.append(el('strong', '', world.title))
      const id = 'section-' + world.n
      if (openSection && !missingSectionLessons(id,s.skills)?.length) {
        const crt = el('button','cv-evidence-open','Section certificate'); crt.type='button'; crt.onclick=()=>openSection(id); row.append(crt)
      }
      if (world.badge) row.append(el('span', 'cv-topic-note', world.badge + ' badge'))
      list.append(row)
    }
    block.append(list)
    edu.append(block)
  }
  if (topicsInProgress.length) {
    const block = el('div', 'cv-topic-group')
    block.dataset.cvTopics = 'in-progress'
    block.append(el('h4', 'cv-subhead', 'Topics in progress'))
    const list = el('ul', 'cv-topic-list')
    for (const { world, requiredCount, requiredPassed, optionalPassed } of topicsInProgress) {
      const row = el('li')
      row.append(el('strong', '', world.title), el('span', 'cv-topic-note',
        `${requiredPassed.length}/${requiredCount} required passed${optionalPassed.length ? ` · ${optionalPassed.length} optional passed` : ''}`))
      list.append(row)
    }
    block.append(list)
    edu.append(block)
  }

  if (job || tracks.length) {
    const exp = section('Simulated roles and practice')
    if (job) item(exp, `${JOB_LEVELS[jobLevel()]} ${job.title}`, 'Grind District · simulated role', 'Present', job.duties.map((d) => d.text))
    if (tracks.length) item(exp, 'Practice areas explored', 'Grind District Campus', '', [tracks.map((t) => t.title).join(' · ')])
  }

  const covered = new Set(topicDone.flatMap(({ requiredPassed }) => requiredPassed))
  const tags = [...new Set([
    ...topicDone.map(({ world }) => MODULE_SKILL[world.n] ?? world.title),
    ...passed.filter((id) => !covered.has(id)).map((id) => SKILL_META[id].cv.includes(' — ') ? SKILL_META[id].cv.split(' — ')[0]! : SKILL_META[id].title),
  ])].slice(0, 6)
  if (tags.length) {
    const list = el('div', 'cv-skills')
    for (const tag of tags) list.append(el('span', 'cv-chip', tag))
    section('Skills practised').append(list)
  }

  if (passed.length) {
    const evidence = el('details', 'cv-evidence')
    const toggle = el('summary', '', 'Lesson evidence')
    toggle.append(el('span', 'cv-evidence-count', count(passed.length, 'lesson')))
    evidence.append(toggle, el('p', 'cv-p cv-evidence-help', openCertificate
      ? 'Select a lesson to open its own certificate. Leave this section open to include lesson details in your PDF.'
      : 'Individual lesson passes, grouped by Campus topic.'))
    const groups = topics.map(({ world, evidence: ids }) => ({ name: world.title, ids }))
    const grouped = new Set(groups.flatMap(({ ids }) => ids))
    groups.push({ name: 'Other Campus learning', ids: passed.filter((id) => !grouped.has(id)) })
    for (const { name, ids } of groups) {
      if (!ids.length) continue
      const group = el('div', 'cv-evidence-group')
      group.append(el('h4', 'cv-subhead', name))
      for (const id of ids) {
        const row = el('div', 'cv-item cv-evidence-item')
        row.dataset.course = id
        const top = el('div', 'cv-item-top')
        const label = SKILL_META[id].title
        if (openCertificate) {
          const open = el('button', 'cv-evidence-open', label)
          open.type = 'button'
          open.setAttribute('aria-label', `Open certificate: ${label}`)
          open.addEventListener('click', () => openCertificate(id))
          top.append(open)
        } else top.append(el('strong', '', label))
        const at = passedAt(id)
        if (at) top.append(el('span', 'cv-when', month(at)))
        row.append(top, el('div', 'cv-evidence-skill', SKILL_META[id].cv))
        group.append(row)
      }
      evidence.append(group)
    }
    page.append(evidence)
  }
  page.append(el('div', 'cv-foot', `Grind District Campus · grinddistrict.app · ${month(Date.now())}. Programme and topic completion are learning records, not separate certificates or accreditation. Practice roles are not employment. A verification link applies only to its specific certificate.`))
  return page
}

/** Print the compact CV; open Lesson evidence first to add the individual passes. */
export function printCv(page: HTMLElement): void {
  document.getElementById('print-cv')?.remove()
  const copy = page.cloneNode(true) as HTMLElement
  const evidence = copy.querySelector<HTMLDetailsElement>('.cv-evidence')
  if (evidence && !evidence.open) evidence.remove()
  const box = el('div'); box.id = 'print-cv'; box.append(copy)
  document.body.append(box); document.body.classList.add('printing-cv')
  const done = () => { box.remove(); document.body.classList.remove('printing-cv'); window.removeEventListener('afterprint', done) }
  window.addEventListener('afterprint', done)
  window.setTimeout(() => window.print(), 50)
}
