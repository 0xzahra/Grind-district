import { node } from './fieldExercise.ts'
import './tradingPracticeEntry.css'

const entries: { label: string; open: (back: () => void) => Promise<() => void> }[] = [
  { label: 'Spot Trading', open: async back => {
    const { openSpotPerpsLab } = await import('./spotPerpsLab.ts')
    return () => openSpotPerpsLab('spot', back)
  } },
  { label: 'Perps Trading', open: async back => {
    const { openSpotPerpsLab } = await import('./spotPerpsLab.ts')
    return () => openSpotPerpsLab('perps', back)
  } },
  { label: 'Open Chart Lab', open: async back => {
    const { openChartLab } = await import('./chartLab.ts')
    return () => openChartLab(back)
  } },
  { label: 'Research a token', open: async back => {
    const { openTokenResearchPractice } = await import('./tokenResearchPractice.ts')
    return () => openTokenResearchPractice(back)
  } },
  { label: 'Order book vs pool', open: async back => {
    const { openMarketVenuesPractice } = await import('./marketVenuesPractice.ts')
    return () => openMarketVenuesPractice(back)
  } },
]

/** The hub owns the category grid. Keep the trading activities and their
 * close/focus behavior here so they also work inside the existing lab. */
export function addTradingPracticeEntries(choices: HTMLElement, pause: () => void) {
  for (const entry of entries) {
    const button = node('button', entry.label)
    button.type = 'button'
    button.setAttribute('aria-haspopup', 'dialog')
    const active = () => button.isConnected && !!button.closest('dialog[open]')
    button.onclick = async () => {
      if (button.hasAttribute('aria-busy')) return
      pause()
      button.setAttribute('aria-busy', 'true')
      button.textContent = 'Opening…'
      try {
        const open = await entry.open(() => { if (active()) button.focus({ preventScroll: true }) })
        if (active()) open()
        button.textContent = entry.label
      } catch {
        button.textContent = 'Try again: ' + entry.label
      } finally {
        button.removeAttribute('aria-busy')
      }
    }
    choices.append(button)
  }
}
