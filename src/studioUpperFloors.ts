// Studio public upper storeys. The normal room system owns navigation and collisions;
// each additional level is a real walkable room, never a label or replacement menu.
import * as THREE from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Obstacle, Vec } from './physics.ts'
import { mountRoomWalkers } from './roomWalkerView.ts'
import type { Use } from './interiors.ts'
import { seatSpot, type Seat } from './seating.ts'
import { paintCandles, paintDepth } from './tradingFloor.ts'
import {hallCrowd,ATTENDEES,STUDENTS,type CrowdSpot} from './hallCrowd.ts'
import {houseplantGeometry,houseplantMaterial} from './trees.ts'
import { floorFinish,wallFinish } from './surfaces.ts'
import { pbrSet } from './pbrTex.ts'

export const STUDIO_UPPER = {
  campus: [{title:'Study & research library', action:'Campus lessons', panel:'learn'}],
  conference: [{title:'Workshop lounge', action:'Conference programme',panel:'conference'},{title:'Speaker and networking lounge',action:'Conference programme',panel:'conference'}],
  trading: [{title:'Chart review floor',action:'Open Trade',panel:'trade'},{title:'Risk & research floor',action:'Open Trade',panel:'trade'}],
  hospital: [{title:'Quiet ward & rest',action:'Hospital services',panel:'hospital'}],
  mempool: [{title:'Meme market research',action:'Open meme book',panel:'trench'}],
  bank: [{title:'Bank research & education',action:'Explore ETF practice',panel:'bank'}],
  barakah: [{title:'Supper Club dining lounge',action:'Order meal · $5',panel:'dine'}],
} as const
export type UpperId=keyof typeof STUDIO_UPPER
export type UpperPanel='learn'|'conference'|'trade'|'hospital'|'trench'|'bank'|'dine'
export const upperId=(id:string):id is UpperId=>Object.hasOwn(STUDIO_UPPER,id)
export function studioFloorBounds(id:UpperId,level:number) {
  const index=Object.keys(STUDIO_UPPER).indexOf(id)
  return {x:650+index*44,z:level*30,w:18,d:14}
}
type Hooks={go:(level:number)=>void;open:(panel:UpperPanel)=>void;sit:(s:Seat)=>void;player?:()=>Vec;cap?:number}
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
  const frame=mat(EMERALD,.45,.35),bronze=mat(BRASS,.35,.55),glass=new THREE.MeshStandardMaterial({color:0xc9e5dc,roughness:.15,metalness:.03,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide})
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
  const ivory=mat(IVORY,.86),green=new THREE.MeshStandardMaterial({color:0x416e5e,roughness:.86,...pbrSet('fabric_pattern_07',2)}),gold=mat(BRASS,.32,.48),wood=new THREE.MeshStandardMaterial({color:0xa07c55,roughness:.65,...pbrSet('wood_table_001',2)}),pale=mat(0xc3d1cb,.35)
  wallFinish(ivory)
  const tile=mat(IVORY,.68);floorFinish(tile,'stone',w,d)
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(w,d),tile);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;group.add(floor)
  const box=(bw:number,bh:number,bd:number,x:number,y:number,z:number,m:THREE.Material,block=false)=>{
    const a=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),m);a.position.set(x,y+bh/2,z);a.receiveShadow=true;group.add(a)
    if(block)obstacles.push({kind:'box',x:site.x+x,z:site.z+z,hx:bw/2+.06,hz:bd/2+.06})
    return a
  }
  for(const z of [-d/2,d/2]){
    box(w,3.4,.14,0,0,z,ivory);box(w,.10,.16,0,.05,z,green)
    const inward=z<0?1:-1
    box(w,.08,.10,0,3.23,z+inward*.06,gold)
    box(w,.03,.07,0,.16,z+inward*.06,gold)
    box(w,.66,.035,0,.18,z+inward*.09,wood)
    box(w,.035,.045,0,.84,z+inward*.115,gold)
  }
  for(const x of [-w/2,w/2]){
    box(.14,3.4,d,x,0,0,ivory);box(.16,.10,d,x,.05,0,green)
    const inward=x<0?1:-1
    box(.10,.08,d,x+inward*.06,3.23,0,gold)
    if(x>0){box(.035,.66,d,x+inward*.09,.18,0,wood);box(.045,.035,d,x+inward*.115,.84,0,gold)}
  }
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
  const guests:CrowdSpot[]=[]
  const seat=(key:string,x:number,z:number,yaw:number,occupied=false)=>{
    const cushion=new THREE.Mesh(new RoundedBoxGeometry(.53,.12,.53,2,.042),green)
    cushion.position.set(x,.44,z);cushion.receiveShadow=true;group.add(cushion)
    obstacles.push({kind:'box',x:site.x+x,z:site.z+z,hx:.325,hz:.325})
    const back=new THREE.Mesh(new RoundedBoxGeometry(.50,.53,.085,2,.036),green)
    back.position.set(x,.765,z-Math.cos(yaw)*.24);back.receiveShadow=true;group.add(back)
    for(const a of [-.18,.18])for(const b of [-.18,.18])box(.045,.38,.045,x+a,0,z+b,gold)
    if(occupied){guests.push({x,z,yaw});return}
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
      seat(id+'-'+level+'-'+i+'-'+x,x-.48,z+1.05,Math.PI,(id==='bank'||id==='barakah')&&i===1)
      seat(id+'-'+level+'-'+i+'-b-'+x,x+.48,z+1.05,Math.PI)
      if(id==='barakah'){
        box(2.10,.025,1.10,x,.855,z,ivory);for(const px of [-.48,.48]){const dish=new THREE.Mesh(new THREE.CylinderGeometry(.15,.13,.025,16),ivory);dish.position.set(x+px,.89,z+.19);group.add(dish);const glass=new THREE.Mesh(new THREE.CylinderGeometry(.052,.045,.15,12),pale);glass.position.set(x+px,.94,z-.20);group.add(glass)}
        const vase=new THREE.Mesh(new THREE.CylinderGeometry(.10,.07,.24,14),gold);vase.position.set(x,1.0,z);group.add(vase)
      }else if(id==='campus'){box(.42,.065,.32,x-.55,.862,z,green);box(.35,.048,.27,x+.4,.862,z,ivory)}
      else if(id==='conference'){box(.32,.045,.26,x-.52,.862,z,ivory);box(.09,.13,.09,x+.52,.855,z,gold)}
      else {box(.74,.045,.38,x,.865,z-.2,green);box(.77,.46,.045,x,1.08,z-.38,green)
        const cv=document.createElement('canvas');cv.width=320;cv.height=180;const ctx=cv.getContext('2d')!
        if(level===1)paintCandles(ctx,320,180,{pair:id==='mempool'?'MEME / PLAY USD':id==='bank'?'ETF PRACTICE / USD':'PRACTICE / USD',price:100,seed:i+level,frame:'Practice',bars:28})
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
  // Distinct, affordable geometry for the newer public rooms. No extra full-screen passes.
  if(id==='bank'||id==='barakah'){
    for(const [x,z] of [[-6.4,-5.5],[-6.4,5.5],[6.3,-5.5],[6.3,5.5]]){
      const pot=new THREE.Mesh(new THREE.CylinderGeometry(.34,.25,.48,14),ivory);pot.position.set(x,.24,z);group.add(pot);const trim=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.025,14),gold);trim.position.set(x,.48,z);group.add(trim);const plant=new THREE.Mesh(houseplantGeometry(13,1.15,.52,true),houseplantMaterial());plant.position.set(x,.46,z);group.add(plant);obstacles.push({kind:'circle',x:site.x+x,z:site.z+z,r:.37})
    }
    // Panelled wall and slim bronze reveals, with low cabinets below the frosted glazing.
    for(const z of [-5.1,5.1]){
      box(3.6,.84,.55,0,0,z,wood,true)
      box(3.63,.055,.58,0,.84,z,ivory)
      for(const x of [-1.15,0,1.15]){box(1.04,.39,.028,x,.24,z+Math.sign(-z)*.29,green);box(.18,.024,.055,x,.62,z+Math.sign(-z)*.32,gold)}
    }
    const wallCard=(title:string,subtitle:string,x:number,z:number,rotation:number)=>{const tex=textTexture(title,subtitle);const panel=new THREE.Mesh(new THREE.PlaneGeometry(3.7,.95),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));panel.position.set(x,2.1,z);panel.rotation.y=rotation;group.add(panel)}
    if(id==='bank'){
      wallCard('ETF PRACTICE','Read price • NAV • premium',w/2-.09,-4.6,-Math.PI/2)
      wallCard('KEEP REAL FUNDS SAFE','Custody • reserves • risks',w/2-.09,4.6,-Math.PI/2)
      // Documents and lamps on the banker’s desks, with seating in the waiting area.
      for(const z of [-3.1,3.1])for(const x of [-2.4,2.4]){box(.36,.026,.27,x-.54,.86,z+.12,ivory);box(.26,.032,.18,x+.56,.86,z+.12,ivory);box(.07,.16,.07,x+.60,.86,z-.22,gold)}
    }else{
      wallCard('SUPPER CLUB','Friends • food • good company',w/2-.09,-4.6,-Math.PI/2)
      wallCard('TONIGHT’S TABLE','Jollof • suya • fruit • tea',w/2-.09,4.6,-Math.PI/2)
      // Gold pendant fixtures and upholstered backs; static glow rather than four more lights.
      const shadeMat=mat(0xeacda1,.48,.1)
      for(const z of [-3.1,3.1])for(const x of [-2.4,2.4]){
        const rod=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.38,8),gold);rod.position.set(x,3.18,z);group.add(rod)
        const shade=new THREE.Mesh(new THREE.CylinderGeometry(.17,.32,.23,20),shadeMat);shade.position.set(x,2.87,z);group.add(shade)
        const bulb=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.025,20),lit);bulb.position.set(x,2.75,z);group.add(bulb)
        // Facing pair on the other side, leaving generous aisle space.
        seat(id+'-face-a-'+x+'-'+z,x-.48,z-1.05,0,z>0);seat(id+'-face-b-'+x+'-'+z,x+.48,z-1.05,0)
      }
    }
  }
  if(guests.length)hallCrowd(group,guests,id==='bank'?ATTENDEES:[...STUDENTS,...ATTENDEES],{cap:guests.length,seatY:.50})
  // A distinct physical service desk links to the existing lesson, event or trade interface.
  box(2.1,.95,.73,w/2-2.2,0,0,green,true);box(2.18,.065,.8,w/2-2.2,.94,0,gold)
  uses.push({id:'public-floor-action',x:site.x+w/2-3.8,z:site.z,r:1.7,title:spec.title,body:id==='barakah'?'Order the same $5 supper served downstairs. No additional access fee.':'Continue in the existing '+spec.action.toLowerCase()+'.',enter:spec.action,run:()=>hooks.open(spec.panel)})
  // The furnishings, wall trims and shelves are fixed. Weld by material only,
  // retaining the actual geometry/collision footprints and separate screen/lift objects.
  const byMaterial=new Map<THREE.Material,THREE.Mesh[]>()
  for(const o of group.children){
    if(!(o instanceof THREE.Mesh)||o===floor||Array.isArray(o.material)||o.material.transparent)continue
    if(!(o.geometry instanceof THREE.BoxGeometry)&&!(o.geometry instanceof RoundedBoxGeometry))continue
    const a=byMaterial.get(o.material)??[];a.push(o);byMaterial.set(o.material,a)
  }
  for(const [material,meshes] of byMaterial){
    if(meshes.length<2)continue
    const parts=meshes.map(o=>{o.updateMatrix();return (o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix)})
    const joined=mergeGeometries(parts)
    parts.forEach(g=>g.dispose())
    if(!joined)continue
    const mesh=new THREE.Mesh(joined,material);mesh.name='Studio upper static furnishing batch';mesh.receiveShadow=true;group.add(mesh)
    for(const o of meshes){o.removeFromParent();o.geometry.dispose()}
  }
  // Study, conference and practice floors have different destinations from the ground-floor crowds.
  // Keep the lift and service desk clear; route validation rejects any furniture intersection.
  const ticks: Array<(dt:number)=>void> = []
  mountRoomWalkers({group,ox:site.x,oz:site.z,cap:hooks.cap??36,obstacles,player:hooks.player,onTick:f=>ticks.push(f)},[
    [{x:-4.6,z:-1.6},{x:-4.6,z:1.6}],
    [{x:0,z:-1.65},{x:0,z:1.65}],
    [{x:4.6,z:-1.6},{x:4.6,z:1.6}],
  ])
  group.visible=false
  return {group,obstacles,uses,site,tick:(dt:number)=>{for(const f of ticks)f(dt)}}
}
