// Studio opening only: stills from the playable city, never a video or a second WebGL scene.
const hd=(key:string,title:string)=>({
  src:'/screens/studio/hd/'+key+'-l.webp',
  portrait:'/screens/studio/hd/'+key+'-p.webp',
  position:'50% 50%',
  title,
})
export const studioScenes = [
  hd('populated-campus-entrance-premium','Campus and the city'),
  hd('current-terrain','The wider city and mountains'),
  hd('current-day-moon','Daylight and the moon'),
  hd('current-dusk','Sunset over Campus'),
  hd('current-aurora','Milky Way and aurora after dark'),
  hd('populated-campus-interior','Inside Campus'),
  hd('populated-mcgrind-facade','McGrind'),
  hd('populated-chain-gallery','Chain Gallery'),
  hd('populated-meme-gallery','Meme Gallery'),
  hd('populated-park-rides','Grind Park'),
  hd('populated-park-zoo','Grind Zoo'),
  hd('populated-beach','Grind Beach and sea'),
  hd('populated-metro-station','Grind Metro station'),
  // The carriage keeps its original camera and real seated riders; side windows show the actual scenery.
  hd('metro-cabin-resting','Inside Grind Metro'),
] as const

export function startStudioSlideshow(poster:HTMLElement):()=>void {
  const nav=navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}
  const constrained=!!nav.connection?.saveData || /2g$/.test(nav.connection?.effectiveType??'')
  // Use sequential, on-demand stills on every phone. Reduced-motion users get
  // instant cuts (CSS) rather than a frozen title; constrained networks get
  // slower pacing with at most one image transfer in flight.
  const interval=constrained?6500:4500
  const control=document.querySelector<HTMLButtonElement>('#studio-slideshow-toggle')
  let stopped=false,paused=false,index=0,timer=0,deadline=0,front:HTMLImageElement|null=null,loading:HTMLImageElement|null=null
  const sync=()=>{if(control){control.textContent=paused?'Play slideshow':'Pause slideshow';control.setAttribute('aria-pressed',String(paused))}}
  const cancelLoad=()=>{window.clearTimeout(deadline);if(loading){loading.onload=loading.onerror=null;loading.removeAttribute('src');loading=null}}
  const wait=(delay=interval)=>{window.clearTimeout(timer);if(!stopped&&!paused&&!document.hidden)timer=window.setTimeout(next,delay)}
  function next(){
    if(stopped||paused||document.hidden||loading)return
    index=(index+1)%studioScenes.length
    const scene=studioScenes[index]!
    const img=new Image()
    loading=img
    img.className='studio-title-slide';img.alt='';img.decoding='async';img.fetchPriority='auto'
    img.style.objectPosition=scene.position
    const finish=()=>{if(loading!==img)return false;window.clearTimeout(deadline);loading=null;return true}
    img.onload=()=>{
      if(!finish())return
      if(stopped||paused||document.hidden)return
      poster.append(img)
      const previous=front;front=img
      // A timer fallback also reveals the still when a mobile browser throttles rAF.
      const reveal=()=>{if(front===img&&!stopped)img.classList.add('is-current')}
      requestAnimationFrame(()=>requestAnimationFrame(reveal));window.setTimeout(reveal,150)
      if(previous)window.setTimeout(()=>previous.remove(),850)
      wait()
    }
    img.onerror=()=>{if(finish())wait()}
    deadline=window.setTimeout(()=>{if(loading===img){cancelLoad();wait()}},constrained?22000:12000)
    img.src=matchMedia('(min-aspect-ratio: 1/1)').matches ? scene.src : scene.portrait
  }
  const onVisibility=()=>{if(document.hidden){window.clearTimeout(timer);cancelLoad()}else wait(800)}
  const toggle=()=>{paused=!paused;sync();if(paused){window.clearTimeout(timer);cancelLoad()}else wait(300)}
  control?.addEventListener('click',toggle)
  document.addEventListener('visibilitychange',onVisibility)
  sync();wait(constrained?3500:3000)
  return ()=>{
    stopped=true;window.clearTimeout(timer);cancelLoad();control?.removeEventListener('click',toggle);document.removeEventListener('visibilitychange',onVisibility)
    // Keep the last decoded scene visible behind the loading overlay until the city arrives.
  }
}
