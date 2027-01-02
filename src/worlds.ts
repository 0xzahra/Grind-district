// Campus as six gamified Worlds (Zahra's outline). Each World has missions, a final check and a reward.
// Old course ids are reused as missions, so saves that passed them stay valid; new missions were appended
// to SKILL_ORDER. Rewards and unlocks are derived from passed courses (nothing new is stored in the save).
// Everyone starts at World 1: the Homie/Normie placement is only a label now.
import { getSave } from './state.ts'
import { studioLearningPath } from './studioLearningPath.ts'
import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import { SKILL_ORDER, type SkillId } from './logic.ts'

import { WORLDS, campusTopics, campusTopicLessons, type World } from './campusSections.ts'
export { WORLDS, type World } from './campusSections.ts'

/** The lessons on the Campus path: every course except the old World 1 sorting check, which is off the path. One
 *  count everywhere a player sees "N of M lessons" (Campus, Career, the leaderboard and the needs card). */
export const PATH_LESSONS: SkillId[] = SKILL_ORDER.filter((id) => id !== 'w1Boss' && id !== 'marketing' && id !== 'solCheck')
const passed = (id: SkillId) => Boolean(getSave().skills[id]?.passed)

/** A World is done when its final check is passed (World 1: when its three missions are passed). */
export function worldDone(n: number): boolean {
  const w = WORLDS[n - 1]
  if (!w) return false
  return w.boss ? passed(w.boss) : w.missions.every(passed)
}
/** Core topics follow the displayed path; Scam Safety is available early. A World where an old save already passed a course stays open, so nothing earned is hidden. */
export function worldOpen(n: number): boolean {
  const w = WORLDS[n - 1]
  if (!w) return false
  if ([...w.missions, ...(w.boss ? [w.boss] : []), ...(w.extra?.missions ?? [])].some(passed)) return true
  const prerequisites: Record<number, number[]> = {1: [], 7: [1], 2: [1], 3: [1, 7, 2], 4: [3], 5: [4], 6: [1, 7, 2, 3, 4, 5]}
  return (prerequisites[n] ?? []).every(worldDone)
}
export const scamShield = () => worldDone(2)
/** Careers (jobs and career paths) open with the Pathfinder badge; a job taken before this update is kept. */
export const careersOpen = () => worldDone(5)
export const tradingOpen = () => worldOpen(6)

export function worldOf(id: SkillId): World | undefined { return WORLDS.find((w) => w.missions.includes(id) || w.boss === id || w.extra?.missions.includes(id)) }
/** Plain-words reason a topic is shut: names the topic to finish first, never a number. */
export function worldLockText(n: number): string {
  const prerequisites: Record<number, number[]> = {7: [1], 2: [1], 3: [1,7,2], 4: [3], 5: [4], 6: [1,7,2,3,4,5]}
  const next = (prerequisites[n] ?? []).find(x => !worldDone(x))
  return next ? 'Finish ' + WORLDS[next-1]!.title + ' to open' : 'Finish the topic before it opens'
}

/** Why a mission is locked, or '' when it can be played. Passed missions can always be reviewed. */
export function lockReason(id: SkillId): string {
  if (passed(id)) return ''
  const w = worldOf(id)
  if (!w) return ''
  const openReference = w.n === 6 && w.extra?.missions.includes(id)
  if (!openReference && !worldOpen(w.n)) return worldLockText(w.n)
  if (w.extra?.needsShield && w.extra.missions.includes(id) && !scamShield()) return 'Earn the Scam Shield badge to unlock'
  if (w.boss === id && !w.missions.every(passed)) return 'Unlocks once this topic\'s missions are on your CV'
  return ''
}
/** Play order: every World's missions, then its final check, then its extra missions. */
export const WORLD_ORDER: SkillId[] = [...new Set(campusTopics.flatMap(t => campusTopicLessons(t)))].filter(id => id !== 'solCheck')
// Foundations lead the guided trading path without changing the certificate's
// required lesson IDs. Advanced deep dives remain optional.
export const GUIDED_ORDER = campusTopics.flatMap(t => t.n === 6
  ? t.groups.filter(g => g.note === 'trading' || g.title === 'Start with the market, candles and risk').flatMap(g => [...g.missions, ...(g.boss ? [g.boss] : [])])
  : campusTopicLessons(t, true))
const guidedMain = GUIDED_ORDER
export function campusLockReason(id: SkillId): string {
  const path = studioLearningPath()
  if (path === 'browse' || passed(id)) return ''
  if (path === 'guided') {
    const world = worldOf(id)
    if (world) {
      const index = guidedMain.indexOf(id)
      const earlier = index >= 0 ? guidedMain.slice(0, index)
        : world.n === 7 ? [...WORLDS[0]!.missions, ...world.missions.slice(0, world.missions.indexOf(id))]
        : guidedMain.slice(0, guidedMain.lastIndexOf(world.boss ?? world.missions.at(-1)!) + 1)
      const first = earlier.find(previous => !passed(previous))
      if (first) return 'Finish ' + lessonDisplayTitle(first) + ' first'
      return ''
    }
  }
  return lockReason(id)
}

/** Next mission on the main path (extras are optional and never block the next World). */
export function nextMission(): SkillId | undefined {
  const main = guidedMain
  return main.find((id) => !passed(id) && !campusLockReason(id)) ?? WORLD_ORDER.find((id) => !passed(id) && !campusLockReason(id))
}
export function badges(): string[] { return WORLDS.filter((w) => w.n < 6 && worldDone(w.n)).map((w) => w.badge || w.reward) }
