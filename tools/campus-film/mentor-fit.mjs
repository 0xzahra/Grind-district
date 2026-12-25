import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ShapeUtils,Vector2} from 'three';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [source,target]=process.argv.slice(2);
if(!source||!target||source===target)throw Error('Usage: node tools/campus-film/mentor-fit.mjs ORIGINAL.glb CANDIDATE.glb');
if(createHash('sha256').update(readFileSync(source)).digest('hex')!=='b84173979002b56f2d467a8de77abf0e79813f01b89d7bf4b2809ce33e541915')throw Error('Expected original official rig; refuse applying twice or to another mesh.');
const d=await io.read(source),p=d.getRoot().listMeshes()[0].listPrimitives()[0],a=p.getAttribute('POSITION'),v=a.getArray(),uv=p.getAttribute('TEXCOORD_0').getArray(),idx=p.getIndices().getArray();
const par=Array.from({length:a.getCount()},(_,i)=>i),find=i=>par[i]===i?i:par[i]=find(par[i]),join=(i,j)=>par[find(i)]=find(j);
for(let i=0;i<idx.length;i+=3){join(idx[i],idx[i+1]);join(idx[i+1],idx[i+2])}
const groups=new Map;for(let i=0;i<a.getCount();i++){let r=find(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(i)}let g=[...groups.values()].sort((a,b)=>b.length-a.length);
const scarf=new Set([0,3,17,34,40,44,46].flatMap(i=>g[i]));
const shirt=new Set([7,10,13,14].flatMap(i=>g[i]));
const ja=p.getAttribute('JOINTS_0'),wa=p.getAttribute('WEIGHTS_0'),js=ja.getArray(),ws=wa.getArray();

const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const clamp=x=>Math.round(Math.max(-32767,Math.min(32767,x*32767)));
// Quantize with largest remainders instead of rounding independently; never wrap a negative
// remainder into 255 when a three-influence vertex is padded with a zero fourth weight.
function packed(weights){
 const sum=weights.reduce((s,v)=>s+v,0);
 const exact=weights.map(v=>v*255/sum),out=exact.map(Math.floor);
 const order=exact.map((v,i)=>i).sort((a,b)=>(exact[b]-out[b])-(exact[a]-out[a]));
 let missing=255-out.reduce((a,b)=>a+b,0);
 for(let i=0;i<missing;i++)out[order[i]]++;
 return out;
}
for(let i=0;i<a.getCount();i++){let x=v[i*3]/32767,y=v[i*3+1]/32767,z=v[i*3+2]/32767;
 if(scarf.has(i)){
  // Lift the longest tails toward upper chest/back, leaving shoulder and head untouched.
  const amount=1-smooth(.22,.58,y);y+=.20*amount;
 }else if(shirt.has(i)){
  // Raise the flared hem; preserve shoulder and armpit seams.
  let k=1-smooth(-.13,.35,y);
  y+=.085*k;
  x*=1-.055*k;
  z*=1-.16*k;
  // A top shouldn't move with the calf or thigh. Rebind lower fabric to pelvis/spine, 
  // blending into the original upper-body weighting where torso begins.
  let mix=1-smooth(.14,.38,y),weights=new Map();
  for(let n=0;n<4;n++){let bone=js[i*4+n],w=ws[i*4+n]*(1-mix);if(w)weights.set(bone,(weights.get(bone)||0)+w)}
  let upper=smooth(-.03,.29,y);weights.set(1,(weights.get(1)||0)+255*mix*(1-upper));weights.set(2,(weights.get(2)||0)+255*mix*upper);
  const top=[...weights.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4),quant=packed(top.map(a=>a[1]));
  for(let n=0;n<4;n++){js[i*4+n]=top[n]?.[0]??0;ws[i*4+n]=quant[n]??0}

 }
 v[i*3]=clamp(x);v[i*3+1]=clamp(y);v[i*3+2]=clamp(z);
}
const remove=new Set([19,20,32,33,37,38,41,42].flatMap(i=>g[i]));
let newIdx=[];for(let i=0;i<idx.length;i+=3)if(!remove.has(idx[i])&&!remove.has(idx[i+1])&&!remove.has(idx[i+2]))newIdx.push(idx[i],idx[i+1],idx[i+2]);
// Close the exposed original asymmetrical scarf neckline. Use the exact existing
// opening boundary, including its skin weights, rather than a floating panel.
const loop=[108,109,110,114,116,115,117,120,123,125,136,137,140,141,145,147];
const normal=p.getAttribute('NORMAL'),nv=normal.getArray(), uva=p.getAttribute('TEXCOORD_0'), allP=[...v],allN=[...nv],allU=[...uv],allJ=[...js],allW=[...ws];
const base=v.length/3;
for(let n of loop){
  allP.push(...v.slice(n*3,n*3+3));allN.push(...nv.slice(n*3,n*3+3));
  // White knit in the existing back shirt atlas. The scarf still covers the top edge.
  const x=v[n*3]/32767,y=v[n*3+1]/32767;
  allU.push(Math.round((255+x*160)/1024*65535),Math.round((95+(y-.4)*95)/640*65535));
  allJ.push(...js.slice(n*4,n*4+4));allW.push(...ws.slice(n*4,n*4+4));
}
const face=ShapeUtils.triangulateShape(loop.map(n=>new Vector2(v[n*3],v[n*3+1])),[]);
for(let [i,j,k] of face){const ax=allP[(base+j)*3]-allP[(base+i)*3],ay=allP[(base+j)*3+1]-allP[(base+i)*3+1],bx=allP[(base+k)*3]-allP[(base+i)*3],by=allP[(base+k)*3+1]-allP[(base+i)*3+1];if(ax*by-ay*bx<0)[j,k]=[k,j];newIdx.push(base+i,base+j,base+k);}
// Split the original front shirt at a horizontal seam above the embroidered logo.
// This eliminates dangling cords and the old neckline texture without painting the atlas.
// Interpolate rig influences for each split edge; lower brand/hem UVs are untouched.
const front=new Set([...g[7],...loop.map((_,i)=>base+i)]);
const cutoff=.215*32767;
const read=i=>({p:allP.slice(i*3,i*3+3),n:allN.slice(i*3,i*3+3),u:allU.slice(i*2,i*2+2),j:allJ.slice(i*4,i*4+4),w:allW.slice(i*4,i*4+4)});
const mixV=(a,b,t)=>{
 const lerp=(x,y)=>x.map((v,i)=>v+(y[i]-v)*t), m=new Map();
 for(const [v,k] of [[a,1-t],[b,t]])for(let i=0;i<4;i++)m.set(v.j[i],(m.get(v.j[i])||0)+v.w[i]*k);
 let q=[...m].sort((a,b)=>b[1]-a[1]).slice(0,4),quant=packed(q.map(a=>a[1])),j=[],w=[];
 for(let k=0;k<4;k++){j.push(q[k]?.[0]||0);w.push(quant[k]??0)}
 return {p:lerp(a.p,b.p),n:lerp(a.n,b.n),u:lerp(a.u,b.u),j,w};
};
function clip(poly,upper){let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],inside=v=>upper?v.p[1]>=cutoff:v.p[1]<=cutoff,ai=inside(a),bi=inside(b);if(ai)out.push(a);if(ai!==bi)out.push(mixV(a,b,(cutoff-a.p[1])/(b.p[1]-a.p[1])))}return out}
function append(v,upper){let i=allP.length/3;allP.push(...v.p.map(Math.round));allN.push(...v.n.map(Math.round));allJ.push(...v.j);allW.push(...v.w);
 const x=v.p[0]/32767,y=v.p[1]/32767;
 allU.push(...(upper?[Math.round((255+x*125)/1024*65535),Math.round((80+(y-.215)*165)/640*65535)]:v.u.map(Math.round)));
 return i;
}
const fixed=[];
for(let i=0;i<newIdx.length;i+=3){const ids=newIdx.slice(i,i+3);if(!ids.every(n=>front.has(n))||ids.every(n=>allP[n*3+1]<cutoff)){fixed.push(...ids);continue;}const poly=ids.map(read);for(const upper of [true,false]){let c=clip(poly,upper);if(c.length<3)continue;let a=c.map(v=>append(v,upper));for(let k=1;k<a.length-1;k++)fixed.push(a[0],a[k],a[k+1]);}}
p.getIndices().setArray(new Uint16Array(fixed));
a.setArray(new Int16Array(allP));normal.setArray(new Int16Array(allN));uva.setArray(new Uint16Array(allU));ja.setArray(new Uint8Array(allJ));wa.setArray(new Uint8Array(allW));
await io.write(target,d);
