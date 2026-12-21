import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { paintStudioPavers } from './studioStreets.ts'

// Same park walkways and fountain apron: centre x/z, width and depth in metres.
export const PARK_PLAZA_WALKS = [[-127,128,3,16],[-138,140,3,50],[-138,140,52,3]] as const
export const PARK_WEST_WALKS = [[-186,172,56,3],[-212,152,3,40],[-256,153,84,3],[-186.5,175,52,3]] as const
export const PARK_FOUNTAIN_WALK = { x:-138,z:140,inner:5.5,outer:8 } as const

const UV_X = 6
const UV_Z = 6.72
const PATH_Y = .006
const RING_Y = .008

/** One reusable Campus-style limestone atlas. Each repeat is four slabs by eight courses. */
export function studioParkAtlas(g: CanvasRenderingContext2D) {
  const unit=64, rows=8*unit*.56
  g.save()
  g.scale(1,256/rows)
  paintStudioPavers(g,0,0,256,rows,unit)
  g.restore()
}

/** Project all paths and the curved fountain apron into the same grid, never stretching a long path. */
export function parkPavingUV(geometry: THREE.BufferGeometry) {
  const p=geometry.getAttribute('position'), uv=geometry.getAttribute('uv')
  for(let i=0;i<uv.count;i++) uv.setXY(i,p.getX(i)/UV_X,-p.getZ(i)/UV_Z)
  return geometry
}

export function parkPavingGeometry() {
  const rects=[...PARK_PLAZA_WALKS,...PARK_WEST_WALKS].map(([x,z,w,d])=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2}))
  const xEdges=[...new Set(rects.flatMap(q=>[q.minX,q.maxX]))].sort((a,b)=>a-b)
  const zEdges=[...new Set(rects.flatMap(q=>[q.minZ,q.maxZ]))].sort((a,b)=>a-b)
  const pieces: THREE.BufferGeometry[]=[]
  // Subdivide the original cross paths into a union with no duplicate faces at their intersections.
  for(let i=1;i<xEdges.length;i++) for(let j=1;j<zEdges.length;j++) {
    const x0=xEdges[i-1]!,x1=xEdges[i]!,z0=zEdges[j-1]!,z1=zEdges[j]!
    const x=(x0+x1)*.5,z=(z0+z1)*.5
    if(!rects.some(q=>x>q.minX&&x<q.maxX&&z>q.minZ&&z<q.maxZ)) continue
    pieces.push(parkPavingUV(new THREE.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2).translate(x,PATH_Y,z)))
  }
  // Preserve the built ring's original 2 mm elevation over the crossing path, with matching stone at the join.
  const {x,z,inner,outer}=PARK_FOUNTAIN_WALK
  pieces.push(parkPavingUV(new THREE.RingGeometry(inner,outer,40).rotateX(-Math.PI/2).translate(x,RING_Y,z)))
  const geometry=mergeGeometries(pieces)!
  geometry.computeBoundingSphere()
  for(const p of pieces) p.dispose()
  return geometry
}

export function studioParkGround() {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  const material=new THREE.MeshStandardMaterial({color:0xe0d6c2,roughness:.95})
  if(ctx) {
    studioParkAtlas(ctx)
    const stone=new THREE.CanvasTexture(canvas)
    stone.colorSpace=THREE.SRGBColorSpace
    stone.wrapS=stone.wrapT=THREE.RepeatWrapping
    stone.anisotropy=4
    material.color.setHex(0xffffff)
    material.map=stone
    const free=()=>{stone.dispose();material.removeEventListener('dispose',free)}
    material.addEventListener('dispose',free)
  }
  const mesh=new THREE.Mesh(parkPavingGeometry(),material)
  mesh.name='studio-park-limestone-walks'
  mesh.receiveShadow=true
  return mesh
}
