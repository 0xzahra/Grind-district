import { slotKey } from './state.ts'

export type StudioLearningPath = 'guided' | 'browse'
const chosen = new Map<string, StudioLearningPath>()
const key = () => slotKey() + '.studioLearningPath'

export function studioLearningPath(): StudioLearningPath | null {
  if (!__STUDIO_TITLE__) return null
  const name = key()
  const current = chosen.get(name)
  if (current) return current
  try {
    const value = localStorage.getItem(name)
    return value === 'guided' || value === 'browse' ? value : null
  } catch { return null }
}

export function chooseStudioLearningPath(path: StudioLearningPath): void {
  const name = key()
  chosen.set(name, path)
  try { localStorage.setItem(name, path) } catch { /* session only */ }
}
