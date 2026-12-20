import './sectionCertificate.css'
import { missingSectionLessons, sectionCredential } from './campusSections.ts'
import { getSave, isAccountBound, slotKey } from './state.ts'
import { SKILL_META, type SkillId } from './logic.ts'

const node = <K extends keyof HTMLElementTagNameMap>(tag:K,text='') => {
  const n = document.createElement(tag); n.textContent=text; return n
}
const key = (text:string,onClick:()=>void, cls='ghost') => {
  const b=node('button',text); b.type='button'; b.className=cls; b.onclick=onClick; return b
}
async function request(op:string, body:Record<string,unknown>, sync=false) {
  const {accessToken,syncProgress}=await import('./login.ts')
  const token=await accessToken()
  const near=token ? undefined : (await import('./state.ts')).heldNearProof()
  if (!token && !near) return null
  if (token && sync) await syncProgress(token).catch(()=>false)
  const r=await fetch('/api/profile?op='+op,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({...body,...(near?{near}:{})})})
  return await r.json() as {certId?:string;serial?:string;error?:string;missing?:string[];certificates?:{course_id:string;serial:string;course_title:string}[]}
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
        content.append(img,publicLink,download)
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
export function earlierCertificates(): HTMLElement {
  const box=node('details');box.append(node('summary','Previously issued certificates'))
  const list=node('ul');box.append(list)
  const owner=getSave(),slot=slotKey()
  box.addEventListener('toggle',()=>{
    if(!box.open || box.dataset.loaded) return
    box.dataset.loaded='1';list.replaceChildren(node('li','Loading…'))
    void request('cert-owned',{}).then(result=>{
      if (!box.isConnected||getSave()!==owner||slotKey()!==slot) return
      const rows=(result?.certificates??[]).filter(r=>(sectionCredential(r.course_id)?.retired ?? true)&&/^GD-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(r.serial))
      list.replaceChildren(...rows.map(r=>{const item=node('li'),a=node('a',r.course_title);a.href='/cert/'+r.serial;a.target='_blank';a.rel='noopener noreferrer';item.append(a);return item}))
      if(!rows.length)list.append(node('li',result?.error ?? 'No earlier certificates found.'))
    }).catch(()=>{delete box.dataset.loaded;list.replaceChildren(node('li','Unavailable. Reopen this list to try again.'))})
  })
  return box
}
