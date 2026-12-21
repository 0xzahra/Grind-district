// Original shop artwork. Hardware ownership, prices and launch controls stay in the catalog.
export function studioDeviceProduct(id: string): HTMLElement | null {
  if (!['phone', 'phonepro', 'laptop', 'ultrabook'].includes(id)) return null
  const phone = id === 'phone' || id === 'phonepro'
  const pro = id === 'phonepro' || id === 'ultrabook'
  const art = document.createElement('div')
  art.className = 'studio-device-art'
  art.dataset.model = phone ? 'phone' : 'laptop'
  art.dataset.finish = pro ? 'graphite' : 'silver'
  art.setAttribute('aria-hidden', 'true')
  const screen = document.createElement('span'); screen.className = 'studio-device-art-screen'
  const camera = document.createElement('i'); camera.className = 'studio-device-art-camera'
  const trim = document.createElement('i'); trim.className = 'studio-device-art-trim'
  screen.append(camera)
  art.append(screen, trim)
  return art
}
