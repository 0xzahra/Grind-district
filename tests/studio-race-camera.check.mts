import assert from 'node:assert/strict'
import * as THREE from 'three'
import { dressDriverCar } from '../src/driverCabin.ts'
import { cabinFit } from '../src/finecars.ts'
for (const id of ['cityhatch','familysedan','tourer','evcoupe','sportsaloon','supercar','hypercar']) {
  const root=new THREE.Group(), car=new THREE.Group(), camera=new THREE.PerspectiveCamera()
  root.position.set(7,0,-11);root.rotation.y=.8;root.add(car)
  const cabin=dressDriverCar(car,id), fit=cabinFit(id)
  assert.ok(fit.bonnetZ>fit.z && fit.bonnetY>0)
  cabin.toggle(true);assert.equal(cabin.inside,true)
  cabin.placeCamera(camera);const driver=camera.position.clone()
  cabin.toggle(false);cabin.placeBonnetCamera(camera)
  assert.equal(cabin.inside,false)
  assert.ok(camera.position.distanceTo(driver)>.2, id+' distinct views')
  const forward=camera.getWorldDirection(new THREE.Vector3())
  const localForward=new THREE.Vector3(0,0,1).applyQuaternion(root.quaternion)
  assert.ok(forward.dot(localForward)>.98,id+' looks down track')
  cabin.dispose()
}
console.log('PASS transformed vehicle driver and bonnet cameras')
