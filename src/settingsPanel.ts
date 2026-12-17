import './settingsPanel.css'
import './controlCentre.css'

// Each section owns its existing controls. Disclosure state lives only in the
// open sheet: we never put names, sign-in details or preferences in a new save.
const paths = {
  account: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 6 0 0 1 16 0',
  city: 'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3V6Zm6-3v15m8-12v15',
  graphics: 'M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm5 17h6m-3-4v4M7 13l3-3 2 2 4-5',
  controls: 'M3 7h4m6 0h8M3 17h8m6 0h4M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm4 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  sound: 'M3 9h4l5-4v14l-5-4H3V9Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  voice: 'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0V6Zm-4 5v1a7 7 0 0 0 14 0v-1m-7 8v3',
  alerts: 'M5 10a7 7 0 1 1 14 0v4l2 3H3l2-3v-4Zm5 10a2.5 2.5 0 0 0 4 0',
  support: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.2-1 2.2m0 3v.1',
}

const span = (text: string) => {
  const node = document.createElement('span')
  node.textContent = text
  return node
}

export function settingsGroup(id: keyof typeof paths, title: string, values: string[], ...controls: HTMLElement[]) {
  const section = document.createElement('details')
  section.dataset.setting = id
  const summary = document.createElement('summary')
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.setAttribute('viewBox', '0 0 24 24')
  icon.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', paths[id]); icon.append(path)
  const state = document.createElement('small')
  // Each value is its own text node, so existing translations still apply.
  state.append(...values.filter(Boolean).map(span))
  summary.append(icon, span(title), state)
  const panel = document.createElement('div')
  panel.className = 'pref-inner'
  panel.append(...controls)
  section.append(summary, panel)
  return section
}

export function settingsRow(title: string, control: HTMLElement, layout = '') {
  const row = document.createElement('div')
  row.className = 'pref-row ' + layout
  const label = span(title)
  label.id = 'pref-' + title.toLowerCase().replace(/ /g, '-')
  row.setAttribute('role', 'group')
  row.setAttribute('aria-labelledby', label.id)
  control.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.classList.contains('primary'))))
  row.append(label, control)
  return row
}

// The game redraws Settings after a change. Keep open groups, scroll position
// and keyboard focus without reopening a private section on the next visit.
export function rememberSettings(sheet: HTMLElement) {
  const card = sheet.querySelector<HTMLElement>('.settings-glass')
  if (!card) return
  const open = Array.from(card.querySelectorAll<HTMLDetailsElement>('details[open]'), d => d.dataset.setting)
  const top = card.scrollTop, outer = sheet.scrollTop
  const current = document.activeElement?.closest('.pref-row, details[data-setting]')
  const row = current && card.contains(current) ? Array.from(card.querySelectorAll('.pref-row, details[data-setting]')).indexOf(current) : -1
  const key = current ? Array.from(current.querySelectorAll('button')).findIndex(b => b === document.activeElement) : -1
  return (next: HTMLElement) => {
    next.querySelectorAll<HTMLDetailsElement>('details[data-setting]').forEach(d => { d.open = open.includes(d.dataset.setting) })
    const restore = () => {
      if (!next.isConnected) return
      next.scrollTop = top; sheet.scrollTop = outer
      if (row < 0 || key < 0 || document.activeElement !== document.body) return
      const group = next.querySelectorAll('.pref-row, details[data-setting]')[row]
      group?.querySelectorAll('button')[key]?.focus({ preventScroll: true })
    }
    restore()
    // Music, voice and notification controls arrive via dynamic imports.
    requestAnimationFrame(restore)
  }
}
