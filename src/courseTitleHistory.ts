// Older saves and certificate URLs use the title that was current when they were written.
// Aliases are course-specific and read-only: new display names do not rewrite earned credentials.
const earlier: Record<string, string> = {
  trilemma: 'The trilemma tightrope',
  apps: 'Run a tiny town: Web3 apps',
  agents: 'Agents',
  building: 'Building',
}

export function courseTitles(course: string, current: string): string[] {
  const former = earlier[course]
  return former && former !== current ? [current, former] : [current]
}

export function isCoursePassLabel(course: string, current: string, label: unknown): boolean {
  return courseTitles(course, current).some(title => label === `Passed ${title}`)
}
