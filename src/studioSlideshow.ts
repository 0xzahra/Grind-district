// Studio opening only: stills from the playable city, never a video or a second WebGL scene.
export const studioScenes = [
  {src:'/brand/studio-city-landscape-v2.webp',position:'50% 54%',title:'Campus and the city'},
  {src:'/screens/studio/campus-interior-real.webp',position:'53% 50%',title:'Inside Campus'},
  {src:'/screens/studio/mcgrind-facade-real.webp',position:'57% 50%',title:'McGrind'},
  {src:'/screens/studio/mcgrind-hatch-staffed.webp',position:'54% 50%',title:'McGrind pickup window'},
  {src:'/screens/studio/mcgrind-dining-real.webp',position:'60% 50%',title:'McGrind dining'},
  {src:'/screens/studio/park-rides.webp',position:'56% 50%',title:'Grind Park'},
  {src:'/screens/studio/park-zoo.webp',position:'50% 53%',title:'Grind Zoo'},
  {src:'/screens/studio/beach-real.webp',position:'65% 50%',title:'Grind Beach'},
  {src:'/screens/studio/metro-station-real.webp',position:'47% 50%',title:'Grind Metro station'},
  {src:'/screens/studio/metro-inside-real.webp',position:'47% 50%',title:'Inside Grind Metro'},
] as const

export function startStudioSlideshow(poster:HTMLElement):()=>void {
  const nav=navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}
  if(nav.connection?.saveData || /2g$/.test(nav.connection?.effectiveType??'') || matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{}
  let stopped=false,index=0,timer=0,front:HTMLImageElement|null=null,loading:HTMLImageElement|null=null
  const wait=()=>{if(!stopped)timer=window.setTimeout(next,4500)}
  const next=()=>{
    if(stopped)return
    if(document.hidden){wait();return}
    index=(index+1)%studioScenes.length
    const scene=studioScenes[index]!
    const img=new Image()
    loading=img
    img.className='studio-title-slide';img.alt='';img.decoding='async';img.fetchPriority='low'
    img.style.objectPosition=scene.position
    img.onload=()=>{
      if(stopped||document.hidden){loading=null;wait();return}
      loading=null;poster.append(img)
      const previous=front;front=img
      requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!stopped)img.classList.add('is-current')}))
      if(previous)window.setTimeout(()=>previous.remove(),850)
      wait()
    }
    img.onerror=()=>{loading=null;wait()}
    img.src=scene.src
  }
  wait()
  return ()=>{
    stopped=true;window.clearTimeout(timer);if(loading){loading.onload=loading.onerror=null;loading.removeAttribute('src')}
    // Keep the last decoded scene visible behind the loading overlay until the city arrives.
  }
}
