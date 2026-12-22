import * as T from 'three'
import {createInteriors} from '../../src/interiors.ts'
import {studioFloorBounds, STUDIO_UPPER} from '../../src/studioUpperFloors.ts'
import {blocked} from '../../src/physics.ts'
import {loadSave} from '../../src/state.ts'
loadSave('low')
const scene=new T.Scene();scene.background=new T.Color(0xf8f4e8)
let pos={x:0,z:0},lastPanel=''
const noop=()=>{}
const rooms=createInteriors(scene,{player:()=>pos,toast:noop,openPanel:p=>{lastPanel=p},bank:tab=>{assert(tab==='etf','wrong ETF tab');lastPanel='bank'},dine:()=>{lastPanel='dine'},onLook:noop,busy:(_,x,z)=>{pos={x,z}},sit:noop})
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1280,720);document.body.append(r.domElement)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;r.outputColorSpace=T.SRGBColorSpace
scene.add(new T.HemisphereLight(0xfff7dc,0x655a48,0.6))
const cam=new T.PerspectiveCamera(54,1280/720,.06,100)
const assert=(x,m)=>{if(!x)throw Error(m)}
function withinFree(x,z){const b=rooms.bounds();return !blocked(rooms.obstacles().map(o=>({...o,x:o.x-b.x,z:o.z-b.z})),x-b.x,z-b.z,.28)}
function click(id){const u=rooms.uses().find(x=>x.id===id);assert(u?.use,'Missing '+id);u.use()}
function test(){
 const result=[]
 for(const id of Object.keys(STUDIO_UPPER)){
  const start=rooms.enter(id);const g=rooms.bounds();if(id==='hospital'||id==='mempool'){assert(rooms.roomFor(id==='hospital'?'hospital':'trench')===id,'street entrance not mapped');assert(withinFree(start.x,start.z),'blocked spawn');click('studio-civic-services');assert(lastPanel===(id==='hospital'?'hospital':'trench'),'old services route missing')}assert(rooms.uses().find(x=>x.id==='public-floor-up'),'ground lift missing')
  click('public-floor-up');let b=rooms.bounds(),s=studioFloorBounds(id,1)
  assert(b.x===s.x&&b.z===s.z,'wrong bounds');assert(rooms.floorY(pos.x,pos.z)===0,'wrong upper height')
  assert(withinFree(pos.x,pos.z),'blocked upper arrival');assert(rooms.obstacles().length>0&&rooms.uses().find(x=>x.id==='public-floor-down'),'missing collision or ground return')
  click('public-floor-action');assert(lastPanel===STUDIO_UPPER[id][0].panel,'existing panel not opened')
  if(STUDIO_UPPER[id].length>1){
    click('public-floor-next');s=studioFloorBounds(id,2);b=rooms.bounds();assert(b.x===s.x&&b.z===s.z,'wrong floor three bounds')
    click('public-floor-prev');assert(rooms.bounds().z===studioFloorBounds(id,1).z,'previous floor failed')
  }
  click('public-floor-down');assert(rooms.bounds().x===g.x&&rooms.bounds().z===g.z,'return ground failed');assert(withinFree(pos.x,pos.z),'blocked ground arrival '+id)
  rooms.exit(0,0);assert(rooms.inside===null,'exit failed')
  result.push(id)
 }
 return result
}
async function shot(id,level){
 rooms.enter(id);click('public-floor-up');if(level===2)click('public-floor-next')
 if(id==='bank'||id==='barakah'){const room=scene.getObjectByName('Studio upper '+id+' '+level),required=id==='bank'?2:4;let count=0;for(let waited=0;waited<20000;waited+=250){count=0;room?.traverse(x=>{if(x.name==='hall-crowd')count+=x.count??1});if(count>=required)break;await new Promise(r=>setTimeout(r,250))}assert(count>=required,'missing seated visitors '+id+' '+count)}
 const s=studioFloorBounds(id,level)
 cam.position.set(s.x-6.6,2.1,s.z+.1);cam.lookAt(s.x+2,1.55,s.z-.3);r.render(scene,cam)
 const b=r.domElement.toDataURL('image/webp',.84).split(',')[1];rooms.exit(0,0);return b
}
function ground(id){const at=rooms.enter(id);cam.position.set(at.x-.7,2.35,at.z);cam.lookAt(at.x+5,1.55,at.z);r.render(scene,cam);const b=r.domElement.toDataURL('image/webp',.84).split(',')[1];rooms.exit(0,0);return b}
globalThis.upperQA={test,shot,ground};globalThis.ready=true
