import './boutiqueAppearance.css'

type Shade = { label: string; hex: number }

export function shadePicker(title: string, shades: readonly Shade[], current: number | null | undefined, use: (shade: Shade) => void) {
  const field = document.createElement('fieldset')
  field.className = 'bt-shade-picker'
  const heading = document.createElement('legend')
  heading.textContent = title
  const grid = document.createElement('div')
  grid.className = 'bt-shade-grid swatches'
  const selected = document.createElement('output')
  selected.className = 'bt-shade-current'
  selected.setAttribute('aria-live', 'polite')
  field.append(heading, selected, grid)
  function paint(hex: number | null | undefined) {
    selected.textContent = shades.find(s => s.hex === hex)?.label ?? 'Default'
    for (const key of grid.querySelectorAll('button')) key.setAttribute('aria-pressed', String(key.dataset.shade === String(hex)))
  }
  for (const shade of shades) {
    const key = document.createElement('button')
    key.type = 'button'
    key.className = 'ghost bt-shade'
    key.dataset.shade = String(shade.hex)
    key.setAttribute('aria-label', title + ' ' + shade.label)
    const chip = document.createElement('span')
    chip.className = 'bt-shade-chip'
    chip.style.setProperty('--bt-swatch', '#' + shade.hex.toString(16).padStart(6, '0'))
    chip.setAttribute('aria-hidden', 'true')
    const name = document.createElement('span')
    name.className = 'bt-shade-name'
    key.title = shade.label
    name.textContent = shade.label
    key.append(chip, name)
    key.onclick = () => { use(shade); paint(shade.hex) }
    grid.append(key)
  }
  paint(current)
  return field
}
