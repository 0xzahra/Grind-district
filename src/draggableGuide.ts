// The real guide buttons are also styled by several legacy key layers.
// Set the round hit target directly and keep pointer/touch gestures isolated
// from the lesson navigator. No global listeners or detached overlay.
export function draggableGuide(dock:HTMLElement,button:HTMLButtonElement,key:string,size=48){
 const imp=(el:HTMLElement,name:string,value:string)=>el.style.setProperty(name,value,'important')
 for(const dim of ['width','height','min-width','min-height','max-width','max-height'])imp(button,dim,size+'px')
 for(const [name,v] of Object.entries({'border-radius':'50%','padding':'2px','display':'grid','place-items':'center','box-sizing':'border-box','touch-action':'none','overflow':'hidden','cursor':'grab','user-select':'none','-webkit-user-drag':'none','background':'#0a2c21','border':'1px solid #d4b475','box-shadow':'0 2px 0 #d4b475,0 4px 10px #061b1666'}))imp(button,name,v)
 const face=button.querySelector<HTMLElement>('.gd-coach-photo')
 if(face){for(const dim of ['width','height','min-width','min-height','max-width','max-height'])imp(face,dim,(size-8)+'px');imp(face,'border-radius','50%');imp(face,'overflow','hidden');imp(face,'display','grid')}
 for(const n of button.querySelectorAll<HTMLElement>('.gd-coach-name,i'))imp(n,'display','none')
 for(const n of button.querySelectorAll<HTMLElement>('*')){imp(n,'pointer-events','none');if(n instanceof HTMLImageElement)n.draggable=false}
 button.addEventListener('dragstart',e=>e.preventDefault())
 button.addEventListener('mousedown',e=>e.preventDefault())
 imp(dock,'background','none');imp(dock,'box-shadow','none');imp(dock,'border','0');imp(dock,'padding','0');imp(dock,'width','fit-content')
 let suppress=false, userPlaced=false
 let drag:{id:number;x:number;y:number;left:number;top:number;active:boolean}|null=null
 const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(Math.max(a,b),v))
 const move=(x:number,y:number)=>{
   const vv=window.visualViewport,w=vv?.width??innerWidth,h=vv?.height??innerHeight
   const left=clamp(x,8,w-size-8),top=clamp(y,8,h-size-8)
   dock.classList.add('gd-guide-dragged')
   for(const [name,v] of Object.entries({'position':'fixed','left':left+'px','top':top+'px','right':'auto','bottom':'auto','margin':'0','z-index':'100','inset-inline-end':'auto'}))imp(dock,name,v)
   // A transformed sheet can establish a fixed containing block. Correct
   // the actual on-screen rect instead of assuming it starts at (0,0).
   const actual=button.getBoundingClientRect()
   if(Math.abs(actual.left-left)>1)imp(dock,'left',(left+(left-actual.left))+'px')
   if(Math.abs(actual.top-top)>1)imp(dock,'top',(top+(top-actual.top))+'px')
   dock.dataset.side=left<w/2?'left':'right';dock.dataset.vertical=top<h/2?'upper':'lower'
   return {x:left/Math.max(1,w),y:top/Math.max(1,h)}
 }
 const begin=(id:number,x:number,y:number)=>{
   const r=button.getBoundingClientRect();drag={id,x,y,left:r.left,top:r.top,active:false}
 }
 const update=(x:number,y:number)=>{
   if(!drag)return false
   const dx=x-drag.x,dy=y-drag.y
   if(!drag.active&&Math.hypot(dx,dy)<5)return false
   drag.active=true;userPlaced=true;suppress=true;move(drag.left+dx,drag.top+dy);return true
 }
 const finish=(x:number,y:number)=>{
   if(!drag)return
   if(drag.active){const pos=move(drag.left+x-drag.x,drag.top+y-drag.y);try{localStorage.setItem(key,JSON.stringify(pos))}catch{/* private mode */}setTimeout(()=>suppress=false,350)}
   drag=null
 }
 button.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;e.stopPropagation();if(e.pointerType==='mouse')e.preventDefault()
   begin(e.pointerId,e.clientX,e.clientY)
   try{button.setPointerCapture(e.pointerId)}catch{/* older browser */}
 })
 button.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;e.stopPropagation()
   if(update(e.clientX,e.clientY))e.preventDefault()
 })
 button.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;e.stopPropagation();finish(e.clientX,e.clientY)
 })
 button.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null;setTimeout(()=>suppress=false,350)})
 // Older Android WebViews may send touch events instead of pointer events,
 // or cancel pointer capture when the host changes position. A touch
 // fallback uses the identical absolute movement and persistence.
 button.addEventListener('touchstart',e=>{e.stopPropagation();const t=e.touches[0];if(t&&!drag)begin(-1,t.clientX,t.clientY)},{passive:true})
 button.addEventListener('touchmove',e=>{e.stopPropagation();const t=e.touches[0];if(t&&update(t.clientX,t.clientY))e.preventDefault()},{passive:false})
 button.addEventListener('touchend',e=>{e.stopPropagation();const t=e.changedTouches[0];if(t)finish(t.clientX,t.clientY)},{passive:true})
 // Start within the visible sheet, rather than below a long scroll body.
 // Restore a user's last chosen position after each Campus/lesson render.
 const restore=()=>{
   if(!dock.isConnected||userPlaced||drag)return
   const vv=window.visualViewport,w=vv?.width??innerWidth,h=vv?.height??innerHeight
   try{const p=JSON.parse(localStorage.getItem(key)??'null');if(Number.isFinite(p?.x)&&Number.isFinite(p?.y)){move(p.x*w,p.y*h);return}}catch{/* invalid position */}
   // A tall portrait has native controls at the bottom. Leave its
   // unplaced lesson guide in the natural flow below the transport; a
   // user-saved drag position is restored above and remains movable.
   if(key==='gd.lessonGuide.position.v1'&&dock.closest('.studio')?.querySelector('.st-portrait-film'))return
   const card=dock.closest('.sheet-card')?.getBoundingClientRect(),right=Math.min(w,card?.right??w),bottom=Math.min(h,card?.bottom??h)
   move(right-size-18,bottom-size-66)
 }
 requestAnimationFrame(restore)
 setTimeout(restore,250)
 return ()=>{if(!suppress)return false;suppress=false;return true}
}
