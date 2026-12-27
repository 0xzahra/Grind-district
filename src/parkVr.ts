/** Original luxury arcade pavilion. Its simulation code loads only when a pod is used. */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeStatic } from './batch.ts'
import type { Arch } from './homes.ts'
import type { ParkCtx } from './parkPlus.ts'
import { cube, put, sign, std, glow } from './travel.ts'
import { VR_PAVILION, VR_FLOOR, type VrTheme } from './parkVrModel.ts'
export { VR_PAVILION } from './parkVrModel.ts'
export function buildParkVr(A:Arch,X:ParkCtx) {
  const {x,z,w,d,entryZ}=VR_PAVILION
  const g=new THREE.Group();g.name='Grind Immersion VR arcade';g.position.set(x,0,z);A.add(0,g)
  const stone=std(0xe7dac3,.62),green=std(0x173e32,.38,.18),gold=std(0xc6a36b,.34,.6),dark=std(0x162522,.55),leather=std(0x507b69,.83),cyan=glow(0x5cf3d1),blue=glow(0x88aaff),opal=glow(0xffe9be)
  const b=(W:number,H:number,D:number,m:THREE.Material,xx:number,yy:number,zz:number)=>cube(g,W,H,D,m,xx,yy,zz,false)
  b(w+2*VR_FLOOR.margin,VR_FLOOR.plinth,d+2*VR_FLOOR.margin,stone,0,VR_FLOOR.plinth/2,0);b(w,.05,d,dark,0,VR_FLOOR.top-.025,0)
  b(VR_FLOOR.pathWidth,VR_FLOOR.approach,VR_FLOOR.pathLength,stone,0,VR_FLOOR.approach/2,d/2+VR_FLOOR.pathLength/2);b(w+.55,.22,d+.55,stone,0,4.25,0)
  b(w+.65,.08,d+.65,gold,0,4.4,0);b(w+.25,.22,.18,green,0,3.87,d/2+.08)
  b(w+.4,.045,.1,cyan,0,3.74,d/2+.18)
  for(const xx of [-w/2,w/2])for(const zz of [-d/2,d/2]) {b(.27,4.15,.27,green,xx,2.1,zz);b(.08,3.7,.08,gold,xx,2.02,zz+.15)}
  A.wall(0,x-w/2,z-d/2,x+w/2,z-d/2,4.05,dark)
  A.wall(0,x-w/2,z-d/2,x-w/2,z+d/2,4.05,'glass')
  A.wall(0,x+w/2,z-d/2,x+w/2,z+d/2,4.05,'glass')
  A.wall(0,x-w/2,z+d/2,x+w/2,z+d/2,3.65,'glass',[[x-1.35,x+1.35]])
  const name=sign('GRIND IMMERSION  •  VR ARCADE',7.8,.61,{bg:'#123e35',fg:'#f2dab0',weight:800,glowing:true});name.position.set(0,3.99,d/2+.21);g.add(name)
  const welcome=sign('CHOOSE YOUR WORLD',3.5,.4,{bg:'#173e32',fg:'#e9d8ac'});welcome.position.set(0,2.85,-d/2+.16);g.add(welcome)
  for(const s of [-1,1]) {b(.08,.045,d-.48,cyan,s*(w/2-.55),.23,0);b(.08,.045,d-.55,opal,s*(w/2-.55),4.05,0)}
  const modes:[number,VrTheme|'district',string,THREE.Material][]=[[-3.1,'orbit','01  ORBIT RUN',blue],[0,'district','03  DISTRICT EXPLORER',opal],[3.1,'reef','02  REEF DRIFT',cyan]]
  let close: (()=>void)|null=null, opening=false, disposed=false
  X.onLeave(()=>{disposed=true;close?.();close=null})
  for(const [px,mode,label,accent] of modes){
    const pod=new THREE.Group();pod.position.set(px,0,-1.55);g.add(pod)
    const p=(W:number,H:number,D:number,m:THREE.Material,xx:number,y:number,zz:number)=>put(pod,new RoundedBoxGeometry(W,H,D,2,Math.min(.095,W/4,H/4,D/4)),m,xx,y,zz,false)
    p(2.75,.26,3.25,green,0,.33,0);p(2.58,.055,3.08,gold,0,.49,0)
    p(2.38,2.5,.25,green,0,1.84,-1.37)
    p(2.1,1.46,.09,dark,0,2.12,-1.17)
    for(const s of [-1,1]){p(.13,2.42,.23,accent,s*1.16,1.88,-1.23);p(.13,1.65,.30,green,s*1.18,1.39,.96)}
    p(2.4,.12,2.57,green,0,3.05,-.16);p(2.08,.05,.065,accent,0,2.98,.99)
    p(.98,.20,1.2,dark,0,.64,.28);p(.92,.17,1.04,leather,0,.81,.17)
    p(.93,1.0,.18,leather,0,1.27,.67);p(.64,.30,.22,leather,0,1.92,.66)
    for(const s of [-1,1]){p(.12,.43,.92,dark,s*.53,1.04,.18);p(.10,.07,.88,gold,s*.53,1.29,.18)}
    const control=p(.43,.12,.27,gold,0,1.02,-.66);control.rotation.x=-.15
    p(.48,.22,.28,dark,0,1.12,-.61);p(.35,.07,.06,accent,0,1.16,-.44)
    const screen=sign(mode==='orbit'?'ORBIT RUN':mode==='reef'?'REEF DRIFT':'EXPLORE CITY',1.76,1.02,{bg:mode==='orbit'?'#172c59':'#123c46',fg:'#e6f8ff',glowing:true});screen.position.set(0,2.14,-1.105);pod.add(screen)
    const placard=sign(label,2.24,.32,{bg:'#123e35',fg:'#f2dab0',glowing:true});placard.position.set(0,1.01,1.69);pod.add(placard)
    A.block(0,{x0:x+px-1.4,x1:x+px+1.4,z0:z-3.25,z1:z+.08})
    A.use(0,{id:'park-vr-'+mode,x:x+px,z:z+.93,r:1.8,title:mode==='orbit'?'Orbit Run simulator':mode==='reef'?'Reef Drift simulator':'District Explorer simulator',body:mode==='district'?'Explore the actual city from a first-person view, without changing your real position. Free; no headset or wallet.':'A free first-person 3D simulator. Steer through glowing gates. No headset, wallet or download needed.',enter:'Play simulator',use:()=>{
      if(opening||close||disposed)return
      if(mode==='district'){window.dispatchEvent(new CustomEvent('gd:district-explorer'));return}
      opening=true
      void import('./parkVrExperience.ts').then(({openVrExperience})=>{
        if(disposed)return
        close=openVrExperience(mode,()=>{close=null})
      }).catch(()=>X.toast('Simulator is unavailable on this graphics device. Try the other park attractions.')).finally(()=>{opening=false})
    }})
  }
  // Front desk, padded waiting bench and framed wayfinding. No entry charge.
  b(1.35,1,.72,green,0,.7,-4.45);b(1.48,.08,.80,stone,0,1.25,-4.45);b(1.38,.038,.04,gold,0,.64,-4.05)
  A.block(0,{x0:x-.72,x1:x+.72,z0:z-4.85,z1:z-4.05})
  for(const s of [-1,1]){
    b(2.25,.38,.60,leather,s*3.9,.40,3.95);b(2.25,.50,.14,green,s*3.9,.80,4.22)
    for(const q of [-.87,.87])b(.075,.25,.075,gold,s*3.9+q,.22,3.97)
    A.block(0,{x0:x+s*3.9-1.2,x1:x+s*3.9+1.2,z0:z+3.59,z1:z+4.29})
  }
  A.use(0,{id:'park-vr-welcome',x,z:entryZ,r:1.8,title:'Grind Immersion',body:'Walk inside to choose Orbit Run, Reef Drift or District Explorer. All three simulators are free to play and use browser controls.',enter:'Explore the arcade',use:()=>X.toast('Walk through the entrance and tap a simulator pod.')})
  mergeStatic(g)
}
