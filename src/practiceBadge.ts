import './practiceBadge.css'

/** Labels an existing Playground shell without changing the exercise it hosts. */
export function practiceBadge() {
  const badge = document.createElement('span')
  badge.className = 'gd-practice-badge'
  badge.textContent = 'Practice only · Play money'
  return badge
}
