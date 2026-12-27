import { money } from './logic.ts'
import type { Piece } from './wardrobe.ts'
import './boutiqueCatalog.css'

export type Collection = { title: string; list: Piece[]; premium: boolean }
type Section = 'Free' | 'Premium' | 'Owned' | 'Style'
type View = { section: Section; filter: string; page: number; caption: string }
export const wardrobeView = (): View => ({ section: 'Free', filter: '', page: 0, caption: '' })
const PAGE_SIZE = 25

function key(label: string, action: () => void) {
  const node = document.createElement('button')
  node.type = 'button'
  node.className = 'ghost'
  node.textContent = label
  node.onclick = action
  return node
}

/** A page contains no more than five rows. Keep the active shelf when an outfit rebuilds the panel. */
export function browseWardrobe(
  view: View, collections: Collection[], tile: (piece: Piece, premium: boolean) => HTMLButtonElement,
  startPhotos: () => void, customise: HTMLElement, extras: HTMLElement, acquired: (piece: Piece) => boolean,
) {
  const browser = document.createElement('div'), tabs = document.createElement('div'), shelf = document.createElement('div')
  browser.className = 'bt-browser'
  tabs.className = 'bt-tabs'
  shelf.className = 'bt-shelf'
  for (const section of ['Free', 'Premium', 'Owned', 'Style'] as const) {
    const tab = key(section, () => {
      if (view.section === section) return
      view.section = section
      view.filter = ''
      view.page = 0
      display()
    })
    tab.dataset.section = section
    tabs.append(tab)
  }
  function display() {
    for (const tab of tabs.querySelectorAll('button')) tab.setAttribute('aria-pressed', String(tab.dataset.section === view.section))
    if (view.section === 'Style') { shelf.replaceChildren(customise); return }
    const owned = view.section === 'Owned'
    const premium = view.section === 'Premium' || owned
    const groups = owned
      ? collections.filter(group=>group.premium).map(group=>({...group,list:group.list.filter(acquired)})).filter(group=>group.list.length)
      : collections.filter(group => group.premium === premium)
    const choices = document.createElement('select')
    choices.setAttribute('aria-label', 'Clothing category')
    const order = (pieces: Piece[]) => premium ? [...pieces].sort((a, b) => a.usd - b.usd) : pieces
    const all = order(groups.flatMap(group => group.list))
    choices.add(new Option(`${owned?'My paid items':'All items'} (${all.length})`, ''))
    for (const group of groups) choices.add(new Option(`${group.title} (${group.list.length})`, group.title))
    choices.value = view.filter
    const controls = document.createElement('div'), grid = document.createElement('div')
    controls.className = 'bt-pager'
    grid.className = 'wardrobe bt-grid'
    const prev = key('‹', () => { view.page--; draw() })
    const next = key('›', () => { view.page++; draw() })
    prev.setAttribute('aria-label', 'Previous page')
    next.setAttribute('aria-label', 'Next page')
    const count = document.createElement('output')
    count.setAttribute('aria-label', 'Wardrobe page')
    controls.append(choices, prev, count, next)
    function draw() {
      const selected = groups.find(group => group.title === view.filter)
      const list = selected ? order(selected.list) : all
      const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
      view.page = Math.max(0, Math.min(pages - 1, view.page))
      const first = view.page * PAGE_SIZE
      prev.disabled = view.page === 0
      next.disabled = view.page === pages - 1
      count.value = `${view.page + 1} / ${pages}`
      prev.hidden = count.hidden = next.hidden = pages === 1
      controls.classList.toggle('bt-single-page', pages === 1)
      // Keep the original studio render, but request only the visible page.
      startPhotos()
      grid.replaceChildren(...list.slice(first, first + PAGE_SIZE).map(piece => tile(piece, premium)))
    }
    choices.onchange = () => { view.filter = choices.value; view.page = 0; draw() }
    draw()
    shelf.replaceChildren(controls, grid)
    if (owned) {
      const note=document.createElement('p'); note.className='muted'
      note.textContent=all.length?'Tap an owned item to wear or remove it. The starter chain can be resold in play money.':'Purchased clothes and jewellery will appear here.'
      shelf.prepend(note)
    } else if (premium) shelf.append(extras)
  }
  browser.append(tabs, shelf)
  display()
  return browser
}

/** No purchase on opening an item or dismissing its details. */
export function pieceDetails(piece: Piece, source: HTMLButtonElement, buy: () => void, action?: { label: string; price: number }) {
  const dialog = document.createElement('dialog')
  dialog.className = 'bt-item'
  dialog.setAttribute('aria-label', piece.label)
  const name = document.createElement('strong'), price = document.createElement('p')
  name.textContent = piece.label
  price.textContent = `${money(action?.price ?? piece.usd)} · Play money`
  const cancel = key('Cancel', () => dialog.close())
  cancel.autofocus = true
  const purchase = key(action?.label ?? 'Buy & wear', () => { dialog.close(); buy() })
  dialog.append(name)
  const art = source.querySelector('i')?.cloneNode(true)
  if (art instanceof HTMLElement) {
    art.className = 'bt-item-art'
    art.setAttribute('aria-hidden', 'true')
    dialog.append(art)
  }
  dialog.append(price)
  if (piece.note) dialog.append(Object.assign(document.createElement('small'), { textContent: piece.note }))
  dialog.append(cancel, purchase)
  dialog.onkeydown = event => { if (event.key === 'Escape') event.stopPropagation() }
  dialog.onclose = () => dialog.remove()
  source.closest('.bt-shop')?.append(dialog)
  dialog.showModal()
}
