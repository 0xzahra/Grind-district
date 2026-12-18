// A local-only memento. Neither the picture nor the recap is uploaded, even if the player is signed in.
import { recapRows, recapScope, snapshot, timeLabel } from './dayRecap.ts'
import { drawQr } from './photoCard.ts'
import { subscribe } from './state.ts'
import './daybookCard.css'

export const DAYBOOK_PLAY_URL = 'https://www.grinddistrict.app/'
const CAPTION = 'How my day went in Grind District.'
const FILENAME = 'my-grind-district-day.png'
const TITLE = 'How my day went'
const W = 1080, H = 1350
const F = '"Inter Variable", Inter, system-ui, sans-serif'
const C = { ink:'#112d24', soft:'#354f44', jade:'#195b46', gold:'#e6c783', mint:'#d1e8d6' }
const create = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '') => {
  const el = document.createElement(tag); el.textContent = text; return el
}
const load = (path: string) => new Promise<HTMLImageElement | null>(resolve => {
  const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = path
})

export function visibleAvatarBounds(image: HTMLImageElement): [number,number,number,number] | null {
  const {naturalWidth:w,naturalHeight:h} = image
  const c=create('canvas'); c.width=w; c.height=h
  const g=c.getContext('2d',{willReadFrequently:true})
  if (!g || !w || !h) return null
  g.drawImage(image,0,0)
  try {
    const pixels=g.getImageData(0,0,w,h).data
    let left=w,top=h,right=-1,bottom=-1
    for(let y=0;y<h;y++) for(let x=0;x<w;x++) if (pixels[(y*w+x)*4+3]!>120) {
      left=Math.min(left,x); top=Math.min(top,y); right=Math.max(right,x); bottom=Math.max(bottom,y)
    }
    if(right<0)return null
    // Treat an avatar that touches an edge as unavailable; enlarging the cropped picture cannot restore a head.
    if(left<2||top<2||right>=w-2||bottom>=h-2)return null
    const pad=4
    const x=Math.max(0,left-pad), y=Math.max(0,top-pad)
    return [x,y,Math.min(w,right+pad+1)-x,Math.min(h,bottom+pad+1)-y]
  } catch { return null }
}
function box(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,color:string|CanvasGradient) {
  g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
}
function spaced(g:CanvasRenderingContext2D,text:string,x:number,y:number,space=3) {
  for(const ch of text) {g.fillText(ch,x,y);x+=g.measureText(ch).width+space}
}
function ellipsis(g:CanvasRenderingContext2D,text:string,max:number) {
  const glyphs=[...text]
  if(g.measureText(text).width<=max)return text
  while(glyphs.length&&g.measureText(glyphs.join('')+'…').width>max)glyphs.pop()
  return glyphs.join('')+'…'
}
export async function drawDaybookCard(data: ReturnType<typeof snapshot>, privateCounts: boolean, portrait: string | null, now = new Date()) {
  const canvas=create('canvas');canvas.width=W;canvas.height=H
  const g=canvas.getContext('2d'); if(!g)throw Error('Canvas unavailable')
  const logoTask=load('/brand/logo-new.webp')
  const [logo,body]=await Promise.all([logoTask, portrait ? load(portrait) : Promise.resolve(null), document.fonts?.load('700 50px "Inter Variable"').catch(()=>undefined)])
  const avatar=body ? visibleAvatarBounds(body) : null
  const rows=recapRows(data,privateCounts)
  const f=(p:number,weight:number,color:string)=>{g.font=weight+' '+p+'px '+F;g.fillStyle=color}
  const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0b2119');bg.addColorStop(1,'#173d2d')
  g.fillStyle=bg;g.fillRect(0,0,W,H)
  g.strokeStyle='#bfa76c';g.lineWidth=2
  g.beginPath();g.roundRect(27,27,1026,1296,38);g.stroke()
  if(logo) {
    const ratio=logo.naturalWidth/logo.naturalHeight,w=Math.min(260,114*ratio)
    g.drawImage(logo,69,53,w,w/ratio)
  }
  else {f(29,800,'#fff');g.fillText('Grind District',69,111)}
  g.textAlign='right';f(25,750,C.gold);g.fillText('PLAYER DAYBOOK',1010,106)
  f(27,500,C.mint);g.fillText(now.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}),1010,148);g.textAlign='left'
  const paper=g.createLinearGradient(57,204,1030,1101);paper.addColorStop(0,'#faf8ed');paper.addColorStop(1,'#f0f3e4')
  box(g,56,193,968,910,31,paper)

  // Portrait studio is a separate column. The whole silhouette is contained and floor-aligned, never cover-cropped.
  const panel=g.createLinearGradient(665,260,949,1050);panel.addColorStop(0,'#e5efe4');panel.addColorStop(1,'#c5dec9')
  box(g,644,224,350,848,22,panel)
  g.save()
  g.beginPath();g.roundRect(644,224,350,848,22);g.clip()
  g.strokeStyle='rgba(15,73,50,.12)';g.lineWidth=1.5
  for(const radius of [142,180,218]) {g.beginPath();g.arc(819,608,radius,0,Math.PI*2);g.stroke()}
  const shadow=g.createRadialGradient(0,0,4,0,0,142);shadow.addColorStop(0,'rgba(19,49,35,.28)');shadow.addColorStop(1,'rgba(19,49,35,0)')
  g.save();g.translate(819,1012);g.scale(1,.105);g.fillStyle=shadow;g.fillRect(-145,-145,290,290);g.restore()
  if(avatar&&body){
    const [x,y,w,h]=avatar,scale=Math.min(302/w,685/h),dw=w*scale,dh=h*scale
    g.drawImage(body,x,y,w,h,819-dw/2,1003-dh,dw,dh)
  } else {
    f(25,650,C.jade);g.textAlign='center';g.fillText('Avatar unavailable',819,649,290);g.textAlign='left'
  }
  g.restore()
  f(23,760,C.jade);spaced(g,'MY AVATAR',675,278,2.5)

  f(25,760,C.jade);spaced(g,'MY DAY IN THE CITY',96,278,2.5)
  f(77,800,C.ink);g.fillText('How my',91,377);g.fillText('day went',91,457)
  f(31,650,C.soft);g.fillText('in Grind District',96,509)
  box(g,95,552,510,126,18,'#123b2b')
  f(22,750,'#d7ebd8');spaced(g,'ACTIVE PLAY',122,591,2.3)
  f(46,760,'#fff');g.fillText(timeLabel(data.today),121,646,455)
  f(23,760,C.jade);spaced(g,'RECORDED TODAY',96,746,2.5)
  if(rows.length){
    const max=rows.length>7?6:7
    rows.slice(0,max).forEach((row,index)=>{
      const y=797+index*39
      box(g,98,y-12,7,7,3.5,C.jade)
      f(29,650,C.ink);g.fillText(ellipsis(g,row.replace(/^✓ /,''),478),121,y)
    })
    if(rows.length>max){f(24,600,C.soft);g.fillText(`+${rows.length-max} more activity lines`,96,1036)}
  }else{
    f(31,650,C.soft);g.fillText('No activity logged yet.',96,800)
  }

  drawQr(g,DAYBOOK_PLAY_URL,831,1128,181)
  f(24,760,C.gold);spaced(g,'SCAN TO PLAY',72,1190,2.8)
  f(38,730,'#fff');g.fillText('grinddistrict.app',70,1245)
  f(23,530,C.mint);g.fillText('Opens the public game, not your Daybook.',72,1287,727)
  return { canvas, avatar:!!avatar, rows }
}

