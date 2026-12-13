// Reuse a server-graded pass from the lesson's inline decisions.
import type { SkillId } from './logic.ts'

type Post = (op: 'cert-exam' | 'cert-grade', body: Record<string, unknown>) => Promise<{ ok: boolean; j: Record<string, unknown> }>
type Paper = { token: string; seconds: number; passMark: number; questions: Array<{ prompt: string; choices: string[] }> }

const held = new Map<string, { ticket: string; until: number }>()

/** A pass ticket already earned for this course in the last 25 minutes, if any. */
export const heldTicket = (course: SkillId): string | null => {
  const h = held.get(course)
  return h && h.until > Date.now() ? h.ticket : null
}

/** Reorder the player's actual choices for the shuffled server paper. Never infer an answer. */
export function lessonAnswers(questions: Paper['questions'], picks: readonly (number | null)[], paper: Paper['questions']): number[] | null {
  if (paper.length !== questions.length || picks.length !== questions.length) return null
  const answers: number[] = []
  const used = new Set<number>()
  for (const q of paper) {
    const index = questions.findIndex((item, i) => !used.has(i) && item.prompt === q.prompt)
    const pick = picks[index]
    if (index < 0 || pick == null) return null
    const choice = questions[index]!.choices[pick]
    if (choice === undefined || q.choices.filter((c) => c === choice).length !== 1) return null
    answers.push(q.choices.indexOf(choice))
    used.add(index)
  }
  return answers
}

export async function verifyLesson(course: SkillId, questions: Paper['questions'], picks: readonly (number | null)[], post: Post) {
  const paper = await post('cert-exam', { course })
  if (!paper.ok || typeof paper.j.token !== 'string' || !Array.isArray(paper.j.questions)) return false
  const answers = lessonAnswers(questions, picks, paper.j.questions)
  if (!answers) return false
  const grade = await post('cert-grade', { course, token: paper.j.token, answers })
  if (!grade.ok || !grade.j.passed || typeof grade.j.ticket !== 'string') return false
  rememberPass(course, grade.j.ticket)
  return true
}

export function rememberPass(course: SkillId, ticket: string) {
  held.set(course, { ticket, until: Date.now() + 25 * 60 * 1000 })
}
