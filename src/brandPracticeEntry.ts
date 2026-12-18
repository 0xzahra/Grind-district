/** Optional, not assessed; no account lookup or publication when opened. */
export function brandPracticeEntry(pause?: () => void) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'gd-brand-entry'
  button.textContent = 'Practise your profile'
  button.onclick = async () => {
    if (button.disabled) return
    pause?.()
    button.disabled = true
    try {
      const { openBrandDesk } = await import('./brandPractice.ts')
      if (button.isConnected) openBrandDesk(button)
    } catch {
      button.textContent = 'Try opening profile practice again'
    } finally { button.disabled = false }
  }
  return button
}
