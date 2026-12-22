// Original shop artwork. Hardware ownership, prices and launch controls stay in the catalog.
export function studioDeviceProduct(id: string): HTMLElement | null {
  const models:Record<string,string>={phone:'phone',phonepro:'phone',foldphone:'fold',laptop:'laptop',ultrabook:'laptop',tablet:'tablet',desktop:'desktop',minipc:'mini'}
  const model=models[id]
  if(!model)return null
  const pro=['phonepro','ultrabook','foldphone','desktop'].includes(id)
  const art = document.createElement('div')
  art.className = 'studio-device-art'
  art.dataset.model = model
  art.dataset.finish = pro ? 'graphite' : 'silver'
  art.setAttribute('aria-hidden', 'true')
  const screen = document.createElement('span'); screen.className = 'studio-device-art-screen'
  const camera = document.createElement('i'); camera.className = 'studio-device-art-camera'
  const trim = document.createElement('i'); trim.className = 'studio-device-art-trim'
  screen.append(camera)
  art.append(screen, trim)
  if(model==='fold'){const hinge=document.createElement('i');hinge.className='studio-device-hinge';screen.append(hinge)}
  if(model==='desktop'||model==='mini'){
    const base=document.createElement('i');base.className='studio-device-stand';art.append(base)
    const unit=document.createElement('i');unit.className='studio-device-computer';art.append(unit)
  }
  if(model==='tablet'){const stylus=document.createElement('i');stylus.className='studio-device-stylus';art.append(stylus)}
  return art
}
