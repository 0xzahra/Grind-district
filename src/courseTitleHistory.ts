// Older saves and certificate URLs use the title that was current when they were written.
// Keep aliases course-specific and read-only; new display names never rewrite a credential.
const oldTrilemma = 'The trilemma tightrope'

export function courseTitles(course: string, current: string): string[] {
  return course === 'trilemma' ? [current, oldTrilemma] : [current]
}

export function isCoursePassLabel(course: string, current: string, label: unknown): boolean {
  return label === `Passed ${current}` || (course === 'trilemma' && label === `Passed ${oldTrilemma}`)
}
