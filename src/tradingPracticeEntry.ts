import './tradingPracticeEntry.css'

type Options = { surface:'exchange'|'playground'; available:()=>boolean; pause?:()=>void; onError?:(message:string)=>void }

/** Optional practice only. Launching a lab never submits a live order or changes the lesson. */
export function tradingPracticeEntry(options:Options):HTMLElement {
  const tools=document.createElement('div')
  tools.className='gd-market-practice-entry'
  tools.dataset.surface=options.surface
  tools.setAttribute('role','group');tools.setAttribute('aria-label','Synthetic market practice')
  const note=document.createElement('small')
  note.textContent='Practice only · Play money'
  tools.append(note)
  const entry=(label:string,target:'chart'|'ytd'|'order')=>{
    const button=document.createElement('button')
    button.type='button';button.className='gm-key gm-ghost';button.textContent=label
    button.setAttribute('aria-haspopup','dialog')
    const active=()=>tools.isConnected&&button.isConnected&&options.available()
    button.onclick=async()=>{
      if(tools.hasAttribute('aria-busy')||!active())return
      options.pause?.()
      tools.setAttribute('aria-busy','true')
      const back=()=>{if(active())button.focus({preventScroll:true})}
      try{
        if(target==='order'){
          const {openMarketVenuesPractice}=await import('./marketVenuesPractice.ts')
          if(active())openMarketVenuesPractice(back)
        }else{
          const {openChartLab}=await import('./chartLab.ts')
          if(active()){
            back()
            openChartLab(back,target==='ytd'?{period:'YTD'}:undefined)
          }
        }
      }catch{
        const message=label+' could not open. Try again.'
        if(active()) {
          if(options.onError)options.onError(message)
          else note.textContent=message
        }
      }finally{tools.removeAttribute('aria-busy')}
    }
    tools.append(button)
  }
  entry(options.surface==='exchange'?'Chart Lab':'Open Chart Lab','chart')
  if(options.surface==='exchange')entry('YTD practice','ytd')
  entry(options.surface==='exchange'?'Order book practice':'Order book vs pool','order')
  return tools
}
