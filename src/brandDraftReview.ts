// Only the writer's open, private rehearsal uses this view. Never persist, rewrite
// or speak its strings. Keep textContent (not HTML) and preserve whitespace.
export function draftReview(initial: string, before: string, onKeep: (value: string) => void) {
  let current = initial
  const wrap = document.createElement('div')
  wrap.className = 'gd-brand-review'
  const heading = document.createElement('h4')
  heading.textContent = 'Read it as a post'
  const note = document.createElement('p')
  note.textContent = 'Keep one version, then change your opening or spacing. Nothing is posted.'
  const panes = document.createElement('div')
  panes.className = 'gd-brand-panes'
  const pane = (name: string) => {
    const box = document.createElement('figure'), label = document.createElement('figcaption'), text = document.createElement('p')
    label.textContent = name
    text.dir = 'auto'; text.translate = false; text.dataset.noI18n = ''
    box.append(label, text); panes.append(box)
    return {box, text}
  }
  const first = pane('Before'), after = pane('Current draft')
  const keep = document.createElement('button')
  keep.type = 'button'; keep.textContent = 'Keep first draft'
  const clear = document.createElement('button')
  clear.type = 'button'; clear.textContent = 'Clear comparison'
  const status = document.createElement('span')
  status.className = 'gd-brand-revision-status'; status.setAttribute('role', 'status')
  function paint() {
    first.box.hidden = !before
    first.text.textContent = before
    after.text.textContent = current || 'Your post preview appears here.'
    keep.hidden = !!before; clear.hidden = !before; keep.disabled = !current.trim()
    const next = !before ? '' : current === before ? 'Both versions match.' : 'Current draft changed.'
    if (status.textContent !== next) status.textContent = next
  }
  keep.onclick = () => { if (!current.trim()) return; before = current; onKeep(before); paint(); clear.focus() }
  clear.onclick = () => { before = ''; onKeep(''); paint(); if (keep.disabled) heading.focus(); else keep.focus() }
  heading.tabIndex = -1
  wrap.append(heading, note, panes, keep, clear, status); paint()
  return { element: wrap, update(value: string) { current = value; paint() } }
}
