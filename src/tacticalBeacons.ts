import { Scene } from 'three'
import type { Camera } from 'three'
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js'

export function tacticalBeacons(hud: HTMLElement, points: ReadonlyArray<{ id: string; x: number; z: number }>) {
  const names: Record<string, { title: string; height: number }> = {
    learn: { title: 'Campus', height: 5.1 },
    mcgrind: { title: 'McGrind', height: 5.5 },
    trade: { title: 'Trading Floor', height: 4.6 },
    chains: { title: 'Chain Atlas', height: 4.8 },
  }
  const markers = new Scene()
  const renderer = new CSS2DRenderer()
  const layer = renderer.domElement
  layer.className = 'deck-beacons'
  layer.setAttribute('aria-hidden', 'true')
  layer.hidden = true
  hud.prepend(layer)
  const items = points.filter(p => Object.hasOwn(names,p.id)).map(p => {
    const meta = names[p.id]!
    const marker = document.createElement('div')
    marker.className = 'deck-beacon'
    const content = document.createElement('span'); content.className = 'deck-beacon-content'
    const label = document.createElement('strong'); label.textContent = meta.title
    const distance = document.createElement('span')
    content.append(label,distance); marker.append(content)
    const pin = new CSS2DObject(marker)
    pin.position.set(p.x,meta.height,p.z)
    markers.add(pin)
    return {p,pin,content,distance,last:-1}
  })
  let width = 0, height = 0, lastVisibility = false
  return (camera: Camera, x: number, z: number, visible: boolean) => {
    if(visible!==lastVisibility){layer.hidden=!visible;lastVisibility=visible}
    if(!visible)return
    if(width!==innerWidth||height!==innerHeight){width=innerWidth;height=innerHeight;renderer.setSize(width,height)}
    for(const item of items) {
      const d = Math.hypot(item.p.x-x,item.p.z-z)
      const m = Math.round(d)
      item.pin.visible=d>=3&&d<(width<600?46:75)
      if(item.pin.visible&&item.last!==m) {
        item.last=m
        item.distance.textContent=m+'m'
        item.content.style.transform = 'scale('+Math.max(.75,1-m/220)+')'
        item.pin.element.style.opacity=String(Math.min(1,2.1-m/65))
      }
    }
    renderer.render(markers,camera)
  }
}
