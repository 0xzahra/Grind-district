import * as T from 'three'
import {createWorld} from '../../src/world.ts'
const chunk=Number(new URL(location.href).searchParams.get('chunk')||0)
const scene=new T.Scene(),start=performance.now()
const world=createWorld({scene,anisotropy:2,mark:new T.Texture(),aspect:1,reduceMotion:true,architectureChunkSize:chunk,rankLabel:'Shrimp',getSeries:()=>({unit:[],meme:[]})})
scene.updateMatrixWorld(true)
const meshes=[];scene.traverse(o=>{if(o.isMesh&&o.name==='architecture')meshes.push(o)})
const verts=m=>m.geometry.index?.count??m.geometry.attributes.position.count
const total=meshes.reduce((a,m)=>a+verts(m),0),p=new T.PerspectiveCamera(58,.46,.08,120)
const views=[
 ['phone plaza',[-3,4,18],[0,2,0],.46],
 ['phone Campus',[-2,4,-33],[0,3,-48],.46],
 ['desktop plaza',[-3,4,18],[0,2,0],1.6],
 ['desktop Campus',[-2,4,-33],[0,3,-48],1.6],
 ['Marina',[49,5,15],[59,3,2],1.6],
]
const results={}
for(const [name,pos,aim,aspect] of views){p.aspect=aspect;p.position.set(...pos);p.lookAt(...aim);p.updateProjectionMatrix();p.updateMatrixWorld(true);const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse));const active=meshes.filter(m=>f.intersectsObject(m));results[name]={triangles:active.reduce((a,m)=>a+verts(m)/3,0),draws:active.length}}
const lightCount=()=>{let n=0;scene.traverse(o=>{if(o.isPointLight&&o.visible)n++});return n}
world.setDaylight(.5);world.setQuality('high');const dayLights=lightCount()
world.setDaylight(0);const highNightLights=lightCount();world.setQuality('low');const lowNightLights=lightCount()
world.setDaylight(.5);const dayLowLights=lightCount()
if(dayLights!==dayLowLights||highNightLights<=dayLights||lowNightLights<=dayLights||highNightLights<=lowNightLights) throw Error('Day/night light budget changed unexpectedly')
window.qaResult={dayLights,highNightLights,lowNightLights,dayLowLights,chunk,total,meshes:meshes.length,results,obstacles:world.obstacles.length,hotspots:world.hotspots.map(h=>h.id),buildMs:performance.now()-start}
