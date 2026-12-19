// A local-only memento. Neither the picture nor the recap is uploaded, even if the player is signed in.
import { recapScope, recapStamp, snapshot, timeLabel } from './dayRecap.ts'
import { cardRows } from './dayCardSummary.ts'
import type { Activity } from './logic.ts'
import { drawQr } from './photoCard.ts'
import { getSave, subscribe } from './state.ts'
import '@fontsource/cormorant-garamond/latin-600.css'
import './daybookCard.css'

export const DAYBOOK_PLAY_URL = 'https://www.grinddistrict.app/'
const CAPTION = 'How my day went in Grind District.'
const FILENAME = 'my-grind-district-day.png'
const TITLE = 'How my day went'
const W = 1080, H = 1350
const IMAGE_TITLE = 'How my day went in Web3'
const DISPLAY_SERIF = '"Cormorant Garamond", Georgia, serif'
const BODY_SERIF = 'Georgia, "Times New Roman", serif'
const INK = '#17251d', SOFT = '#394a40'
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
/** Wrap at word boundaries, with a character fallback for unusually long terms. No Canvas maxWidth compression. */
function wrap(g:CanvasRenderingContext2D,text:string,max:number) {
  const lines:string[]=[]
  let line=''
  for (const word of text.split(/\s+/u)) {
    if (!word) continue
    const next=line ? line+' '+word : word
    if (g.measureText(next).width<=max){line=next;continue}
    if (line) lines.push(line)
    line=''
    for (const char of word) {
      if(line&&g.measureText(line+char).width>max){lines.push(line);line=''}
      line+=char
    }
  }
  if(line)lines.push(line)
  return lines
}

