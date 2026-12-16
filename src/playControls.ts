import './playControls.css'

let ready = false
let choosing: Promise<boolean> | undefined
export function chooseAge():Promise<boolean> {
  if (ready) return Promise.resolve(true)
  if (choosing) return choosing
  choosing = new Promise<boolean>(resolve => {
    const card = document.createElement('dialog')
    card.id = 'age-choice'
    card.setAttribute('aria-labelledby','age-label')
    card.innerHTML = '<small>GRIND DISTRICT</small><h2 id="age-label">How old are you?</h2><p>Choose a path for this visit. No birthday needed.</p>'
    const action=(label:string,run:()=>void)=>{
      const b=document.createElement('button')
      b.type='button'
      b.textContent=label
      b.onclick=run
      card.append(b)
    }
    const trail=async(teen:boolean)=>{
      try {
        const {juniorCampus}=await import('./juniorCampus.ts')
        if(card.open){card.close();juniorCampus(teen)}
      } catch {card.querySelector('p')!.textContent='Could not load Campus. Check your connection and try again.'}
    }
    action('Under 13 · Junior Campus',()=>void trail(false))
    action('13–17 · Teen Campus',()=>void trail(true))
    action('18+ · Full city',()=>{ready=true;card.close()})
    action('Back',()=>card.close())
    card.onclose=()=>{card.remove();choosing=undefined;resolve(ready)}
    document.body.append(card)
    card.showModal()
  })
  return choosing
}

let transparency=10
function apply(){
  document.documentElement.style.setProperty('--hud-opacity',String(1-transparency/100))
}
try {
  const saved=localStorage.getItem('gd.hudTransparency')
  if(saved&&Number.isFinite(+saved))transparency=Math.max(0,Math.min(70,+saved))
} catch { /* Private browsing */ }
apply()
export function controlsSetting(){
  const label=document.createElement('label')
  label.className='control-setting'
  const title=document.createElement('strong'), slider=document.createElement('input')
  slider.type='range';slider.max='70';slider.min='0';slider.step='5';slider.value=String(transparency)
  const update=()=>{title.textContent='Button transparency · '+transparency+'%';slider.setAttribute('aria-valuetext',transparency+' percent')}
  slider.oninput=()=>{
    transparency=Number(slider.value);apply();update()
    try{localStorage.setItem('gd.hudTransparency',slider.value)}catch{/* session only */}
  }
  update()
  label.append(title,slider)
  return label
}

/** Panel preference shared by the title screen and Settings. City lighting is independent. */
export function setUiLight(light:boolean) {
  if (light) document.documentElement.dataset.ui='light'
  else delete document.documentElement.dataset.ui
  try { localStorage.setItem('gd.ui', light?'light':'dark') } catch { /* session only */ }
}
