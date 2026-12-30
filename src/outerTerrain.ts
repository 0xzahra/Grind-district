import * as THREE from 'three'
import { LAND_WIDTH,LAND_NORTH,LAND_SOUTH,CITY_HALF_WIDTH,CITY_SOUTH,landHeight,landTone } from './outerTerrainPlan.ts'
import { OUTER_GRID,OUTER_ROAD_Z } from './outerDistrictPlan.ts'
/** One continuous soil/grass heightfield, a nonrepeating baked street map, and
 * no extra lights. Natural mountain ridges rise well beyond the playable city. */
export function createOuterTerrain(scene:THREE.Scene,graphics:'low'|'medium'|'high'){
 const depth=LAND_SOUTH-LAND_NORTH
 const tile=document.createElement('canvas');tile.width=2048;tile.height=Math.round(tile.width*depth/LAND_WIDTH)
 const g=tile.getContext('2d')!,small=document.createElement('canvas');small.width=384;small.height=256
 const ctx=small.getContext('2d')!,image=ctx.createImageData(small.width,small.height)
 for(let j=0;j<small.height;j++)for(let i=0;i<small.width;i++){
  const x=(i+.5)/small.width*LAND_WIDTH-LAND_WIDTH/2,z=LAND_NORTH+(j+.5)/small.height*depth
  const tone=landTone(x,z),idx=(j*small.width+i)*4
  image.data[idx]=tone[0]!;image.data[idx+1]=tone[1]!;image.data[idx+2]=tone[2]!;image.data[idx+3]=255
 }
 ctx.putImageData(image,0,0);g.drawImage(small,0,0,tile.width,tile.height)
 const scale=tile.width/LAND_WIDTH,px=(x:number)=>(x+LAND_WIDTH/2)*scale,py=(z:number)=>(z-LAND_NORTH)*scale
 // Speckled soil, not repeating square plots. The seeded grain is baked once.
 let seed=38413;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
 for(let i=0;i<35000;i++){g.fillStyle=i%3?'rgba(77,66,42,.082)':'rgba(228,209,170,.14)';g.fillRect(rnd()*tile.width,rnd()*tile.height,.7+rnd()*2.1,.7+rnd()*1.5)}
 // Connected arterial roads, with short, offset local branches rather than
 // drawing a full planning grid across every patch of soil.
 const drawStreet=(x0:number,z0:number,x1:number,z1:number,major:boolean)=>{
  const horizontal=Math.abs(x1-x0)>Math.abs(z1-z0),midX=(x0+x1)/2,midZ=(z0+z1)/2
  const bend=major?1.0:1.65,sign=Math.sin(x0*.217+z0*.131)>0?1:-1
  const trace=(w:number,color:string)=>{
   g.strokeStyle=color;g.lineWidth=w*scale;g.lineCap='round';g.beginPath();g.moveTo(px(x0),py(z0))
   g.quadraticCurveTo(px(midX+(horizontal?0:sign*bend)),py(midZ+(horizontal?sign*bend:0)),px(x1),py(z1));g.stroke()
  }
  trace(major?7.5:5.7,'rgba(163,148,120,.83)');trace(major?5.8:4.15,'#666963')
 }
 const east=CITY_HALF_WIDTH-5,west=-east
 // Through routes connect the city and transport corridors; local plots have
 // access through branch streets and unpaved paths, not identical squares.
 for(let z=OUTER_ROAD_Z+OUTER_GRID;z<=CITY_SOUTH;z+=OUTER_GRID*3)drawStreet(west,z,east,z,true)
 for(let x=-400;x<=400;x+=200)drawStreet(x,LAND_NORTH+4,x,CITY_SOUTH-5,true)
 for(let z=OUTER_ROAD_Z+OUTER_GRID;z<CITY_SOUTH;z+=OUTER_GRID){
  const zi=Math.round((z-OUTER_ROAD_Z)/OUTER_GRID)
  if((zi-1)%3===0)continue
  for(let x=-400;x<400;x+=200){
   const xi=Math.round(x/200),left=(Math.abs(xi+zi)%2===0),anchor=left?x:x+200,dir=left?1:-1
   drawStreet(anchor,z,anchor+dir*(80+((Math.abs(xi*7+zi*13)%3)*24)),z,false)
  }
 }
 // Soft organic tracks through the soil, between a few neighborhoods, are
 // deliberately narrower than the asphalt and stop before the foothills.
 for(const [x,z,dx,dz] of [[-445,110,-30,48],[-425,365,-45,68],[445,162,27,66],[415,465,50,50],[-105,548,-35,33],[137,548,45,34]]){
  g.strokeStyle='rgba(151,122,90,.65)';g.lineWidth=2.2*scale;g.lineCap='round';g.beginPath();g.moveTo(px(x!),py(z!));g.quadraticCurveTo(px(x!+dx!*.22),py(z!+dz!*.75),px(x!+dx!),py(z!+dz!));g.stroke()
 }
 const map=new THREE.CanvasTexture(tile);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=graphics==='low'?2:4
 const geo=new THREE.PlaneGeometry(LAND_WIDTH,depth,graphics==='low'?80:120,graphics==='low'?54:80)
 geo.rotateX(-Math.PI/2);geo.translate(0,-.09,(LAND_NORTH+LAND_SOUTH)/2)
 const pos=geo.getAttribute('position')
 for(let i=0;i<pos.count;i++)pos.setY(i,-.09+landHeight(pos.getX(i),pos.getZ(i)))
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()
 // Baked displacement texture: detailed ridges beyond the playable land only.
 // No displaced collision surface, roads or foundations. Low uses the original heightfield.
 const material=new THREE.MeshStandardMaterial({map,roughness:1,metalness:0,color:0xffffff})
 let heightTexture:THREE.DataTexture|null=null
 const buildDisplacement=()=>{
 const reliefSize=128, relief=new Uint8Array(reliefSize*reliefSize*4)
 for(let j=0;j<reliefSize;j++)for(let i=0;i<reliefSize;i++){
  const x=i/(reliefSize-1)*LAND_WIDTH-LAND_WIDTH/2,z=LAND_SOUTH-j/(reliefSize-1)*depth
  const mask=Math.min(1,landHeight(x,z)/20)
  const v=Math.round(mask*(.5+.24*Math.sin(x*.27+z*.19)+.19*Math.sin(x*.109-z*.33))*255)
  const idx=(j*reliefSize+i)*4;relief[idx]=relief[idx+1]=relief[idx+2]=v;relief[idx+3]=255
 }
 const displacement=new THREE.DataTexture(relief,reliefSize,reliefSize,THREE.RGBAFormat)
 displacement.minFilter=displacement.magFilter=THREE.LinearFilter;displacement.needsUpdate=true
 return displacement
 }
 const terrain=new THREE.Mesh(geo,material)
 const detail=(g:'low'|'medium'|'high')=>{
  if(g!=='low'&&!heightTexture)heightTexture=buildDisplacement()
  const tex=g==='low'?null:heightTexture
  if(material.displacementMap!==tex){material.displacementMap=tex;material.needsUpdate=true}
  material.displacementScale=g==='high'?2.6:g==='medium'?1.15:0
 }
 terrain.userData.setTerrainDetail=detail;detail(graphics)
 terrain.name='outer-city-land';terrain.userData.ghost=true;terrain.raycast=()=>undefined;terrain.castShadow=false;terrain.receiveShadow=false;scene.add(terrain)
 return terrain
}
