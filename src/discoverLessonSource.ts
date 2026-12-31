// Carry only bounded public Discover campaign labels across the starter handoff.
// This does not collect analytics or change consent.
export function discoverLessonSource(search: string): string | null {
  const value = new URLSearchParams(search).get('src')
  return value && /^discover(?:-[a-z0-9._-]{1,15})?$/.test(value) ? value : null
}