export async function drawDaybookCard(data: ReturnType<typeof snapshot>, privateCounts: boolean, portrait: string | null, now = new Date(), activities: readonly Activity[] = []) {
  const canvas=create('canvas');canvas.width=W;canvas.height=H
  const g=canvas.getContext('2d');if(!g)throw Error('Canvas unavailable')
  const [logo,body]=await Promise.all([
    load('/brand/logo-new.webp'),
    portrait?load(portrait):Promise.resolve(null),
    document.fonts?.load('600 103px "Cormorant Garamond"').catch(()=>undefined),
  ])
  const avatar=body?visibleAvatarBounds(body):null
  const rows=cardRows(data,activities,privateCounts,+now)
  const f=(p:number,weight:number,color:string,family=BODY_SERIF)=>{g.font=weight+' '+p+'px '+family;g.fillStyle=color}
  g.fillStyle='#fff';g.fillRect(0,0,W,H)
  const left=88

  f(40,400,SOFT)
  g.fillText(now.toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}),left,112)
  f(103,600,INK,DISPLAY_SERIF)
  const titleBreak=IMAGE_TITLE.indexOf(' in Web3')
  for (const [i,line] of [IMAGE_TITLE.slice(0,titleBreak),IMAGE_TITLE.slice(titleBreak+1)].entries())g.fillText(line,left-4,232+i*94)

  // One white surface: a transparent, contained standing avatar, without a tile or tint.
  let textRight=982
  if(avatar&&body){
    const [x,y,w,h]=avatar,scale=Math.min(258/w,690/h),dw=w*scale,dh=h*scale
    const avatarLeft=864-dw/2
    textRight=avatarLeft-43
    g.drawImage(body,x,y,w,h,avatarLeft,1089-dh,dw,dh)
  }

  f(46,600,INK,DISPLAY_SERIF)
  g.fillText(data.today>0?'Active play: '+timeLabel(data.today):'Active play: not recorded',left,441)
  f(40,400,INK)
  const rowY=526,lineGap=49,rowGap=10
  const textX=left+24,max=textRight-textX
  const lines=rows.map(row=>wrap(g,row.replace(/^✓ /,''),max))
  const cost=(i:number)=>lines[i]!.length*lineGap+rowGap
  const capacity=1100-rowY
  let visible=lines.map((_,i)=>i)
  if(visible.reduce((n,i)=>n+cost(i),0)>capacity) {
    // Keep the lesson total and all counts the player explicitly opted into; fill with
    // earlier entries in their original deterministic order. The footer count is omitted detail lines, not events.
    const publicSize=privateCounts?cardRows(data,activities,false,+now).length:rows.length
    const pinned=visible.filter(i=>(i===0&&/lessons? completed$/.test(rows[0]!))||i>=publicSize)
    const chosen=new Set(pinned)
    const budget=capacity-(lineGap+rowGap)
    let used=pinned.reduce((n,i)=>n+cost(i),0)
    for(const i of visible)if(!chosen.has(i)&&used+cost(i)<=budget){chosen.add(i);used+=cost(i)}
    visible=visible.filter(i=>chosen.has(i))
  }
  if(!rows.length)g.fillText('No activity recorded yet.',left,rowY)
  let y=rowY
  for(const i of visible){
    g.fillStyle=SOFT;g.beginPath();g.arc(left+6,y-11,2.6,0,Math.PI*2);g.fill()
    g.fillStyle=INK
    for(const ln of lines[i]!){g.fillText(ln,textX,y);y+=lineGap}
    y+=rowGap
  }
  const omitted=rows.length-visible.length
  if(omitted){f(37,400,SOFT);g.fillText('+'+omitted+' more '+(omitted===1?'detail':'details'),left,y)}

  if(logo){
    const ratio=logo.naturalWidth/logo.naturalHeight,w=Math.min(175,98*ratio)
    g.drawImage(logo,left,1199,w,w/ratio)
  }else{f(29,600,INK,DISPLAY_SERIF);g.fillText('Grind District',left,1262)}
  drawQr(g,DAYBOOK_PLAY_URL,842,1156,150)
  f(30,600,INK,DISPLAY_SERIF);g.textAlign='center';g.fillText('Scan to play',917,1322)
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
  const scope=recapScope(),revision=recapStamp(scope); let version=0, invalid=false
  const same=()=>!invalid&&!!scope&&scope===recapScope()&&recapStamp(scope)===revision&&isSameSave()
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
  const show=()=>{if(!same()||!box.isConnected||make.getAttribute('aria-busy')==='true')return;status.textContent='Taking your picture…';make.setAttribute('aria-busy','true')
    try{portrait=capture()}catch{portrait=null}
    void paint().finally(()=>make.removeAttribute('aria-busy'))
  }
  const make=h.button('Preview my card','primary',show)
  const paint=async()=>{
    const pass=++version
    tile.replaceChildren(); if(!same())return
    const sum=snapshot()
    try{
      const {canvas,avatar,rows}=await drawDaybookCard(sum,toggle.checked,portrait,new Date(),getSave().activities)
      if(!same()||pass!==version||!box.isConnected)return
      const img=create('img');img.src=canvas.toDataURL('image/png')
      img.alt=CAPTION+' '+timeLabel(sum.today)+' active. '+(rows.length ? rows.join('. ')+'. ' : 'No activity logged yet. ')+(avatar?'Your full-body avatar. ':'Avatar unavailable. ')+'The QR opens the public game.'
      tile.append(img)
      const canExport=()=>same()&&pass===version&&box.isConnected&&img.isConnected
      avatarHint.textContent=avatar?'':'Avatar not ready. Return to the city, then try the preview again.'
      const controls=create('div');controls.className='daybook-card-actions'
      const save=h.button('Save picture','ghost',()=>{
        if(!canExport())return
        const link=create('a');link.href=img.src;link.download=FILENAME;link.click();say('Picture saved.')
      })
      const copy=h.button('Copy caption','ghost',()=>{
        if(!canExport())return
        const caption=CAPTION+' '+DAYBOOK_PLAY_URL
        if(!navigator.clipboard){say(caption);return}
        void navigator.clipboard.writeText(caption).then(()=>{if(canExport())say('Caption copied.')},()=>{if(canExport())say(caption)})
      })
      controls.append(save,copy);tile.append(controls)
      // Prepare the file before tapping Share so mobile browsers keep the user's activation. No upload path.
      canvas.toBlob(blob=>{
        if(!same()||pass!==version||!blob||!box.isConnected||!navigator.share)return
        const file=new File([blob],FILENAME,{type:'image/png'})
        try {
          if(navigator.canShare?.({files:[file]}))controls.prepend(h.button('Share picture','primary',()=>{
            if(!canExport())return
            void navigator.share({files:[file],title:CAPTION}).catch((e:unknown)=>{
              if(canExport()&&!(e instanceof Error&&e.name==='AbortError'))say('Use Save picture to post it yourself.')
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
    status.textContent='Reopen your own profile to preview your card.'
  }}
  if(!same()){make.hidden=true;status.textContent='Open your own profile to preview your card.'}
  box.append(guard,top,intro,make,options,tile,avatarHint,footer,game,status)
  return { box, preview:show }
}
