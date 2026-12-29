import './sectionCertificate.css'
import { missingSectionLessons, sectionCredential } from './campusSections.ts'
import { getSave, isAccountBound, slotKey } from './state.ts'
import { SKILL_META, type SkillId } from './logic.ts'
import { shareLink, shareOrCopy } from './share.ts'

const node = <K extends keyof HTMLElementTagNameMap>(tag:K,text='') => {
  const n = document.createElement(tag); n.textContent=text; return n
}
const key = (text:string,onClick:()=>void, cls='ghost') => {
  const b=node('button',text); b.type='button'; b.className=cls; b.onclick=onClick; return b
}
type CertResponse={certId?:string;serial?:string;error?:string;missing?:string[];certificates?:OwnedRow[]}
async function request(op:string, body:Record<string,unknown>, sync=false):Promise<CertResponse|null> {
  const owner=getSave(),slot=slotKey()
  const current=()=>getSave()===owner&&slotKey()===slot&&isAccountBound()
  const {accessToken,syncProgress}=await import('./login.ts')
  const token=await accessToken()
  const near=token ? undefined : (await import('./state.ts')).heldNearProof()
  if (!current()) return null
  if (!token && !near) return {error:'Sign in again to open your account certificates.'}
  if (token && sync) await syncProgress(token).catch(()=>false)
  if (!current()) return null
  const r=await fetch('/api/profile?op='+op,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({...body,...(near?{near}:{})})})
  const result=await r.json() as CertResponse
  if (!r.ok) return {error:result.error ?? 'Certificate service unavailable. Try again.',missing:result.missing}
  return result
}
export async function openSectionCertificate(id:string, verify?:Promise<boolean>) {
  const section=sectionCredential(id), owner=getSave(), slot=slotKey()
  if (!section || missingSectionLessons(id,owner.skills)?.length) return
  document.getElementById('section-certificate')?.remove()
  const dlg=document.createElement('dialog'); dlg.id='section-certificate'; dlg.className='gd-section-cert'
  const title=node('h2',section.title), status=node('p','Checking your completed section…'), content=node('div')
  dlg.setAttribute('aria-label',section.title+' certificate')
  status.setAttribute('role','status')
  dlg.append(title,status,content,key('Close',()=>dlg.close()))
  dlg.addEventListener('close',()=>dlg.remove(),{once:true})
  document.body.append(dlg); dlg.showModal()
  const current=()=>dlg.isConnected&&getSave()===owner&&slotKey()===slot
  const issue=async()=>{
    status.textContent='Checking your completed section…'; content.replaceChildren()
    if (!isAccountBound()) {
      status.textContent='Section completed on this device. Sign in to request a verified certificate. Your lessons stay on your CV.'
      content.append(key('Create or open account',()=>{dlg.close();void import('./login.ts').then(m=>m.openLogin('Sign in to verify your section certificate.','signup'))},'primary'))
      return
    }
    try {
      if (verify) {await verify;verify=undefined}
      if (!current()) return
      const result=await request('cert-issue',{course:id},true)
      if (!current()) return
      if (result?.serial && /^GD-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(result.serial)) {
        const url='/cert/'+result.serial
        status.textContent='Section certificate earned · '+result.serial
        const img=node('img');img.alt=section.title+' certificate';img.src=url+'/image.png'
        const publicLink=node('a','View or share verified certificate');publicLink.href=url;publicLink.target='_blank';publicLink.rel='noopener noreferrer'
        const download=node('a','Download PNG');download.href=img.src;download.download='grind-district-'+id+'.png'
        const share=key('Share certificate',()=>{if(current())void shareOrCopy(section.title+' certificate',shareLink(url,'cert',owner.username),'cert').then(r=>{if(current())share.textContent=r==='copied'?'Link copied':r==='shared'?'Shared':'Could not share; open or copy the link.'})},'primary')
        img.addEventListener('error',()=>{if(current())status.textContent='Certificate issued · '+result.serial+'. The image did not load; use the verified link or try image download again.'},{once:true})
        content.append(img,publicLink,download,share)
        // Mint as NFT on Base (optional), the same panel the earlier lesson certificates use.
        const mint=node('div'); mint.className='cert-mint'
        content.append(mint)
        void import('./certMint.ts').then(m=>m.renderMint(mint,id,result?.certId||result!.serial!)).catch(()=>{mint.remove()})
      } else {
        status.textContent=result?.error ?? 'Could not reach the certificate service. Your progress is saved.'
        const missing=section.required.filter(lesson=>result?.missing?.includes(lesson))
        if (missing.length) content.append(key('Confirm '+SKILL_META[missing[0]!].title,()=>{const lesson=missing[0] as SkillId;dlg.close();window.dispatchEvent(new CustomEvent('gd:course',{detail:lesson}))},'primary'))
        content.append(key('Check again',()=>void issue()))
      }
    } catch { if(current()) {status.textContent='Could not load the certificate right now. Your progress is saved.';content.append(key('Try again',()=>void issue()))} }
  }
  await issue()
}
type OwnedRow={course_id:string;serial:string;course_title:string}
/** Account history includes current sections and older credentials even on a fresh device. */
export function earlierCertificates(): HTMLElement {
  const box=node('details');box.append(node('summary','Issued certificates · synced to your account'))
  const list=node('ul'), status=node('p','Your issued certificates are stored on your account, not just this device.')
  status.setAttribute('role','status')
  box.append(status,list)
  const owner=getSave(),slot=slotKey()
  const current=()=>box.isConnected&&getSave()===owner&&slotKey()===slot&&isAccountBound()
  let running=false
  const load=async()=>{
    if(running || !current())return
    running=true
    status.textContent='Loading your account certificates…';list.replaceChildren()
    try{
      const result=await request('cert-owned',{})
      if(!current())return
      if(!result || result.error || !Array.isArray(result.certificates))throw Error(result?.error??'Certificate service unavailable.')
      const rows=result.certificates.filter((r:OwnedRow)=>typeof r.course_title==='string'&&/^GD-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(r.serial))
      status.textContent=rows.length?rows.length+' issued certificate'+(rows.length===1?'':'s')+' · available on every signed-in device.':'No issued certificates yet. Complete and verify a Campus section to earn one.'
      for(const r of rows){
        const item=node('li'),link=node('a',r.course_title),url='/cert/'+r.serial
        link.href=url;link.target='_blank';link.rel='noopener noreferrer'
        const serial=node('span',' · '+r.serial)
        const download=node('a','Download PNG');download.href=url+'/image.png';download.download='grind-district-'+r.serial+'.png'
        const share=key('Share',()=>{if(current())void shareOrCopy(r.course_title+' certificate',shareLink(url,'cert',owner.username),'cert').then(result=>{if(current())share.textContent=result==='copied'?'Copied':result==='shared'?'Shared':'Try again'})})
        item.append(link,serial,node('br'),download,node('span',' · '),share);list.append(item)
      }
    }catch(e){
      if(current())status.textContent=(e instanceof Error?e.message:'Certificate service unavailable.')+' Use Refresh certificates to retry.'
    }finally{running=false}
  }
  box.append(key('Refresh certificates',()=>void load()))
  box.addEventListener('toggle',()=>{if(box.open)void load()})
  return box
}
