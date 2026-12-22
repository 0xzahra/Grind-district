import assert from 'node:assert/strict'
Object.assign(globalThis,{__STUDIO_TITLE__:true})
const {CAR_KINDS,carGeometry,carLength,carColour}=await import('../src/cars.ts')
for(const kind of CAR_KINDS){
 const g=carGeometry(kind)
 assert.equal(g.length,carLength(kind))
 assert.equal(g.body.groups.length,0,'body/trim stays one draw')
 assert.equal(g.lamps.groups.length,0,'lights stay one draw')
 g.lamps.computeBoundingBox()
 assert(g.lamps.boundingBox!.max.z>g.length/2+.09,kind+' visible front LED')
 assert(g.lamps.boundingBox!.min.z<-(g.length/2+.09),kind+' visible rear lamp')
 assert(Number.isFinite(carColour(kind,3)))
}
console.log('PASS eight traffic shapes, shell-clear lights, merged trim and stable car lengths')
