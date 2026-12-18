import { recapScope, snapshot, timeLabel, recapRows } from './dayRecap.ts'
import './dayRecap.css'
const create=<K extends keyof HTMLElementTagNameMap>(tag:K, text='')=>{const x=document.createElement(tag);x.textContent=text;return x}
class TimePanel extends HTMLElement {
  private clock=0
  connectedCallback(){
    this.setAttribute('aria-label','Your screen time')
    const metrics=create('div');this.replaceChildren(metrics)
    const paint=()=>{const s=snapshot()
      const head=create('strong','Screen time'), list=create('dl')
      for(const [label,value] of [['Today',s.today],['This week',s.week],['All time',s.all]] as const){const cell=create('div');cell.append(create('dt',label),create('dd',timeLabel(value)));list.append(cell)}
      metrics.replaceChildren(head,list,create('small','Active play on this browser since tracking began. Pauses when you leave or go idle. Weeks start Monday.'))
    }
    paint(); this.clock=window.setInterval(paint,15_000)
    if(this.hasAttribute('recap')){
      const action=create('button','Make today’s recap');action.type='button';action.className='cr-btn'
      const feedback=create('small');feedback.setAttribute('role','status')
      action.onclick=()=>{
        const block=makeRecapView({para:(t,cl)=>{const p=create('p',t);p.className=cl??'';return p},button:(t,cl,fn)=>{const b=create('button',t);b.type='button';b.className=cl;b.onclick=fn;return b}},msg=>{feedback.textContent=msg})
        action.replaceWith(block);this.append(feedback)
      };this.append(action)
    }
  }
  disconnectedCallback(){clearInterval(this.clock)}
}
if(!customElements.get('gd-own-time'))customElements.define('gd-own-time',TimePanel)
export const screenTimeBox=(recap=false)=>{const box=document.createElement('gd-own-time');if(recap)box.setAttribute('recap','');return box}

const caption='How my day went in Grind District.'
const url='https://www.grinddistrict.app/'
export function drawRecap(summary:ReturnType<typeof snapshot>, details:boolean, now=new Date()){
  const c=create('canvas');c.width=1080;c.height=1350
  const g=c.getContext('2d');if(!g)throw Error('Canvas unavailable')
  const f=(px:number,weight:number)=>{g.font=weight+' '+px+'px system-ui, sans-serif'}
  const bg=g.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#f4f8ed');bg.addColorStop(1,'#dff2e5');g.fillStyle=bg;g.fillRect(0,0,1080,1350)
  g.fillStyle='#07573e';g.fillRect(0,0,1080,20)
  g.fillStyle='#0b4937';f(30,750);g.fillText('GRIND DISTRICT    /    DAYBOOK',76,115)
  f(29,550);g.fillText(now.toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}),76,173)
  g.fillStyle='#0c241a';f(77,760);g.fillText('How my day went',72,310);g.fillText('in Grind District.',72,405)
  g.fillStyle='#0b4e39';g.beginPath();g.roundRect(72,463,936,184,24);g.fill()
  g.fillStyle='#bcf6d1';f(27,650);g.fillText('ACTIVE PLAY TODAY',112,520);g.fillStyle='#fff';f(66,730);g.fillText(timeLabel(summary.today),112,606)
  g.fillStyle='#365444';f(29,700);g.fillText('MY ACTIVITY',76,740)
  const rows=recapRows(summary,details)
  const lines=rows.length?rows:['No activities to show yet.']
  const two=lines.length>7, perColumn=two?Math.ceil(lines.length/2):lines.length
  g.fillStyle='#10271d';f(two?32:43,600)
  for(const [i,label] of lines.entries()){
    const col=two&&i>=perColumn?1:0
    g.fillText(label,76+col*468,820+(i%perColumn)*Math.min(60,390/Math.max(1,perColumn-1)),two?438:910)
  }
  g.fillStyle='#476254';g.fillRect(76,1246,928,2);f(30,650);g.fillText('PLAY FREE   /   GRINDDISTRICT.APP',76,1303)
  return c
}
type Ui={para:(text:string,cls?:string)=>HTMLElement;button:(label:string,cls:string,on:()=>void)=>HTMLElement}
export function makeRecapView(h:Ui, say:(msg:string)=>void){
  const box=create('div');box.className='pcard gd-recap'
  const privateLabel=create('label'), toggle=create('input');toggle.type='checkbox';privateLabel.append(toggle,' Include purchase and interaction counts (no names or amounts)')
  const tile=create('div'), flags=create('p');flags.className='muted'
  const scope=recapScope()
  let drawVersion=0
  const same=()=>!!scope&&recapScope()===scope
  const paint=()=>{
    const ver=++drawVersion;tile.replaceChildren();if(!same()){flags.textContent='Open your own profile to make a recap.';return}
    const sum=snapshot(), rows=recapRows(sum,toggle.checked)
    const card=drawRecap(sum,toggle.checked)
    const image=create('img');image.className='pcard-img';image.alt=caption+' '+timeLabel(sum.today)+' active. '+rows.join('. ')
    image.src=card.toDataURL('image/png')
    tile.append(image);flags.textContent='Only what was recorded here today. No names, wallet data, messages or purchase details appear. Nothing posts automatically.'
    const controls=create('div');controls.className='pcard-row'
    const download=()=>{if(!same()||ver!==drawVersion)return;const a=create('a');a.href=image.src;a.download='my-grind-district-day.png';a.click()}
    const copy=h.button('Copy caption','ghost',()=>{if(same()&&!navigator.clipboard){say(caption+' '+url);return}if(same())void navigator.clipboard.writeText(caption+' '+url).then(()=>say('Caption copied.'),()=>say(caption))})
    // Prepare the file before the tap so iOS keeps the user activation for share().
    card.toBlob(blob=>{
      if(ver!==drawVersion||!same()||!blob)return
      const file=new File([blob],'my-grind-district-day.png',{type:'image/png'})
      if(navigator.canShare?.({files:[file]})) {
        const share=h.button('Share picture','primary',()=>{if(same())void navigator.share({files:[file],title:caption,text:caption+' '+url}).catch((e:unknown)=>{if(!(e instanceof Error&&e.name==='AbortError'))say('Use Save picture to post it yourself.')})})
        controls.prepend(share)
      }
    },'image/png')
    controls.append(h.button('Save picture','ghost',download),copy);tile.append(controls)
  }
  // A card stays on screen only for the player who opened it. The preview image itself
  // is removed as soon as this tab learns the account changed, not just the share controls.
  // Keep callbacks instance-specific: the custom element has no global account state.
  if(!customElements.get('gd-recap-guard')){
    class Guard extends HTMLElement{
      check?:()=>void
      private run=()=>this.check?.()
      connectedCallback(){window.addEventListener('gd-auth-changed',this.run);window.addEventListener('storage',this.run)}
      disconnectedCallback(){window.removeEventListener('gd-auth-changed',this.run);window.removeEventListener('storage',this.run)}
    }
    customElements.define('gd-recap-guard',Guard)
  }
  const guard=document.createElement('gd-recap-guard') as HTMLElement & { check?:()=>void }
  guard.check=()=>{if(!same()){tile.replaceChildren();toggle.disabled=true;flags.textContent='Reopen your own profile to make a recap.'}}
  box.append(guard)
  toggle.addEventListener('change',paint)
  box.append(privateLabel,tile,flags);paint()
  return box
}
