import * as T from 'three'
import { createMetro,STATIONS } from '../../src/metro.ts'
let arrived=[]
const scene=new T.Scene(), m=createMetro(scene,{onArrive:id=>arrived.push(id)})
const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
const skins=['body','window-strip','band','fittings','door-a','door-b'].map(k=>scene.getObjectByName('metro-middle-exterior-'+k))
const hud=document.querySelector('#ride-hud'),exit=hud.querySelector('.rh-exit'),view=hud.querySelector('.rh-view')
function test(){
 const pairs=[]
 for(const st of STATIONS){
  arrived=[];m.board(st.id)
  if(!m.inside)view.click()
  assert(m.riding&&!hud.hidden&&!exit.disabled,'boarding HUD failed')
  assert(skins.every(o=>o&&!o.visible),'blocked interior sightline')
  assert(Object.values(m.eye()).every(Number.isFinite),'invalid cabin eye')
  view.click();assert(!m.inside&&skins.every(o=>o.visible),'outside view did not restore train')
  view.click();assert(m.inside&&skins.every(o=>!o.visible),'window seat did not restore cabin')
  // Wait until actual train movement after dwell, request exactly the next stop.
  const initial=m.view();for(let i=0;i<140;i++)m.tick(.05)
  assert(Math.hypot(m.view().x-initial.x,m.view().z-initial.z)>0.5,'train did not leave platform')
  const target=m.nextId();assert(exit.textContent==='Get off at '+m.nextTitle(),'next stop label wrong')
  exit.click();assert(exit.disabled&&exit.textContent==='Exiting at '+m.nextTitle(),'request not retained')
  assert(m.riding&&arrived.length===0,'left train while moving')
  m.turbo=4
  for(let i=0;i<2000&&m.riding;i++)m.tick(.05)
  m.turbo=1
  assert(arrived.length===1&&arrived[0]===target,'did not alight once at requested station')
  assert(!m.riding&&hud.hidden&&!document.body.classList.contains('on-metro'),'HUD not dismissed')
  assert(skins.every(o=>o.visible),'train skin not restored after alighting')
  pairs.push(st.id+' → '+target)
 }
 return pairs
}
globalThis.metroQA={test};globalThis.ready=true
