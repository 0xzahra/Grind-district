import {marketContinuity,marketCredit} from './marketProviderUI.ts'
// Wall-mounted 3D catalog exhibits: ten visible plaques at once, no new lights or remote textures.
// The source snapshot is only a fallback; in-world controls fetch the current CoinGecko directory.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Hotspot } from './world.ts'
import snapshot from './galleryExhibitSnapshot.json'
type Entry={name:string;id:string;detail:string;image?:string}
type Kind='networks'|'memes'|'nfts'
// Reuse actual already-curated on-chain works from the Art Gallery rather than
// crediting a collection logo as an individual NFT. No arbitrary token lookup.
const CURATED_IDS:Record<string,string>={'cryptopunks':'punk-5822','bored-ape-yacht-club':'bayc-8817','mutant-ape-yacht-club':'mayc-2','pudgy-penguins':'pudgy-6873','azuki':'azuki-9605','doodles':'doodles-1','world-of-women':'wow-1','cool-cats':'coolcats-1','chromie-squiggle-by-snowfro':'squiggle-0','fidenza-by-tyler-hobbs':'fidenza-313'}
const curatedArt=new Map<string,string>()
export function registerCuratedGalleryArt(items:ReadonlyArray<{id:string;img:string|null;svg:string|null}>){
 for(const [collection,id] of Object.entries(CURATED_IDS)){
  const it=items.find(v=>v.id===id)
  if(!it)continue
  if(it.svg?.startsWith('data:image/svg+xml')&&it.svg.length<2_000_000){
   const i=it.svg.indexOf(',');if(i>=0)curatedArt.set(collection,/;base64,/.test(it.svg)||!/[#<]/.test(it.svg.slice(i+1))?it.svg:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(it.svg.slice(i+1)))
  }else if(it.img){try{const u=new URL(it.img);if(u.protocol==='https:'&&u.hostname==='wsrv.nl'&&!u.username&&!u.password&&!u.port)curatedArt.set(collection,u.href)}catch{/* no image */}}
 }
}
const curatedInitial:Record<Kind,Entry[]> = {
 networks:[['bitcoin','Bitcoin','BTC'],['ethereum','Ethereum','ETH'],['base','Base','ETH gas'],['near-protocol','NEAR Protocol','NEAR'],['monero','Monero','XMR'],['cardano','Cardano','ADA'],['polkadot','Polkadot','DOT'],['sui','Sui','SUI'],['avalanche','Avalanche','AVAX']].map(([id,name,detail])=>({id:id!,name:name!,detail:detail!})),
 memes:[['dogecoin','Dogecoin','DOGE'],['shiba-inu','Shiba Inu','SHIB'],['pepe','Pepe','PEPE'],['bonk','Bonk','BONK'],['dogwifcoin','dogwifhat','WIF'],['floki','Floki','FLOKI'],['turbo','Turbo','TURBO'],['book-of-meme','Book of Meme','BOME'],['cat-in-a-dogs-world','cat in a dogs world','MEW'],['pudgy-penguins','Pudgy Penguins','PENGU']].map(([id,name,detail])=>({id:id!,name:name!,detail:detail!})),
 nfts:[['cryptopunks','CryptoPunks'],['bored-ape-yacht-club','Bored Ape Yacht Club'],['mutant-ape-yacht-club','Mutant Ape Yacht Club'],['pudgy-penguins','Pudgy Penguins'],['azuki','Azuki'],['doodles','Doodles'],['world-of-women','World of Women'],['cool-cats','Cool Cats'],['chromie-squiggle-by-snowfro','Chromie Squiggle'],['fidenza-by-tyler-hobbs','Fidenza']].map(([id,name])=>({id:id!,name:name!,detail:'Curated Ethereum artwork'})),
}
const COUNT=10
// Existing locally licensed/gallery assets only. Never infer identity from a ticker
// shared by unrelated tokens, or accept an arbitrary remote image URL.
const LOCAL_LOGOS:Record<Kind,Record<string,string>>={
 networks:{'near-protocol':'near.png',base:'base.svg',solana:'sol.png','polygon-pos':'pol.png',ethereum:'eth.png','arbitrum-one':'arb.png','optimistic-ethereum':'op.png','binance-smart-chain':'bnb.png','hedera-hashgraph':'hbar.png',sui:'sui.png',avalanche:'avax.png',cardano:'ada.png',tron:'trx.png',aptos:'apt.png',cosmos:'atom.png',polkadot:'dot.png',ton:'ton.png'},
 memes:{dogecoin:'doge.png','shiba-inu':'shib.png',pepe:'pepe.png','pudgy-penguins':'pengu.png',bonk:'bonk.png',floki:'floki.png',dogwifcoin:'wif.png',turbo:'turbo.png','book-of-meme':'bome.png','based-brett':'brett.png','cat-in-a-dogs-world':'mew.png',snek:'snek.png',popcat:'popcat.png','mog-coin':'mog.png',degen:'degen.png'},nfts:{}
}

export const exhibitSlice=(entries:readonly Entry[],page:number)=>entries.slice(page*COUNT,page*COUNT+COUNT)
export const exhibitPageCount=(entries:readonly Entry[])=>Math.ceil(entries.length/COUNT)
const clean=(v:unknown,n:number)=>typeof v==='string'?v.slice(0,n):''
const fmt=(g:CanvasRenderingContext2D,s:string,x:number,y:number,max:number,size:number,weight=600)=>{
  let p=size;g.font=weight+' '+p+'px system-ui';while(g.measureText(s).width>max&&p>16)g.font=weight+' '+(--p)+'px system-ui'
  g.fillText(s,x,y,max)
}
export function buildGalleryExhibit(parent:THREE.Group,kind:Kind,x:number,z:number,yaw:number,width:number,baseY=0,startPage=0){
 const group=new THREE.Group();group.name='gallery-exhibit-'+kind;group.position.set(x,baseY+Math.max(2.45,width*.30+.2),z);group.rotation.y=yaw;parent.add(group)
 const height=width*.60
 const frame=new THREE.Mesh(new THREE.BoxGeometry(width+.16,height+.16,.13),new THREE.MeshStandardMaterial({color:0xc9a86a,roughness:.47,metalness:.4}));frame.position.z=-.07;group.add(frame)
 const panel=new THREE.Mesh(new THREE.BoxGeometry(width,height,.05),new THREE.MeshStandardMaterial({color:0x123f31,roughness:.7}));panel.position.z=.01;group.add(panel)
 const canvas=document.createElement('canvas');canvas.width=kind==='nfts'&&matchMedia('(pointer: coarse)').matches?1024:1536;canvas.height=Math.round(canvas.width*920/1536)
 const g=canvas.getContext('2d')!;g.scale(canvas.width/1536,canvas.height/920);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2
 const face=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));face.position.z=.045;group.add(face)
 // Ten individually raised exhibit plaques reuse the same atlas texture, so all visible
 // catalog entries are physical relief exhibits, not a flat DOM overlay.
 const backs:THREE.BufferGeometry[]=[],faces:THREE.BufferGeometry[]=[]
 for(let i=0;i<COUNT;i++){
  const px=35+(i%5)*295,py=155+Math.floor(i/5)*300,ww=280/1536*width,hh=280/920*height
  const cx=(px+140)/1536*width-width/2,cy=height/2-(py+140)/920*height
  backs.push(new THREE.BoxGeometry(ww,hh,.06).translate(cx,cy,.08).toNonIndexed())
  const card=new THREE.PlaneGeometry(ww,hh),uv=card.getAttribute('uv')
  for(let k=0;k<uv.count;k++)uv.setXY(k,(px+uv.getX(k)*280)/1536,1-(py+(1-uv.getY(k))*280)/920)
  faces.push(card.translate(cx,cy,.112).toNonIndexed())
 }
 group.add(new THREE.Mesh(mergeGeometries(backs)!,new THREE.MeshStandardMaterial({color:0xd0b77f,roughness:.65})))
 const plaques=new THREE.Mesh(mergeGeometries(faces)!,new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));plaques.name='raised-catalog-plaques';group.add(plaques)
 const title=kind==='networks'?'WORLD CHAIN ATLAS':kind==='nfts'?'NFT COMMUNITY COLLECTIONS':'MEME COIN COLLECTION'
 // Solana entries are hidden from the gallery plaques: Base only.
 const notSolana=(e:Entry)=>!/solana/i.test(e.name+' '+e.id+' '+e.detail)
 let entries:Entry[]=[...(marketContinuity?curatedInitial[kind]:(kind==='networks'?snapshot.networks:kind==='nfts'?snapshot.nfts:snapshot.memes))].filter(notSolana),page=marketContinuity?Math.min(startPage,Math.max(0,exhibitPageCount(curatedInitial[kind])-1)):startPage,apiPage=1,more=kind!=='networks'&&!(marketContinuity&&kind==='nfts'),fresh=marketContinuity&&kind==='nfts',loading=false,notice=marketContinuity?'Curated learning exhibits':'Snapshot · '+snapshot.asOf
 const icons=new Map<string,HTMLImageElement>(),art=new Map<string,HTMLImageElement>(),asked=new Set<string>(),curatedAsked=new Set<string>(),curatedShown=new Set<string>()
 // Only thumbnails required by a nearby exhibition page are loaded. No requests at city startup.
 const safeThumb=(v:unknown)=>{if(typeof v!=='string')return false;try{const u=new URL(v);return u.protocol==='https:'&&u.hostname==='coin-images.coingecko.com'&&!u.port&&!u.username&&!u.password&&/^\/nft_contracts\/images\/[^?#]+\.(png|jpe?g|webp|gif)$/i.test(u.pathname)}catch{return false}}
 const seedArt=new Map((snapshot.nfts as Entry[]).filter(x=>x.image).map(x=>[x.id,x.image!]))
 function loadThumb(id:string,url:string){
  if(art.has(id)||!safeThumb(url))return
  const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';art.set(id,img);img.onload=()=>draw();img.src=url
 }
 async function loadArtwork(){
  if(kind!=='nfts')return
  const visible=exhibitSlice(entries,page);for(const e of visible){
   const seed=marketContinuity?undefined:seedArt.get(e.id);if(seed)loadThumb(e.id,seed)
   const actual=curatedArt.get(e.id)
   if(actual&&!curatedAsked.has(e.id)){
    curatedAsked.add(e.id);const im=new Image();if(!actual.startsWith('data:')){im.crossOrigin='anonymous';im.referrerPolicy='no-referrer'}
    im.onload=()=>{art.set(e.id,im);curatedShown.add(e.id);draw()};im.src=actual
   }
  }
  if(marketContinuity)return
  const ids=visible.map(e=>e.id).filter(id=>/^[a-z0-9_-]{1,100}$/.test(id)&&!art.has(id)&&!asked.has(id))
  if(!ids.length)return;ids.forEach(id=>asked.add(id))
  try{
   const r=await fetch('/api/track?op=cg-nft-thumbnails&ids='+ids.join(','),{signal:AbortSignal.timeout(11000)})
   if(!r.ok)return;const d=await r.json()
   if(!Array.isArray(d.images))return
   for(const item of d.images){
    if(!ids.includes(item?.id)||!safeThumb(item?.image))continue
    loadThumb(item.id,item.image)
   }
  }catch{/* retain the real collection names when art is unavailable */}
 }
 if(kind==='nfts'){
  const pos=new THREE.Vector3()
  plaques.onBeforeRender=(_r,_s,camera)=>{group.getWorldPosition(pos);if(camera.position.distanceToSquared(pos)<225)void loadArtwork()}
 }

 function logo(e:Entry):HTMLImageElement|undefined{
  const f=LOCAL_LOGOS[kind][e.id];if(!f)return
  let img=icons.get(f);if(!img){img=new Image();icons.set(f,img);img.onload=()=>draw();img.src='/coins/'+f}
  return img.complete&&img.naturalWidth?img:undefined
 }
 function draw(){
  const W=1536,H=920;g.fillStyle='#f8f4e8';g.fillRect(0,0,W,H);g.strokeStyle='#c9a86a';g.lineWidth=8;g.strokeRect(8,8,W-16,H-16)
  g.fillStyle='#103c2d';g.textAlign='left';fmt(g,title,44,76,1400,55,800)
  g.fillStyle='#47634f';fmt(g,kind==='networks'?'Indexed blockchain networks · not a claim of network activity':kind==='nfts'?(marketContinuity?'Curated collection examples · not a volume ranking':'Indexed collections · ordered by reported 24-hour trading volume'):'Indexed meme-category assets · research, not recommendations',44,125,1435,28)
  const cards=exhibitSlice(entries,page)
  for(let i=0;i<COUNT;i++){
   const col=i%5,row=Math.floor(i/5),cx=35+col*295,cy=155+row*300
   g.fillStyle='#ffffff';g.beginPath();g.roundRect(cx,cy,280,280,16);g.fill();g.strokeStyle='#dcc9a4';g.lineWidth=3;g.stroke()
   if(!cards[i])continue
   const e=cards[i]!,monogram=(kind==='memes'?e.detail:e.name.split(/\s+/).map(t=>t[0]).join('')).slice(0,5).toUpperCase()
   if(kind==='nfts'){
    // Large square collection artwork, with no fabricated artwork or ticker-logo substitution.
    const im=art.get(e.id);g.fillStyle='#e4e9df';g.fillRect(cx+61,cy+12,158,158)
    g.strokeStyle='#b79a61';g.lineWidth=3;g.strokeRect(cx+61,cy+12,158,158)
    if(im?.complete&&im.naturalWidth){const ratio=Math.min(153/im.naturalWidth,153/im.naturalHeight);const w=im.naturalWidth*ratio,h=im.naturalHeight*ratio;g.drawImage(im,cx+140-w/2,cy+91-h/2,w,h)}
    else{g.fillStyle='#596f5d';g.textAlign='center';fmt(g,'Collection',cx+140,cy+81,148,22);fmt(g,'preview',cx+140,cy+106,148,22)}
    g.textAlign='center';g.fillStyle='#123c2f'
   }else{
    g.fillStyle=kind==='networks'?'#e1eddf':'#f2e3c1';g.beginPath();g.arc(cx+140,cy+92,64,0,Math.PI*2);g.fill()
    g.strokeStyle='#b79a61';g.lineWidth=4;g.stroke();g.textAlign='center';g.fillStyle='#123c2f';const icon=logo(e)
    if(icon){const ratio=Math.min(100/icon.naturalWidth,100/icon.naturalHeight);const w=icon.naturalWidth*ratio,h=icon.naturalHeight*ratio;g.drawImage(icon,cx+140-w/2,cy+92-h/2,w,h)}
    else fmt(g,monogram,cx+140,cy+105,108,49,800)
   }
   fmt(g,e.name,cx+140,cy+(kind==='nfts'?203:184),254,kind==='nfts'?30:34,750);g.fillStyle='#526455';fmt(g,e.detail,cx+140,cy+230,254,26)
   g.fillStyle='#897144';fmt(g,curatedShown.has(e.id)?'CURATED ON-CHAIN NFT':marketContinuity?'LEARNING INDEX':'COINGECKO INDEX',cx+140,cy+262,245,18)
  }
  g.textAlign='left';g.fillStyle='#123c2f';fmt(g,'‹ PREVIOUS',46,820,340,38,750)
  g.textAlign='center';fmt(g,kind==='networks'?`Page ${page+1} of ${exhibitPageCount(entries)} · ${entries.length} indexed`:`Catalog page ${apiPage} · display ${page+1}`,W/2,820,710,30,700)
  g.textAlign='right';fmt(g,'NEXT ›',W-46,820,340,38,750)
  g.textAlign='center';g.fillStyle='#526455';fmt(g,(marketContinuity&&kind==='networks'?'Ethereum Lists (MIT)':marketContinuity&&kind==='nfts'?'Curated on-chain examples':marketCredit)+' · '+notice,W/2,875,1400,26)
  tex.needsUpdate=true
 }
 async function fetchList(n=1):Promise<boolean>{
  loading=true;notice='Updating catalog…';draw()
  try{
   const r=await fetch(kind==='networks'?'/api/track?op=cg-chain-platforms':`/api/track?op=${kind==='nfts'?'cg-nft-catalog':'cg-meme-catalog'}&page=${n}`,{signal:AbortSignal.timeout(15000)})
   if(!r.ok)throw Error('Unavailable')
   const j=await r.json(),raw=kind==='networks'?j.networks:kind==='nfts'?j.collections:j.coins
   if(!Array.isArray(raw))throw Error('Unavailable')
   const next:Entry[]=raw.map((v:any)=>({name:clean(v?.name,100),id:clean(v?.id,100),detail:kind==='networks'?(typeof v?.chainId==='number'?'Chain ID '+v.chainId: v?.nativeCoinId?'Native: '+clean(v.nativeCoinId,35):'Indexed platform'):kind==='nfts'?clean(v?.platform,30)+' · '+clean(v?.symbol,32):clean(v?.sym,32)})).filter((v:Entry)=>v.name)
   if(!next.length)throw Error('End of catalog')
   entries=(kind==='networks'?next.sort((a,b)=>a.name.localeCompare(b.name)):next).filter(notSolana)
   apiPage=n;more=kind!=='networks'&&!!j.more;fresh=true;notice=marketContinuity?'Loaded current provider index':'Loaded from CoinGecko';return true
  }catch{notice='Catalog unavailable · last available display';return false}finally{loading=false}
 }
 async function move(delta:number){
  if(loading)return
  if(!fresh){await fetchList(apiPage);page=Math.min(page,Math.max(0,exhibitPageCount(entries)-1))}
  const p=page+delta
  if(p>=0&&p<exhibitPageCount(entries))page=p
  else if(kind!=='networks'&&p>=exhibitPageCount(entries)&&more){if(await fetchList(apiPage+1))page=0}
  else if(kind!=='networks'&&p<0&&apiPage>1){if(await fetchList(apiPage-1))page=Math.max(0,exhibitPageCount(entries)-1)}
  draw();if(kind==='nfts')void loadArtwork()
 }
 draw()
 function spot(delta:number):Hotspot{
  const offset=delta*width*.34,forward=1.10
  const px=x+Math.cos(yaw)*offset+Math.sin(yaw)*forward,pz=z-Math.sin(yaw)*offset+Math.cos(yaw)*forward
  const label=delta<0?'Previous exhibits':'Next exhibits'
  return {id:kind==='nfts'?`catalog-nfts-${x.toFixed(1)}-${z.toFixed(1)}-${baseY}-${delta<0?'prev':'next'}`:`catalog-${kind}-${delta<0?'prev':'next'}`,x:px,z:pz,r:1.1,title:label,body:'Turn the physical exhibition page. Market catalog API.',enter:label,use:()=>void move(delta)}
 }
 return {spots:[spot(-1),spot(1)],move,group}
}
