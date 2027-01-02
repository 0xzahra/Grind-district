// "Next step" for the HUD and the Career sheet: one plain sentence telling a player what to do now.
import { getSave, slotKey } from './state.ts'
import { COURSE_CASH } from './logic.ts'
import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import { careersOpen, nextMission, worldOf, PATH_LESSONS } from './worlds.ts'
import { getCareer } from './career.ts'
import { JOBS } from './careerData.ts'
import { scamInboxReady } from './scamInboxPractice.ts'

export type Step = { text: string; sub: string; go: string }

export function nextStep(): Step {
  const s = getSave()
  const passed = PATH_LESSONS.filter((id) => s.skills[id]?.passed)
  // The same first action leads to Campus from the HUD and the Career sheet.
  if (!passed.length) return { text: 'Start your first lesson', sub: 'Campus · How the internet works', go: 'mentor' }
  const seen = (k: string) => { try { return !!localStorage.getItem(slotKey() + '.' + k) } catch { return true } }
  // Only for a new player: someone with several courses on another device (no flag here) is past this.
  if (passed.length < 2 && !seen('cvSeen')) return { text: 'See your course on your CV', sub: 'Profile · see your first lesson pass', go: 'panel:profile' }
  // Reconnect tomorrow's existing case files to the HUD, without adding quests, money or XP.
  if (s.skills.internet?.passed && scamInboxReady()) return { text: 'Investigate today’s Scam Inbox cases', sub: 'A follow-up case is now open · play-money practice', go: 'practice:scamInbox' }
  const c = getCareer()
  const job = JOBS.find((j) => j.id === c.job)
  const mission = nextMission()
  if (!job && !careersOpen() && mission) { const w = worldOf(mission); return { text: `Next mission: ${lessonDisplayTitle(mission)}`, sub: `${w?.title ?? 'Campus'} · +$${COURSE_CASH}`, go: `course:${mission}` } }
  if (!job) return { text: 'Pick your first job', sub: 'Each daily duty pays +$5 or more in-game', go: 'career:jobs' }
  const today = new Date().toISOString().slice(0, 10)
  const done = c.dutyDay === today ? c.duties : []
  const duty = job.duties.find((d) => !done.includes(d.id))
  if (duty) return { text: `Today: ${duty.text}`, sub: `${job.title} · ${duty.place} · pays in-game $`, go: `place:${duty.place}` }
  const course = mission
  if (course) return { text: `Next lesson: ${lessonDisplayTitle(course)}`, sub: `Adds a lesson pass to your CV · +$${COURSE_CASH}`, go: `course:${course}` }
  return { text: 'Climb the weekly challenges', sub: 'Each weekly challenge pays +$50 in-game', go: 'career:weekly' }
}
