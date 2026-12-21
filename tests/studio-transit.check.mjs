import * as THREE from 'three'
import assert from 'node:assert/strict'
import {fineCar,cabinFit,FINE_CARS} from '../src/finecars.ts'
import {dressDriverCar} from '../src/driverCabin.ts'
import {coachKit,platformKit} from '../src/metroCoach.ts'
for(const id of FINE_CARS) {
  const x=fineCar(id),c=dressDriverCar(x,id),f=cabinFit(id),cam=new THREE.PerspectiveCamera(52,1,.1,260)
  c.toggle(true);c.update(.4,6,14,true);c.placeCamera(cam)
  assert.equal(c.inside,true);assert.equal(x.getObjectByName('road-glazing').visible,false)
  assert(x.getObjectByName('road-taillamp').material.emissiveIntensity>1)
  assert(x.getObjectByName('steering wheel').rotation.z<0)
  assert(cam.position.y>f.base && cam.position.y<f.roof);assert(cam.getWorldDirection(new THREE.Vector3()).z>.9)
  c.toggle(false);assert(x.getObjectByName('road-glazing').visible);assert.equal(c.inside,false)
  c.dispose()
}
const c=coachKit(10.4),p=platformKit();assert(c.fixed.geometry.getAttribute('color').count>500);assert(p.geometry.getAttribute('position').count>200);assert(c.leaves[0].position.z<c.leaves[1].position.z)
console.log('PASS',FINE_CARS.length,'driveable cars checked for cabin sightline, steering and brake lights; merged metro and platform geometry complete.')
