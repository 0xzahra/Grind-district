import assert from 'node:assert/strict'
import * as THREE from 'three'
import {cityOverviewFit,outerDistrictFit,overviewInput,overviewPose,overviewZoom} from '../src/cityOverview.ts'
for(const [w,h,fov] of [[390,844,57],[1280,800,50]]){
 const s={x:0,z:0,yaw:Math.PI*.85,pitch:1.35,distance:cityOverviewFit(w/h,fov)}
 const c=new THREE.PerspectiveCamera(fov,w/h,.1,850),p=overviewPose(s);c.position.set(p.x,p.y,p.z);c.lookAt(0,0,0);c.updateMatrixWorld();
 for(const x of [-62,62])for(const z of [-62,62]){const pt=new THREE.Vector3(x,0,z).project(c);assert(Math.abs(pt.x)<1&&Math.abs(pt.y)<1,`entire city fits ${w}x${h}`)}
 const d=s.distance;overviewZoom(s,-80);assert(s.distance<d);overviewZoom(s,80);assert(Math.abs(s.distance-d)<1e-5)
 const yaw=s.yaw;overviewInput(s,{x:1,y:0,lookX:100,lookY:-1000,zoom:0},.1);assert.notEqual(s.yaw,yaw);assert(s.pitch<=1.55);assert(Math.abs(s.x)+Math.abs(s.z)>0)
}
console.log('PASS 390×844 and 1280×800 full central city fit, orbit, bounded zoom and pan')

const wide={x:0,z:128,yaw:0,pitch:1.14,distance:outerDistrictFit(1.6,52),wide:true};overviewInput(wide,{x:0,y:0,lookX:0,lookY:0,zoom:0},.05);assert.equal(wide.z,128);assert.ok(wide.distance>350);overviewZoom(wide,1000);assert.ok(wide.distance<=620);console.log('PASS expanded scenic outskirts overview retains its center and camera bounds')
