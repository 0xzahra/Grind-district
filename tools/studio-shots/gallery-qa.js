import * as T from 'three'
import {buildCityGallery} from '../../src/cityGallery.ts'
import {buildMemeGallery} from '../../src/memeGalleryWorld.ts'
import {CITY_GALLERY,GALLERY_CX} from '../../src/galleryPlan.ts'
import {blocked} from '../../src/physics.ts'
const scene=new T.Scene(),obstacles=[],chain=buildCityGallery(scene,{obstacles}),meme=buildMemeGallery(scene,obstacles,true)
const assert=(c,m)=>{if(!c)throw Error(m)}
assert(chain.chains.length>=17,'existing chains lost');assert(meme.exhibitsInHall.length===5,'meme exhibits lost')
const unique=new Set(chain.chains.map(c=>c.id));assert(unique.size===chain.chains.length,'duplicate chain')
for(const p of chain.chains)assert(chain.spots.some(h=>h.id==='chain-'+p.id),'missing chain route')
for(const [x,z] of [[GALLERY_CX,CITY_GALLERY.z0-.65],[GALLERY_CX,CITY_GALLERY.z0+.65],[41.55,0],[42.8,0]])assert(!blocked(obstacles,x,z,.28),'Gallery entry blocked')
assert(chain.spots.some(h=>h.id==='chain-gallery-host')&&meme.host,'host missing')
assert(scene.getObjectByName('chain-gallery')&&scene.getObjectByName('Meme Gallery'),'actual hall missing')
const {GALLERY_RING}=await import('../../src/galleryPlan.ts');const stand=chain.spots.find(h=>h.id.startsWith('chain-')&&h.id!=='chain-atlas-stand'&&h.id!=='chain-gallery-host')
if(stand){const origin=new T.Vector3(stand.x,1.0,stand.z),dir=new T.Vector3(stand.x-GALLERY_RING.x,0,stand.z-GALLERY_RING.z).normalize();assert(chain.pick(new T.Ray(origin,dir),3)===stand.id.slice(6),'chain pick route mismatch')}
window.galleryQA={chains:chain.chains.length,memes:meme.exhibitsInHall.length,entrances:'clear',host:'both',routes:'all'}
