// The McGrind menu pictures: one clean illustration per item (the same drawings the kitchen uses, so what you order
// is what you cook), on a cream tile with a green rim. Drawn on a small canvas the first time they are needed and kept,
// so the menu loads no image files and opens at once. `dishIcon` returns a fresh canvas each time (cheap copy).
import { drawItem, type Item } from './kitchenArt.ts'

export type DishId = 'coffee' | 'tea' | 'smoothie' | 'boba' | 'cold' | 'burger' | 'loaded' | 'shawarma' | 'meal' | 'pie' | 'fries'
/** The menu labels (places.ts PLACES.cafe) and the picture each one gets. */
export const DISH_FOR_LABEL: Record<string, DishId> = {
  'Coffee': 'coffee', 'Tea and chin chin': 'tea', 'Smoothie': 'smoothie', 'Boba tea': 'boba', 'Cold drink': 'cold', 'Hamburger': 'burger',
  'Loaded fries': 'loaded', 'Shawarma': 'shawarma', 'Meal deal': 'meal', 'Meat pie': 'pie',
}
const GREEN = '#0f7a48', BRIGHT = '#17f790'
const cache = new Map<string, string>()

function paint(id: DishId, px: number): string {
  const c = document.createElement('canvas'); c.width = c.height = px
  const g = c.getContext('2d')!
  const s = px / 100
  g.scale(s, s)
  // tile: cream with a soft warm glow, a green rim and a thin gold line inside it
  const bg = g.createRadialGradient(50, 38, 6, 50, 50, 72); bg.addColorStop(0, '#fffaf0'); bg.addColorStop(1, '#f2dfb8')
  g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, 100, 100, 20); g.fill()
  g.strokeStyle = GREEN; g.lineWidth = 4; g.beginPath(); g.roundRect(2, 2, 96, 96, 18); g.stroke()
  g.strokeStyle = 'rgba(217,178,106,0.9)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(6.5, 6.5, 87, 87, 14); g.stroke()
  // a soft shadow under the food
  g.fillStyle = 'rgba(60,40,10,0.16)'; g.beginPath(); g.ellipse(50, 83, 31, 5.5, 0, 0, Math.PI * 2); g.fill()
  if (id === 'meal') {
    // the meal deal: a tray with a burger, fries and a cold drink, and a gold tag
    g.fillStyle = GREEN; g.beginPath(); g.roundRect(13, 74, 74, 9, 4); g.fill()
    g.fillStyle = BRIGHT; g.fillRect(16, 77, 68, 1.6)
    drawItem(g, 'fries', 24, 78, 44)
    drawItem(g, 'cold', 77, 78, 44)
    drawItem(g, 'burger', 50, 84, 44)
    g.fillStyle = '#d9a83a'; g.beginPath(); g.roundRect(8, 10, 30, 15, 7); g.fill()
    g.fillStyle = '#2a1c05'; g.font = '800 10px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DEAL', 23, 17.8)
  } else {
    drawItem(g, (id === 'burger' ? 'burger' : id) as Item, 50, id === 'shawarma' ? 82 : 80, id === 'tea' ? 64 : 70)
  }
  return c.toDataURL('image/png')
}

/** A menu picture as an <img> (square, `size` CSS pixels, drawn sharp for 2x screens). */
export function dishIcon(id: DishId, size = 56): HTMLImageElement {
  const key = id
  let url = cache.get(key)
  if (!url) { url = paint(id, 160); cache.set(key, url) }
  const img = new Image()
  img.src = url; img.width = img.height = size; img.alt = ''; img.decoding = 'async'; img.className = 'dish-img'
  img.draggable = false
  return img
}
