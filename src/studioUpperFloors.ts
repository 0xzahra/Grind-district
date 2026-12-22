// Studio public upper storeys. The normal room system owns navigation and collisions;
// each additional level is a real walkable room, never a label or replacement menu.
import * as THREE from 'three'
import type { Obstacle } from './physics.ts'
import type { Use } from './interiors.ts'
import { seatSpot, type Seat } from './seating.ts'
import { paintCandles, paintDepth } from './tradingFloor.ts'
import { floorFinish } from './surfaces.ts'

export const STUDIO_UPPER = {
  campus: [{title:'Study & research library', action:'Campus lessons', panel:'learn'}],
  conference: [{title:'Workshop lounge', action:'Conference programme',panel:'conference'},{title:'Speaker and networking lounge',action:'Conference programme',panel:'conference'}],
  trading: [{title:'Chart review floor',action:'Open Trade',panel:'trade'},{title:'Risk & research floor',action:'Open Trade',panel:'trade'}],
  hospital: [{title:'Quiet ward & rest',action:'Hospital services',panel:'hospital'}],
  mempool: [{title:'Meme market research',action:'Open meme book',panel:'trench'}],
} as const
export type UpperId=keyof typeof STUDIO_UPPER
export type UpperPanel='learn'|'conference'|'trade'|'hospital'|'trench'
export const upperId=(id:string):id is UpperId=>Object.hasOwn(STUDIO_UPPER,id)
export function studioFloorBounds(id:UpperId,level:number) {
  const index=Object.keys(STUDIO_UPPER).indexOf(id)
  return {x:650+index*44,z:level*30,w:18,d:14}
}
type Hooks={go:(level:number)=>void;open:(panel:UpperPanel)=>void;sit:(s:Seat)=>void}
const EMERALD=0x173e32,BRASS=0xd4b475,IVORY=0xf4e8d1
const mat=(color:number,roughness=.75,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness})
function textTexture(title:string,detail:string) {
  const c=document.createElement('canvas');c.width=768;c.height=256
  const g=c.getContext('2d')!;g.fillStyle='#0a2c21';g.fillRect(0,0,768,256)
  g.strokeStyle='#d4b475';g.lineWidth=4;g.strokeRect(10,10,748,236);g.fillStyle='#f8f4e8';g.textAlign='center'
  g.font='700 37px Georgia';g.fillText(title,384,100,710);g.fillStyle='#d4b475';g.font='600 25px Inter, sans-serif';g.fillText(detail,384,155,710)
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t
}
/** Flush, non-blocking lift doors in a wall. The visible call panel is the room's physical interaction. */
export function studioLiftDoor(label:string,levels:string) {
  const root=new THREE.Group();root.name='Studio public lift '+label
  const frame=mat(EMERALD,.45,.35),bronze=mat(BRASS,.35,.55),glass=mat(0x79968c,.28,.43)
  const mesh=(w:number,h:number,d:number,x:number,y:number,z:number,m:THREE.Material)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o)}
  mesh(2.0,2.58,.12,0,1.29,0,frame)
  for(const x of [-.43,.43])mesh(.82,2.12,.055,x,1.1,.075,glass)
  mesh(.045,2.16,.06,0,1.1,.115,bronze)
  mesh(1.86,.045,.06,0,2.18,.11,bronze)
  mesh(.23,.46,.10,1.15,1.12,.08,frame);mesh(.10,.10,.025,1.15,1.19,.15,bronze)
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(1.90,.42),new THREE.MeshBasicMaterial({map:textTexture(label,levels),toneMapped:false}))
  plaque.position.set(0,2.65,.09);root.add(plaque)
  root.traverse(o=>{o.userData.ghost=true;o.raycast=()=>undefined})
  return root
}
export function buildStudioUpper(id:UpperId,level:number,hooks:Hooks) {
  const spec=STUDIO_UPPER[id][level-1]
  if(!spec)throw Error('Unknown public storey')
  const site=studioFloorBounds(id,level),{w,d}=site
  const group=new THREE.Group();group.name='Studio upper '+id+' '+level;group.position.set(site.x,0,site.z)
  const obstacles:Obstacle[]=[],uses:Use[]=[]
  const ivory=mat(IVORY),green=mat(EMERALD,.54),gold=mat(BRASS,.32,.48),wood=mat(0x8c6748,.68),pale=mat(0xb4c7bf,.35)
  const tile=mat(IVORY,.68);floorFinish(tile,'stone',w,d)
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(w,d),tile);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;group.add(floor)
  const box=(bw:number,bh:number,bd:number,x:number,y:number,z:number,m:THREE.Material,block=false)=>{
    const a=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),m);a.position.set(x,y+bh/2,z);a.receiveShadow=true;group.add(a)
    if(block)obstacles.push({kind:'box',x:site.x+x,z:site.z+z,hx:bw/2+.06,hz:bd/2+.06})
    return a
  }
  for(const z of [-d/2,d/2]){box(w,3.4,.14,0,0,z,ivory);box(w,.10,.16,0,.05,z,green)}
  for(const x of [-w/2,w/2]){box(.14,3.4,d,x,0,0,ivory);box(.16,.10,d,x,.05,0,green)}
  box(w,.15,d,0,3.42,0,ivory)
  // Champagne rails and emerald window-like frosted panels (not a fabricated exterior view).
  for(const x of [-5.8,-2.9,0,2.9,5.8]){
    box(2.60,1.92,.06,x,.9,-d/2+.09,pale)
    for(const e of [-1,1])box(.05,1.94,.09,x+e*1.29,.89,-d/2+.12,gold)
    box(2.60,.055,.09,x,.90,-d/2+.12,gold)
    box(2.60,.055,.09,x,2.81,-d/2+.12,gold)
  }
  const lit=new THREE.MeshBasicMaterial({color:0xffedd2})
  for(const z of [-4.5,0,4.5]){box(12,.05,.2,0,3.34,z,green);box(11.7,.025,.10,0,3.31,z,lit)}
  const lift=studioLiftDoor('Lift','Floor '+(level+1)+'  ·  Ground');lift.rotation.y=Math.PI/2;lift.position.set(-w/2+.12,0,0);group.add(lift)
  uses.push({id:'public-floor-down',x:site.x-w/2+1.4,z:site.z,r:1.7,title:'Lift',body:'Return to the ground floor.',enter:'Ground floor',run:()=>hooks.go(0)})
  if(level>1)uses.push({id:'public-floor-prev',x:site.x-w/2+1.4,z:site.z-1.6,r:1.3,title:'Lift',body:'Visit floor '+level+'.',enter:'Floor '+level,run:()=>hooks.go(level-1)})
  if(level<STUDIO_UPPER[id].length)uses.push({id:'public-floor-next',x:site.x-w/2+1.4,z:site.z+1.6,r:1.3,title:'Lift',body:'Visit floor '+(level+2)+'.',enter:'Floor '+(level+2),run:()=>hooks.go(level+1)})
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.0),new THREE.MeshBasicMaterial({map:textTexture(spec.title,'FLOOR '+(level+1)+'   •   GRIND DISTRICT'),toneMapped:false}));sign.rotation.y=-Math.PI/2;sign.position.set(w/2-.09,2.5,0);group.add(sign)
  const seat=(key:string,x:number,z:number,yaw:number)=>{
    box(.53,.12,.53,x,.38,z,green,true);box(.50,.53,.08,x,.50,z+.24,green)
    for(const a of [-.18,.18])for(const b of [-.18,.18])box(.045,.38,.045,x+a,0,z+b,gold)
    const sp=seatSpot('studio-upper-'+key,'Take a seat',{x:site.x+x,z:site.z+z,yaw,y:.50},hooks.sit,1.1)
    uses.push({...sp,run:sp.use})
  }
  // Work tables are reachable from the clear central aisle. Each room's action opens the existing feature.
  for(const [i,z] of [-3.1,3.1].entries()){
    for(const x of [-2.4,2.4]){
      if(id==='hospital'){
        // Ground registration still controls ward eligibility. The beds are
        // scenic, not additional healing or financial actions.
        box(.98,.22,2.14,x,.34,z,green,true)
        box(1.00,.17,2.03,x,.56,z,ivory)
        box(.82,.15,.44,x,.73,z-.68,pale)
        box(.98,.09,1.17,x,.74,z+.34,green)
        // Brass safety rails and the raised bed frame make a quiet ward
        // recognisable without adding any extra health reward.
        for(const side of [-1,1]){
          for(const rear of [-.5,.5])box(.045,.41,.045,x+side*.51,.40,z+.17+rear,gold)
          box(.065,.045,1.10,x+side*.51,.81,z+.17,ivory)
        }
        for(const a of [-.38,.38])for(const b of [-.79,.79])box(.06,.34,.06,x+a,0,z+b,gold)
        box(1.12,.9,.12,x,.12,z-1.08,gold)
        box(.48,.47,.44,x+1.05,0,z-.42,wood,true)
        box(.50,.055,.46,x+1.05,.47,z-.42,ivory)
        seat(id+'-visitor-'+i+'-'+x,x+1.25,z+1.1,Math.PI)
        continue
      }
      box(2.05,.075,1.05,x,.78,z,wood,true);for(const a of [-.85,.85])box(.11,.76,.75,x+a,0,z,gold)
      seat(id+'-'+level+'-'+i+'-'+x,x-.48,z+1.05,Math.PI)
      seat(id+'-'+level+'-'+i+'-b-'+x,x+.48,z+1.05,Math.PI)
      if(id==='campus'){box(.42,.065,.32,x-.55,.862,z,green);box(.35,.048,.27,x+.4,.862,z,ivory)}
      else if(id==='conference'){box(.32,.045,.26,x-.52,.862,z,ivory);box(.09,.13,.09,x+.52,.855,z,gold)}
      else {box(.74,.045,.38,x,.865,z-.2,green);box(.77,.46,.045,x,1.08,z-.38,green)
        const cv=document.createElement('canvas');cv.width=320;cv.height=180;const ctx=cv.getContext('2d')!
        if(level===1)paintCandles(ctx,320,180,{pair:id==='mempool'?'MEME / PLAY USD':'PRACTICE / USD',price:100,seed:i+level,frame:'Practice',bars:28})
        else paintDepth(ctx,320,180,i+level)
        const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace
        const panel=new THREE.Mesh(new THREE.PlaneGeometry(.73,.42),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));panel.position.set(x,1.31,z-.35);group.add(panel)}
    }
  }
  if(id==='campus'){
    for(const x of [-6.2,6.2])for(const z of [-3.4,3.4]){
      box(1.8,2.4,.35,x,0,z-1.2,wood,true)
      for(let row=0;row<4;row++)for(let i=0;i<7;i++)box(.18,.34,.26,x-.64+i*.21,.21+row*.53,z-1.15,i%2?green:ivory)
    }
  }
  // A distinct physical service desk links to the existing lesson, event or trade interface.
  box(2.1,.95,.73,w/2-2.2,0,0,green,true);box(2.18,.065,.8,w/2-2.2,.94,0,gold)
  uses.push({id:'public-floor-action',x:site.x+w/2-3.8,z:site.z,r:1.7,title:spec.title,body:'Continue in the existing '+spec.action.toLowerCase()+'.',enter:spec.action,run:()=>hooks.open(spec.panel)})
  group.visible=false
  return {group,obstacles,uses,site}
}
