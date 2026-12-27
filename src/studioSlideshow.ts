// Studio opening only: stills from the playable city, never a video or a second WebGL scene.
const hd=(key:string,title:string)=>({
  src:'/screens/studio/hd/'+key+'-l.webp',
  portrait:'/screens/studio/hd/'+key+'-p.webp',
  position:'50% 50%',
  title,
})
export const studioScenes = [
  hd('populated-campus-entrance-premium','Campus and the city'),
  hd('populated-campus-interior','Inside Campus'),
  hd('populated-mcgrind-facade','McGrind'),
  hd('populated-chain-gallery','Chain Gallery'),
  hd('populated-meme-gallery','Meme Gallery'),
  hd('populated-park-rides','Grind Park'),
  hd('populated-park-zoo','Grind Zoo'),
  hd('populated-beach','Grind Beach and sea'),
  hd('populated-metro-station','Grind Metro station'),
  // The original carriage image already showed real seated riders.
  hd('metro-cabin-resting','Inside Grind Metro'),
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
    img.src=matchMedia('(min-aspect-ratio: 1/1)').matches ? scene.src : scene.portrait
  }
  wait()
  return ()=>{
    stopped=true;window.clearTimeout(timer);if(loading){loading.onload=loading.onerror=null;loading.removeAttribute('src')}
    // Keep the last decoded scene visible behind the loading overlay until the city arrives.
  }
}
