// Fitted joinery for the Campus interior. Built on first entry only. Physical walls,
// named entrances and their original interaction points stay in the room builder.
import * as THREE from 'three'
import type { HallCtx } from './halls.ts'
import { houseplantGeometry, houseplantMaterial } from './trees.ts'

type Finish = 'stone' | 'jade' | 'gold' | 'cloth' | 'glass' | 'opal'
type Part = [x: number, bottom: number, z: number, width: number, height: number, depth: number]
export function fitCampusHall(c: HallCtx) {
  const panels:number[]=[]
  const pieces: Record<Finish, Part[]> = {stone:[],jade:[],gold:[],cloth:[],glass:[],opal:[]}
  const put = (k: Finish, ...p: Part) => pieces[k].push(p)
  // Glazing is real see-through glass with no transmission buffer, lights or mirror pass.
  // Opaque bays behind the two existing lecture screens conceal their backs.
  function bay(at: number, a: number, b: number) {
    const n = Math.max(1, Math.round((b - a) / 3.9)), step = (b - a) / n, face = at < 0 ? 1 : -1
    for (let i=0; i<n; i++) {
      const x = a + step*(i+.5), clear = step - .36, zFace = at + face*.13
      const boardBehind = at < 0 && [-9,11].some(mid => Math.abs(mid-x) < 4.3+step/2)
      put('stone',x,0,at,step,.72,.20)
      put('stone',x,3.24,at,step,c.H-3.24,.20)
      for (const edge of [-1,1]) put('stone',x+edge*(step/2-.09),.72,at,.18,2.52,.20)
      if (boardBehind) {
        panels.push(x)
        put('stone',x,.72,at,clear,2.52,.20)
        // Banded, recessed emerald panels over a limestone dado.
        put('jade',x,.84,zFace,clear-.16,1.92,.046)
        for(const y of [.93,2.66]) put('gold',x,y,zFace+face*.027,clear-.36,.016,.012)
      } else {
        put('glass',x,.72,at,clear,2.52,.026)
        put('jade',x,.72,at,clear,.08,.15)
        put('jade',x,3.16,at,clear,.08,.15)
        for(const edge of [-1,1]) put('jade',x+edge*(clear/2-.035),.72,at,.07,2.52,.14)
        put('jade',x,.72,at,.045,2.52,.105)
        put('gold',x,2.76,at,clear,.04,.115)
      }
      put('gold',x,.69,zFace,step-.02,.026,.03)
      put('jade',x,.03,zFace,step-.02,.095,.035)
    }
  }
  // Waiting seats are fixed to previously blank stretches of SOUTH wall, never to
  // a doorway. The closest cushion edge stays 1.4 m from the corridor centre.
  function banquette(x: number) {
    const z=1.83, width=2.44
    put('jade',x,.13,z,width-.15,.25,.50)
    put('gold',x,.115,z,width-.24,.032,.47)
    put('cloth',x,.38,z,width,.12,.54)
    put('cloth',x,.47,2.03,width,.41,.13)
    for(const dx of [-1,1]) put('gold',x+dx*(width/2+.01),.32,z,.045,.25,.52)
    for (const dx of [-.41,.41]) put('jade',x+dx,.499,z,.016,.002,.50)
    c.obstacles.push({kind:'box',x:c.ox+x,z:c.oz+z,hx:width/2+.03,hz:.29})
    for (const [i,dx] of [-.68,.68].entries()) c.seat('concourse-'+x+'-'+i,'Concourse bench',x+dx,z-.075,Math.PI,.50)
  }
  function finish() {
    // A fluted desk with a shadow plinth and honed stone top; the old desk remains
    // underneath at exactly the same spot, with its original obstacle and route.
    put('jade',-14.2,.03,1.60,2.61,.95,.71)
    for (let i=0;i<22;i++) put('cloth',-15.43+i*.117,.15,1.232,.042,.68,.04)
    put('gold',-14.2,.89,1.60,2.66,.027,.74)
    put('stone',-14.2,.925,1.60,2.72,.112,.80)
    put('gold',-14.2,.10,1.238,2.52,.024,.045)
    // The long central line and floor cross-joints read as one stone promenade.
    for(const z of [-1.23,1.23]) put('gold',0,.018,z,39.3,.004,.025)
    banquette(-4.25); banquette(13.05)
    // The destination wall is visible from the entrance and remains clear of all doors.
    put('jade',19.91,.22,0,.09,3.38,3.45)
    for(const z of [-1.55,1.55]) put('gold',19.854,.35,z,.024,3.05,.029)
    for(const y of [.35,3.38]) put('gold',19.854,y,0,.024,.03,3.13)
    // Perimeter cove bands and three low-profile pendant bars replace the old globes;
    // emissive material rather than additional dynamic lights.
    for(const z of [-2.13,2.13]) put('opal',0,3.78,z,39.5,.035,.08)
    for(const x of [-11,0,11]) {
      for(const z of [-.62,.62]) put('gold',x,4.36,z,.027,.80,.027)
      put('gold',x,4.31,0,.14,.08,1.60)
      put('opal',x,4.28,0,.095,.05,1.48)
    }
    const planting=[[-15.25,-1.90],[-2.55,1.92],[14.85,1.92],[16.75,-1.88]] as const
    for(const [x,z] of planting) {
      put('stone',x,.04,z,.56,.48,.48);put('gold',x,.49,z,.57,.048,.49);put('jade',x,.54,z,.50,.015,.43)
      put('gold',x,.55,z,.026,.64,.026)
      c.obstacles.push({kind:'box',x:c.ox+x,z:c.oz+z,hx:.29,hz:.25})
    }
    const glass = new THREE.MeshStandardMaterial({color:0xc9e5dc,roughness:.15,metalness:.03,transparent:true,opacity:.14,depthWrite:false})
    const mats = {stone:c.std(0xe9d9bb,.78),jade:c.std(0x134438,.57,.07),gold:c.std(0xc9a96a,.39,.4),
      cloth:c.std(0x356758,.92),glass,opal:new THREE.MeshBasicMaterial({color:0xffedc4})}
    const unit = new THREE.BoxGeometry(), t = new THREE.Object3D()
    const group = new THREE.Group(); group.name='Campus concourse joinery'
    for (const [k,parts] of Object.entries(pieces) as [Finish,Part[]][]) {
      if(!parts.length) continue
      const m = new THREE.InstancedMesh(unit,mats[k],parts.length)
      parts.forEach(([x,y,z,w,h,d],i)=>{ t.position.set(x,y+h/2,z); t.scale.set(w,h,d);t.updateMatrix();m.setMatrixAt(i,t.matrix) })
      m.name='Campus '+k; m.castShadow=false;m.receiveShadow=k!=='glass'&&k!=='opal';m.computeBoundingSphere();group.add(m)
    }
    const leaves=new THREE.InstancedMesh(houseplantGeometry(23,1.38,.62),houseplantMaterial(),planting.length)
    planting.forEach(([x,z],i)=>{t.position.set(x,.54,z);t.rotation.y=i*1.62;t.scale.set(1,1,1);t.updateMatrix();leaves.setMatrixAt(i,t.matrix)})
    leaves.computeBoundingSphere();leaves.name='Campus planter leaves';group.add(leaves)
    // The wayfinding plaques and small original student prints share one atlas and one draw. The plan really
    // matches the two theatres north and two classrooms plus library south of the hall.
    const atlas=c.canvasTex(1024,512,(g)=>{
      g.fillStyle='#153f34';g.fillRect(0,0,512,512)
      g.strokeStyle='#d4b475';g.lineWidth=3;g.strokeRect(10,10,492,360)
      g.textAlign='center';g.fillStyle='#fff6df';g.font='600 43px Georgia,serif';g.fillText('Campus',256,71)
      g.fillStyle='#d4b475';g.font='600 17px system-ui';g.fillText('LEARNING CONCOURSE',256,105)
      g.fillStyle='#488574';g.fillRect(50,139,198,49);g.fillRect(257,139,205,49)
      g.fillStyle='#f8f4e8';g.font='600 17px system-ui';g.fillText('Theatre A',149,171);g.fillText('Theatre B',359,171)
      g.strokeStyle='#d4b475';g.lineWidth=3;g.beginPath();g.moveTo(51,203);g.lineTo(462,203);g.stroke()
      g.fillStyle='#488574';[[50,130],[190,130],[330,132]].forEach(([x,w])=>g.fillRect(x!,220,w!,47))
      g.fillStyle='#f8f4e8';g.fillText('Class 1',115,250);g.fillText('Class 2',255,250);g.fillText('Library',396,250)
      g.fillStyle='#ddd0b0';g.font='16px system-ui';g.fillText('Courses desk  ·  West entrance',256,322)
      g.fillStyle='#f8f4e8';g.fillRect(0,384,512,128);g.fillStyle='#183e31'
      g.font='bold 60px Georgia,serif';g.fillText('Courses',256,472)
      const labels=['NETWORKS','EXCHANGE','OWNERSHIP']
      labels.forEach((label,j)=>{
        g.save();g.translate(516+j*168,8);g.fillStyle=['#274b43','#eadfc6','#316558'][j]!;g.fillRect(0,0,160,258)
        const ink=['#e4d1a3','#36624e','#e9debd'][j]!;g.strokeStyle=ink;g.fillStyle=ink;g.lineWidth=1.8;g.strokeRect(7,7,146,244)
        g.save();g.beginPath();g.rect(12,25,136,157);g.clip()
        for(let k=0;k<7;k++) {g.beginPath();if(j===0)g.arc(80,113,12+k*9,Math.PI*.95,Math.PI*2.34)
          else if(j===1){g.moveTo(9,68+k*11);g.bezierCurveTo(60,15+k*8,91,178+k*5,152,95+k*9)}
          else{g.moveTo(16+k*6,159-k*4);g.lineTo(16+k*6,72-k*4);g.lineTo(82+k*6,48-k*4);g.lineTo(82+k*6,135-k*4);g.closePath()}g.stroke()}
        g.restore();g.textAlign='left';g.font='bold 13px system-ui';g.fillText(['Who connects us?','Where is the fee?','Who holds the key?'][j]!,15,204)
        g.font='bold 16px system-ui';g.fillText(label,15,231);g.restore()
      })
    })
    const ink = new THREE.MeshBasicMaterial({map:atlas, toneMapped:false})
    const points:number[]=[], coords:number[]=[], indices:number[]=[]
    const plaque=(w:number,h:number,x:number,y:number,z:number,ry:number,left:number,top:number,right:number,bottom:number)=>{
      const idx=points.length/3
      for(const [sx,sy] of [[-1,1],[1,1],[-1,-1],[1,-1]] as const) {
        points.push(x+sx*w*.5*Math.cos(ry),y+sy*h*.5,z-sx*w*.5*Math.sin(ry))
        coords.push((sx===-1?left:right)/1024,1-(sy===1?top:bottom)/512)
      }
      indices.push(idx,idx+2,idx+1,idx+2,idx+3,idx+1)
    }
    plaque(2.65,1.98,19.842,1.95,0,-Math.PI/2,1,1,511,383)
    plaque(.61,.155,-15.514,.71,1.6,-Math.PI/2,1,385,511,511)
    panels.forEach((x,i)=>{ const j=i%3; plaque(1.02,1.61,x,1.80,-2.130,0,517+j*168,9,675+j*168,265) })
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    ge.setAttribute('uv',new THREE.Float32BufferAttribute(coords,2));ge.setIndex(indices);ge.computeBoundingSphere()
    const lettering=new THREE.Mesh(ge,ink);lettering.name='Campus directory and student studies';group.add(lettering)
    c.group.add(group)
  }
  return {bay,finish}
}