class DaybookPrivacyGuard extends HTMLElement {
  check?: () => void
  private current=()=>this.check?.()
  private events=['gd-auth-changed','storage','focus','pageshow']
  private stop?: ()=>void
  connectedCallback(){
    for(const event of this.events)window.addEventListener(event,this.current)
    // resetProgress can replace the current save but keep the same storage slot.
    this.stop=subscribe(this.current)
    this.current()
  }
  disconnectedCallback(){
    for(const event of this.events)window.removeEventListener(event,this.current)
    this.stop?.();this.stop=undefined
  }
}
if(!customElements.get('gd-daybook-card-guard'))customElements.define('gd-daybook-card-guard',DaybookPrivacyGuard)

type Ui={button:(label:string,cls:string,on:()=>void)=>HTMLElement}
export function daybookCardNodes(h:Ui, capture:()=>string|null, say:(message:string)=>void, isSameSave:()=>boolean) {
  const box=create('section');box.className='share-item daybook-card'
  const top=create('div');top.className='daybook-card-heading'
  const title=create('h4',TITLE), intro=create('p','Your avatar and today’s real activity in one picture.')
  const badge=create('span','Private preview');badge.className='daybook-card-badge'
  top.append(title,badge)
  const avatarHint=create('p'); avatarHint.className='daybook-card-hint'
  const scope=recapScope(); let version=0, invalid=false
  const same=()=>!invalid&&!!scope&&scope===recapScope()&&isSameSave()
  const tile=create('div');tile.className='daybook-card-preview'
  const options=create('label');const toggle=create('input');toggle.type='checkbox'
  options.append(toggle,' Include purchase and interaction counts (no names or amounts)')
  options.hidden=true
  const status=create('p');status.className='daybook-card-status';status.setAttribute('role','status')
  const footer=create('p');footer.className='daybook-card-hint'
  const game=create('a','Open the public game');game.className='daybook-card-game';game.href=DAYBOOK_PLAY_URL;game.target='_blank';game.rel='noopener';game.hidden=true
  footer.textContent='The QR opens the public game, not your recap. Nothing is uploaded or posted automatically.'
  footer.hidden=true
  let portrait:string|null=null
  const show=()=>{if(!same()||make.getAttribute('aria-busy')==='true')return;status.textContent='Taking your picture…';make.setAttribute('aria-busy','true')
    try{portrait=capture()}catch{portrait=null}
    void paint().finally(()=>make.removeAttribute('aria-busy'))
  }
  const make=h.button('Preview my Daybook card','primary',show)
  const paint=async()=>{
    const pass=++version
    tile.replaceChildren(); if(!same())return
    const sum=snapshot()
    try{
      const {canvas,avatar,rows}=await drawDaybookCard(sum,toggle.checked,portrait)
      if(!same()||pass!==version||!box.isConnected)return
      const img=create('img');img.src=canvas.toDataURL('image/png')
      img.alt=CAPTION+' '+timeLabel(sum.today)+' active. '+(rows.length ? rows.join('. ')+'. ' : 'No activity logged yet. ')+(avatar?'Your full-body avatar. ':'Avatar unavailable. ')+'The QR opens the public game.'
      tile.append(img)
      avatarHint.textContent=avatar?'':'Avatar not ready. Return to the city, then try the preview again.'
      const controls=create('div');controls.className='daybook-card-actions'
      const save=h.button('Save picture','ghost',()=>{
        if(!same()||pass!==version)return
        const link=create('a');link.href=img.src;link.download=FILENAME;link.click();say('Daybook picture saved.')
      })
      const copy=h.button('Copy caption','ghost',()=>{
        if(!same()||pass!==version)return
        const caption=CAPTION+' '+DAYBOOK_PLAY_URL
        if(!navigator.clipboard){say(caption);return}
        void navigator.clipboard.writeText(caption).then(()=>say('Caption copied.'),()=>say(caption))
      })
      controls.append(save,copy);tile.append(controls)
      // Prepare the file before tapping Share so mobile browsers keep the user's activation. No upload path.
      canvas.toBlob(blob=>{
        if(!same()||pass!==version||!blob||!box.isConnected||!navigator.share)return
        const file=new File([blob],FILENAME,{type:'image/png'})
        try {
          if(navigator.canShare?.({files:[file]}))controls.prepend(h.button('Share picture','primary',()=>{
            if(!same()||pass!==version)return
            void navigator.share({files:[file],title:CAPTION}).catch((e:unknown)=>{
              if(!(e instanceof Error&&e.name==='AbortError'))say('Use Save picture to post it yourself.')
            })
          }))
        }catch{ /* Save remains available if the operating system does not share files. */ }
      },'image/png')
      options.hidden=false;footer.hidden=false;game.hidden=false;status.textContent='';make.textContent='Refresh preview'
    }catch{
      if(same()&&pass===version)status.textContent='Could not make the picture. Please try again.'
    }
  }
  toggle.addEventListener('change',()=>void paint())
  const guard=document.createElement('gd-daybook-card-guard') as DaybookPrivacyGuard
  guard.check=()=>{if(!same()){
    invalid=true;version++;portrait=null;tile.replaceChildren();toggle.checked=false;toggle.disabled=true
    options.hidden=true;footer.hidden=true;game.hidden=true;avatarHint.textContent='';make.hidden=true
    status.textContent='Reopen your own profile to make a Daybook picture.'
  }}
  if(!same()){make.hidden=true;status.textContent='Open your own profile to make a Daybook picture.'}
  box.append(guard,top,intro,make,options,tile,avatarHint,footer,game,status)
  return { box, preview:show }
}
