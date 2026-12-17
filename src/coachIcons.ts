// Draw the same small, high-contrast marks on every desk. All names remain
// on the real buttons, rather than relying on the picture to name an action.
const lines = {
  listen: 'M3 10v4M7.5 6v12M12 3v18M16.5 6v12M21 10v4',
  stop: 'M6 6h12v12H6Z',
  sound: 'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
  quiet: 'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5M21 10l-5 5',
  lab: 'M8 3h8M10 3v6L4 18q-1 3 2 3h12q3 0 2-3l-6-9V3M8 13h8M10 17h.1M14 18h.1',
  skill: 'M2 9l10-5 10 5-10 5ZM6 11v5q6 5 12 0v-5M22 9v7',
  hide: 'M6 6l12 12M18 6 6 18',
} as const
export function coachIcon(button: HTMLButtonElement, glyph: keyof typeof lines, label: string) {
  button.title = label
  button.setAttribute('aria-label', label)
  if (button.dataset.glyph === glyph) return
  button.dataset.glyph = glyph
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('viewBox', '0 0 24 24')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('d', lines[glyph])
  svg.append(path)
  button.replaceChildren(svg)
}
