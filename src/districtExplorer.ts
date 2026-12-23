import type {PerspectiveCamera} from 'three'
import type {Obstacle} from './physics.ts'
import {EXPLORER_STOPS,explorerSpawn,explorerStep} from './districtExplorerModel.ts'
import './districtExplorer.css'
export type DistrictExplorer = { frame:(dt:number)=>void; close:()=>void; position:()=>{x:number,z:number}; }
type Options={camera:PerspectiveCamera; obstacles:readonly Obstacle[]; onClose:()=>void}
/** A virtual city visit using the already-loaded game world and main renderer. Nothing touches player progression or saved position. */
export function openDistrictExplorer({camera,obstacles,onClose}:Options):DistrictExplorer{
 const dlg=document.createElement('dialog');dlg.className='gd-lab gd-district-explorer';dlg.setAttribute('aria-label','District Explorer first-person city simulator')
 dlg.innerHTML='<header class="de-head"><div><small>GRIND IMMERSION</small><h2>District Explorer</h2></div><button type="button" class="de-exit" aria-label="Exit explorer">×</button></header><div class="de-view"><span class="de-reticle" aria-hidden="true"></span></div><div class="de-controls"><label class="de-location"><span>Travel to</span><select aria-label="Explore a city landmark">'+EXPLORER_STOPS.map((s,i)=>'<option value="'+i+'">'+s.label+'</option>').join('')+'</select></label><div class="de-pad"><button type="button" data-key="left" aria-label="Turn left">↶</button><button type="button" data-key="forward" aria-label="Walk forward">↑</button><button type="button" data-key="back" aria-label="Walk backward">↓</button><button type="button" data-key="right" aria-label="Turn right">↷</button></div><label class="de-comfort"><input type="checkbox"> Comfort mode (slower)</label><div class="de-route" aria-live="polite"><b class="de-stop">Plaza</b><span class="de-visited">1 / 5 landmarks visited</span></div><p class="de-note">Hold the arrows to walk or turn. Swipe the view to look around. Free exploration; your actual player stays at the arcade.</p><p class="de-keyboard">Keyboard: W/S or ↑/↓ to walk; A/D or ←/→ to turn.</p></div>'
 document.body.append(dlg)
 const q=<T extends HTMLElement>(s:string)=>dlg.querySelector<T>(s)!, select=q<HTMLSelectElement>('select'), comfort=q<HTMLInputElement>('.de-comfort input'), view=q<HTMLDivElement>('.de-view')
 comfort.checked=matchMedia('(prefers-reduced-motion: reduce)').matches
 let pose=explorerSpawn(0,obstacles),closed=false,drag:number|null=null
 const visited=new Set<number>([0])
 const held=new Set<string>(),pointerKeys=new Map<number,string>()
 const clear=()=>{held.clear();pointerKeys.clear();drag=null}
 const oldPos=camera.position.clone(), oldRot=camera.quaternion.clone(),oldFov=camera.fov
 const drawCamera=()=>{camera.position.set(pose.x,1.68,pose.z);camera.lookAt(pose.x+Math.sin(pose.yaw)*5,1.68,pose.z+Math.cos(pose.yaw)*5)}
 camera.fov=64;camera.updateProjectionMatrix()
 const close=()=>{if(closed)return;closed=true;clear();window.removeEventListener('keydown',keyDown,true);window.removeEventListener('keyup',keyUp,true);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear);document.body.classList.remove('district-explorer-on');camera.position.copy(oldPos);camera.quaternion.copy(oldRot);camera.fov=oldFov;camera.updateProjectionMatrix();if(dlg.open)dlg.close();dlg.remove();onClose()}
 function keyName(k:string){return ({w:'forward',ArrowUp:'forward',s:'back',ArrowDown:'back',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right'} as Record<string,string>)[k]}
 function keyDown(e:KeyboardEvent){const k=keyName(e.key);if(!k||e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement)return;e.preventDefault();e.stopImmediatePropagation();held.add(k)}
 function keyUp(e:KeyboardEvent){const k=keyName(e.key);if(!k)return;held.delete(k);e.preventDefault();e.stopImmediatePropagation()}
 window.addEventListener('keydown',keyDown,true);window.addEventListener('keyup',keyUp,true);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear)
 for(const b of dlg.querySelectorAll<HTMLButtonElement>('[data-key]')){
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.setPointerCapture(e.pointerId);pointerKeys.set(e.pointerId,b.dataset.key!);b.classList.add('de-held')})
  const release=(e:PointerEvent)=>{pointerKeys.delete(e.pointerId);b.classList.remove('de-held')}
  b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)
  // Activate by keyboard or assistive technology without a held pointer.
  b.addEventListener('click',e=>{if(e.detail!==0)return;const key=b.dataset.key;explorerStep(pose,key==='forward'?1:key==='back'?-1:0,key==='left'?1:key==='right'?-1:0,.05,obstacles,comfort.checked);drawCamera()})
 }
 view.addEventListener('pointerdown',e=>{view.setPointerCapture(e.pointerId);drag=e.clientX})
 view.addEventListener('pointermove',e=>{if(drag===null)return;pose.yaw-=(e.clientX-drag)*(comfort.checked?.002:.0045);drag=e.clientX;drawCamera()})
 view.addEventListener('pointerup',()=>{drag=null});view.addEventListener('pointercancel',()=>{drag=null})
 select.onchange=()=>{clear();const i=Number(select.value);pose=explorerSpawn(i,obstacles);visited.add(i);q('.de-stop').textContent=EXPLORER_STOPS[i]?.label??'Plaza';q('.de-visited').textContent=visited.size+' / '+EXPLORER_STOPS.length+' landmarks visited';drawCamera()}
 q<HTMLButtonElement>('.de-exit').onclick=close;dlg.addEventListener('cancel',e=>{e.preventDefault();close()});dlg.addEventListener('close',close)
 document.body.classList.add('district-explorer-on');dlg.showModal();drawCamera();q<HTMLButtonElement>('.de-exit').focus()
 return {frame(dt){if(closed||document.hidden)return;const keys=new Set([...held,...pointerKeys.values()]);explorerStep(pose,Number(keys.has('forward'))-Number(keys.has('back')),Number(keys.has('left'))-Number(keys.has('right')),dt,obstacles,comfort.checked);drawCamera()},close,position:()=>({x:pose.x,z:pose.z})}
}
