import assert from 'node:assert/strict'
import { studioRevolvingDoor, updateStudioDoors } from '../src/studioDoor.ts'
import { blocked, resolveCollision, PLAYER_R, type Obstacle } from '../src/physics.ts'
import { streetHeight, MEME_GALLERY_FLOOR } from '../src/galleryPlan.ts'
import { sceneBloom } from '../src/roomLighting.ts'
for(const [x,z,yaw,r,half] of [[42.17,0,-Math.PI/2,1.18,1.9],[-19.8,20.96,Math.PI,1.23,2],[120,1415.85,Math.PI,2.1,2.5]]){
 const obstacles:Obstacle[]=[]
 const root=studioRevolvingDoor(x!,z!,yaw!,r!,3,obstacles,half!)
 assert.equal(root.name,'studio-automatic-glass-door');assert.equal(obstacles.length,4)
 const [c,s]=[Math.cos(yaw!),Math.sin(yaw!)]
 const pt=(u:number,v:number)=>({x:x!+u*c+v*s,z:z!-u*s+v*c})
 assert.ok(blocked(obstacles,x!,z!,PLAYER_R)||x!>62)
 // Closed leaf and fixed side panes stop movement before the visible glass.
 for(const u of [0,half!-.25]){
  const p=pt(u,1.1),v={x:-s*3,z:-c*3}
  for(let i=0;i<20;i++){p.x+=v.x*.05;p.z+=v.z*.05;resolveCollision(p,v,obstacles,PLAYER_R,true)}
  assert.ok((p.x-x!)*s+(p.z-z!)*c>.3)
 }
 // Near player makes both leaves slide, freeing the middle without disabling fixed panes.
 for(let i=0;i<10;i++)updateStudioDoors(obstacles,pt(0,2.2),.05)
 const p=pt(0,1.1),v={x:-s*3,z:-c*3}
 for(let i=0;i<20;i++){p.x+=v.x*.05;p.z+=v.z*.05;resolveCollision(p,v,obstacles,PLAYER_R,true)}
 assert.ok((p.x-x!)*s+(p.z-z!)*c<-.8)
 for(let i=0;i<10;i++)updateStudioDoors(obstacles,pt(0,5),.05)
 const close=pt(0,1.1),cv={x:-s*3,z:-c*3}
 for(let i=0;i<20;i++){close.x+=cv.x*.05;close.z+=cv.z*.05;resolveCollision(close,cv,obstacles,PLAYER_R,true)}
 assert.ok((close.x-x!)*s+(close.z-z!)*c>.3)
}
assert.equal(streetHeight(48,0),MEME_GALLERY_FLOOR.y)
assert.equal(streetHeight(51,-5),MEME_GALLERY_FLOOR.y)
assert.equal(streetHeight(41,0),.04)
assert.ok(sceneBloom(1).strength<=.12)
assert.ok(sceneBloom(0).threshold>=1.4)
console.log('PASS closed glass collisions, two-sided automatic entry, safe reclose, shared Meme floor height, restrained bloom')
