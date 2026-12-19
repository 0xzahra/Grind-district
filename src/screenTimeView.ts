import { readScreenTime, recapScope, timeLabel } from './dayRecap.ts'
import { subscribe } from './state.ts'
import './screenTimeView.css'

const periods = [['Today', 'today'], ['This week', 'week'], ['All time', 'all']] as const
const about = 'Active play on this browser since tracking began. Pauses when you leave the tab or go idle. Weeks start Monday.'
const element = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '') => {
  const node = document.createElement(tag); node.textContent = text; return node
}
const tag = 'gd-own-time'
class OwnScreenTime extends HTMLElement {
  private stop?: () => void

  connectedCallback() {
    this.stop?.()
    this.setAttribute('role', 'group')
    this.setAttribute('aria-label', 'Your screen time')
    let owner = recapScope(), metrics = element('dl'), note = element('small', about)
    const values = periods.map(([label]) => {
      const cell = element('div'), value = element('dd')
      cell.append(element('dt', label), value); metrics.append(cell); return value
    })
    const paint = () => {
      // A card built before the game finished opening had no player yet. Pick the player up once it is known,
      // instead of staying "unavailable" for the rest of this card's life.
      if (!owner) owner = recapScope()
      // An old surface can't display another player's figures after a sign-in, guest change, or stale-tab reset.
      const totals = owner && recapScope() === owner ? readScreenTime() : null
      if (!totals) {
        metrics.hidden = true
        for (const value of values) value.textContent = ''
        note.textContent = 'Screen time is unavailable for this session. Reopen this screen after your game is ready.'
        return
      }
      values.forEach((node, i) => {
        const value = timeLabel(totals[periods[i]![1]])
        if (node.textContent !== value) node.textContent = value
      })
    }
    this.replaceChildren(element('strong', 'Screen time'), metrics, note)
    const listeners = new AbortController()
    for (const event of ['gd-auth-changed', 'storage', 'focus', 'pageshow'])
      window.addEventListener(event, paint, { signal: listeners.signal })
    const stop = subscribe(paint)
    const timer = window.setInterval(paint, 5_000)
    this.stop = () => { listeners.abort(); stop(); clearInterval(timer) }
    paint()
  }

  disconnectedCallback() {
    this.stop?.(); this.stop = undefined
  }
}
if (!customElements.get(tag)) customElements.define(tag, OwnScreenTime)
export const screenTimeBox = () => document.createElement(tag)
