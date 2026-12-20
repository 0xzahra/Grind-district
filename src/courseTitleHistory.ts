// Older saves and certificate URLs use the title that was current when they were written.
// Keep aliases course-specific and read-only; new display names never rewrite a credential.
const oldTrilemma = 'The trilemma tightrope'

export function courseTitles(course: string, current: string): string[] {
  if (course === 'building' && current !== 'Building') return [current, 'Building']
  return course === 'trilemma' ? [current, oldTrilemma] : [current]
}

export function isCoursePassLabel(course: string, current: string, label: unknown): boolean {
  return courseTitles(course,current).some(title => label === `Passed ${title}`)
}
