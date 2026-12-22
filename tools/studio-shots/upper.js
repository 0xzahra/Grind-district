import * as T from 'three'
import {createInteriors} from '../../src/interiors.ts'
import {studioFloorBounds, STUDIO_UPPER} from '../../src/studioUpperFloors.ts'
import {loadSave} from '../../src/state.ts'
loadSave('low')
const scene=new T.Scene();scene.background=new T.Color(0xf8f4e8)
let pos={x:0,z:0},lastPanel=''
const noop=()=>{}
const rooms=createInteriors(scene,{player:()=>pos,toast:noop,openPanel:p=>{lastPanel=p},onLook:noop,busy:(_,x,z)=>{pos={x,z}},sit:noop})
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(720,405);document.body.append(r.domElement)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.outputColorSpace=T.SRGBColorSpace
scene.add(new T.HemisphereLight(0xfff7dc,0x655a48,0.6))
const cam=new T.PerspectiveCamera(54,720/405,.06,100)
const assert=(x,m)=>{if(!x)throw Error(m)}
function click(id){const u=rooms.uses().find(x=>x.id===id);assert(u?.use,'Missing '+id);u.use()}
function test(){
 const result=[]
 for(const id of Object.keys(STUDIO_UPPER)){
  rooms.enter(id);const g=rooms.bounds();assert(rooms.uses().find(x=>x.id==='public-floor-up'),'ground lift missing')
  click('public-floor-up');let b=rooms.bounds(),s=studioFloorBounds(id,1)
  assert(b.x===s.x&&b.z===s.z,'wrong bounds');assert(rooms.floorY(pos.x,pos.z)===0,'wrong upper height')
  assert(rooms.obstacles().length>0&&rooms.uses().find(x=>x.id==='public-floor-down'),'missing collision or ground return')
  click('public-floor-action');assert(lastPanel===STUDIO_UPPER[id][0].panel,'existing panel not opened')
  if(STUDIO_UPPER[id].length>1){
    click('public-floor-next');s=studioFloorBounds(id,2);b=rooms.bounds();assert(b.x===s.x&&b.z===s.z,'wrong floor three bounds')
    click('public-floor-prev');assert(rooms.bounds().z===studioFloorBounds(id,1).z,'previous floor failed')
  }
  click('public-floor-down');assert(rooms.bounds().x===g.x&&rooms.bounds().z===g.z,'return ground failed')
  rooms.exit(0,0);assert(rooms.inside===null,'exit failed')
  result.push(id)
 }
 return result
}
function shot(id,level){
 rooms.enter(id);click('public-floor-up');if(level===2)click('public-floor-next')
 const s=studioFloorBounds(id,level)
 cam.position.set(s.x-6.6,2.1,s.z+.1);cam.lookAt(s.x+2,1.55,s.z-.3);r.render(scene,cam)
 const b=r.domElement.toDataURL('image/webp',.84).split(',')[1];rooms.exit(0,0);return b
}
globalThis.upperQA={test,shot};globalThis.ready=true
