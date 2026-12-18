import { recapScope, recapHistory, localDayKey, timeLabel } from './dayRecap.ts'
import { daybookLabel, makeDaybook, privateDaybookSections } from './daybookModel.ts'
import { makeDaybookPdf } from './daybookPdf.ts'
import { getSave } from './state.ts'
import './daybook.css'

const el = <K extends keyof HTMLElementTagNameMap>(tag:K, cls='', copy='') => {
  const x=document.createElement(tag);if(cls)x.className=cls;if(copy)x.textContent=copy;return x
}
const button = (label:string, cls:string) => { const b=el('button',cls,label); b.type='button'; return b }

class DaybookGuard extends HTMLElement {
  check?:()=>void
  private validate=()=>this.check?.()
  connectedCallback(){for(const name of ['gd-auth-changed','storage','focus','pageshow'])window.addEventListener(name,this.validate)}
  disconnectedCallback(){for(const name of ['gd-auth-changed','storage','focus','pageshow'])window.removeEventListener(name,this.validate)}
}
if(!customElements.get('gd-daybook-guard'))customElements.define('gd-daybook-guard',DaybookGuard)

/** Mounted from the player's profile. Neither history nor the export can switch to another player in place. */
export function daybookHistoryNodes(isSameSave:()=>boolean){
  const root=el('section','gd-daybook');root.setAttribute('aria-label','Your private Daybook')
  const guard=document.createElement('gd-daybook-guard') as DaybookGuard
  const scope=recapScope(), own=()=>!!scope&&scope===recapScope()&&isSameSave()
  const lock=()=>{root.replaceChildren(el('p','gd-db-empty','Reopen your own profile to see your Daybook.'))}
  if(!own()){lock();return root}
  guard.check=()=>{if(!own())lock()}
  const intro=el('p','gd-db-intro','A private diary of activity the game recorded. This browser keeps up to 365 days of daily summaries and shows any available recent game history.')
  const nav=el('div','gd-db-nav')
  const date=el('select');date.setAttribute('aria-label','Choose a Daybook date')
  const older=button('← Older','gd-db-arrow');older.setAttribute('aria-label','Older dated page')
  const newer=button('Newer →','gd-db-arrow');newer.setAttribute('aria-label','Newer dated page')
  nav.append(older,date,newer)
  const page=el('article','gd-db-paper')
  const actions=el('div','gd-db-actions')
  const include=el('input');include.type='checkbox'
  const includeLabel=el('label');includeLabel.append(include,document.createTextNode('Include purchase and interaction counts'))
  const hint=el('small','','The PDF includes this date only. Names, balances, amounts and messages are never included.')
  const save=button('Download PDF','gd-db-export')
  const status=el('p','gd-db-status');status.setAttribute('role','status')
  actions.append(includeLabel,save,hint,status)
  root.append(guard,intro,nav,page,actions)
  let selected=localDayKey(Date.now())
  function refresh(){
    if(!own()){lock();return}
    const pages=makeDaybook(recapHistory(),getSave().activities)
    const index=Math.max(0,pages.findIndex((p)=>p.day===selected))
    const current=pages[index]!
    if(current.day!==selected)include.checked=false
    selected=current.day
    const retainFocus=document.activeElement===date
    date.replaceChildren(...pages.map(p=>{const opt=el('option','',daybookLabel(p.day));opt.value=p.day;return opt}))
    date.value=selected
    if(retainFocus&&document.activeElement!==date)date.focus()
    older.disabled=index===pages.length-1;newer.disabled=!index
    older.onclick=()=>choose(pages[index+1]?.day)
    newer.onclick=()=>choose(pages[index-1]?.day)
    const titles=el('div','gd-db-head')
    const dated=el('h4');const dateLabel=el('time','',daybookLabel(selected));dateLabel.dateTime=selected;dated.append(dateLabel)
    titles.append(el('div','gd-db-kicker','GRIND DISTRICT  /  DAYBOOK'),dated)
    const time=el('div','gd-db-time')
    time.append(el('span','','Active play'),el('strong','',current.activeMs?timeLabel(current.activeMs):'Not recorded'))
    const sections=privateDaybookSections(current,true)
    const content=el('div','gd-db-lines')
    for(const section of sections){
      const block=el('section','gd-db-entry')
      const list=el('ul')
      for(const row of section.rows)list.append(el('li','',row))
      block.append(el('h5','',section.label),list);content.append(block)
    }
    if(!sections.length)content.append(el('p','gd-db-empty',current.activeMs?'No other activity recorded for this date.':'No activity recorded for this date.'))
    page.replaceChildren(titles,time,content)
    const hasCounts=!!(current.purchases||current.players||current.agents)
    includeLabel.hidden=!hasCounts
    if(!hasCounts)include.checked=false
    save.disabled=!(current.activeMs||privateDaybookSections(current,include.checked).length)
    save.onclick=()=>{
      if(!own()){lock();return}
      // Refresh the selected day at the moment of the tap, not any other date or identity.
      const selectedPage=makeDaybook(recapHistory(),getSave().activities).find(p=>p.day===selected)
      if(!selectedPage||(!selectedPage.activeMs&&!privateDaybookSections(selectedPage,include.checked).length))return
      const url=URL.createObjectURL(new Blob([makeDaybookPdf(selectedPage,include.checked)],{type:'application/pdf'}))
      const a=el('a');a.href=url;a.download='grind-district-daybook-'+selectedPage.day+'.pdf'
      document.body.append(a);a.click();a.remove()
      window.setTimeout(()=>URL.revokeObjectURL(url),60_000)
      status.textContent='PDF prepared for '+daybookLabel(selectedPage.day)+'.'
    }
  }
  const choose=(key:string|undefined)=>{if(!key||key===selected)return;selected=key;include.checked=false;status.textContent='';refresh()}
  date.onchange=()=>choose(date.value)
  include.onchange=()=>{status.textContent='';refresh()}
  refresh()
  return root
}
