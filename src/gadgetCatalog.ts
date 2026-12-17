// Baked from our own showroom models by scripts/render-gadget-catalog.mjs.
// Reserve the frame and defer offscreen images. The shop never opens a new
// WebGL context or reads GPU pixels just to paint these cards.
import { itemPic } from './itemPics.ts'
import { GADGET_CATALOG } from './gadgetCatalogIds.ts'
import './gadgetCatalog.css'

const catalog = new Set<string>(GADGET_CATALOG)

export function gadgetPicture(id:string,label:string) {
  if (!catalog.has(id)) return itemPic(id,label)
  const stage = document.createElement('div')
  stage.className = 'gadget-portrait'
  stage.dataset.gadget = id
  // Product identity already appears in the card heading. The photograph is decorative.
  stage.setAttribute('aria-hidden','true')
  const img = document.createElement('img')
  img.alt = ''
  img.width = 640
  img.height = 320
  img.loading = 'lazy'
  img.decoding = 'async'
  img.draggable = false
  img.addEventListener('error', () => {
    const fallback = itemPic(id)
    fallback.removeAttribute('role')
    fallback.removeAttribute('aria-label')
    stage.replaceChildren(fallback)
  }, {once:true})
  img.src = '/assets/gadget-catalog/v1/' + id + '.webp'
  stage.append(img)
  return stage
}
