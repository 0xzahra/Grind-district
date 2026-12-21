// The McGrind menu pictures: one clean illustration per item (the same drawings the kitchen uses, so what you order
// is what you cook), on a cream tile with a green rim. Drawn on a small canvas the first time they are needed and kept,
// so the menu loads no image files and opens at once. `dishIcon` returns a fresh canvas each time (cheap copy).
import { drawItem, type Item } from './kitchenArt.ts'

export type DishId = Item | 'meal' | 'water'
/** The menu labels (places.ts PLACES.cafe) and the picture each one gets. */
export const DISH_FOR_LABEL: Record<string, DishId> = {
  'Coffee': 'coffee', 'Tea and chin chin': 'tea', 'Smoothie': 'smoothie', 'Boba tea': 'boba', 'Cold drink': 'cold', 'Hamburger': 'burger',
  'Loaded fries': 'loaded', 'Shawarma': 'shawarma', 'Meal deal': 'meal', 'Meat pie': 'pie', 'Golden fries': 'fries',
}
const GREEN = '#0f7a48', BRIGHT = '#17f790'
const cache = new Map<string, string>()

/** Shared illustration for the order list and the in-world menu textures. */
export function drawDishTile(g: CanvasRenderingContext2D, id: DishId, x: number, y: number, px: number, studio = false): void {
  g.save()
  g.translate(x, y)
  const s = px / 100
  g.scale(s, s)
  // tile: cream with a soft warm glow, a green rim and a thin gold line inside it
  const bg = g.createRadialGradient(50, 38, 6, 50, 50, 72); bg.addColorStop(0, '#fffaf0'); bg.addColorStop(1, studio ? '#e4cc99' : '#f2dfb8')
  g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, 100, 100, 20); g.fill()
  g.strokeStyle = studio ? '#b99052' : GREEN; g.lineWidth = studio ? 2.8 : 4; g.beginPath(); g.roundRect(2, 2, 96, 96, 18); g.stroke()
  if (!studio) { g.strokeStyle = 'rgba(217,178,106,0.9)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(6.5, 6.5, 87, 87, 14); g.stroke() }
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
  } else if (id === 'water') {
    // Clear tumbler, with a waterline and blue reflections distinct from the bottled drink.
    g.beginPath(); g.moveTo(27, 26); g.lineTo(73, 26); g.lineTo(66, 78)
    g.quadraticCurveTo(50, 86, 34, 78); g.closePath()
    g.fillStyle = '#ecf6f5'; g.fill(); g.strokeStyle = '#527b87'; g.lineWidth = 2.5; g.stroke()
    g.save(); g.clip()
    const water = g.createLinearGradient(30, 47, 71, 72)
    water.addColorStop(0, '#b3e6ee'); water.addColorStop(1, '#549fb7')
    g.fillStyle = water; g.fillRect(27, 44, 48, 44)
    g.fillStyle = '#fff'; g.fillRect(37, 40, 4, 31); g.restore()
    g.beginPath(); g.ellipse(50, 26, 23, 5, 0, 0, Math.PI * 2)
    g.fillStyle = '#f7fdfc'; g.fill(); g.stroke()
  } else if (studio && id === 'cold') {
    // The counter sells a bottled cold drink, not another clear takeaway cup.
    g.beginPath(); g.moveTo(41, 23); g.lineTo(59, 23); g.lineTo(59, 35)
    g.quadraticCurveTo(68, 40, 68, 51); g.lineTo(68, 77); g.quadraticCurveTo(68, 84, 50, 84)
    g.quadraticCurveTo(32, 84, 32, 77); g.lineTo(32, 51); g.quadraticCurveTo(32, 40, 41, 35); g.closePath()
    const bottle = g.createLinearGradient(32, 0, 68, 0)
    bottle.addColorStop(0, '#421d19'); bottle.addColorStop(.40, '#a84634'); bottle.addColorStop(1, '#541f1c')
    g.fillStyle = bottle; g.fill(); g.fillStyle = '#f5dd9d'; g.fillRect(32, 53, 36, 12)
    g.fillStyle = GREEN; g.fillRect(40, 54, 20, 10)
    g.beginPath(); g.roundRect(39, 17, 22, 9, 2); g.fill()
    g.fillStyle = '#eb9971'; g.fillRect(37, 46, 3, 6)
  } else {
    const size = studio ? ({ coffee: 84, tea: 70, pie: 77, burger: 81 } as Partial<Record<Item, number>>)[id] ?? 68 : id === 'tea' ? 64 : 70
    drawItem(g, id, 50, id === 'shawarma' ? 82 : 80, size)
  }
  g.restore()
}

function paint(id: DishId, px: number, studio: boolean): string {
  const c = document.createElement('canvas'); c.width = c.height = px
  drawDishTile(c.getContext('2d')!, id, 0, 0, px, studio)
  return c.toDataURL('image/png')
}

/** A menu picture as an <img> (square, `size` CSS pixels, drawn sharp for 2x screens). */
export function dishIcon(id: DishId, size = 56, studio = false): HTMLImageElement {
  const key = studio ? `studio:${id}` : id
  let url = cache.get(key)
  if (!url) { url = paint(id, 160, studio); cache.set(key, url) }
  const img = new Image()
  img.src = url; img.width = img.height = size; img.alt = ''; img.decoding = 'async'; img.className = 'dish-img'
  img.draggable = false
  return img
}
