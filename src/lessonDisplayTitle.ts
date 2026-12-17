import { SKILL_META, type SkillId } from './logic.ts'

// A lesson can be reworded in the player without renaming previously earned certificates or activity labels.
export function lessonDisplayTitle(id: SkillId): string {
  return id === 'trilemma' ? 'Blockchain trilemma' : SKILL_META[id].title
}
