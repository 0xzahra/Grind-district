import { SHIFTS, managerResult, type ShiftIndex } from './marketManagerModel.ts'
import { slotKey } from './state.ts'
import { lang } from './i18n.ts'
import { savePracticeEvidence } from './portfolioEvidence.ts'
import './marketManager.css'

export function marketManagerCard() {
  const ha=lang()==='ha'
  const t=(en:string,hausa:string)=>ha?hausa:en
  const root=document.createElement('section');root.className='mm-case';root.setAttribute('aria-label',t('McGrind manager challenge','Ƙalubalen manajan McGrind'))
  const slot=slotKey()
  let shift:ShiftIndex=0,open=false
  const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{
    const n=document.createElement(tag);n.textContent=text;n.className=cls;return n
  }
  const button=(text:string,fn:()=>void,cls='ghost')=>{
    const b=el('button',text,cls);b.type='button';b.onclick=fn;return b
  }
  const choose=(label:string,choices:{ value:string; text:string }[])=>{
    const l=el('label',label);const s=el('select');s.setAttribute('aria-label',label)
    for(const c of choices){const o=el('option',c.text);o.value=c.value;s.append(o)}l.append(s);return {l,s}
  }
  const draw=()=>{
    root.replaceChildren()
    root.append(el('small',t('CITY CASE · BUSINESS SIMULATION','AIKIN BIRNI · ATISAYEN KASUWANCI'),'mm-kicker'),el('h3',t('Run the McGrind counter','Gudanar da kantin McGrind')))
    if(!open){root.append(el('p',t('Investigate the day’s demand, check a supplier message and plan stock and prices. No real or in-game funds are used.','Bincika yawan masu saye, saƙon mai kawo kaya, da tsara adadin kaya da farashi. Ba a amfani da kuɗi na gaske ko na wasa.')),button(t('Start manager challenge','Fara ƙalubalen manaja'),()=>{open=true;draw()},'primary'));return}
    const data=SHIFTS[shift]
    const names=['Lokacin cin abincin rana','Ranar damina','Taron yamma']
    const briefs=['Ana sa ran kwastomomi 12 a farashin $4. Farashin mai kawo kaya da aka tabbatar shi ne $2 kowanne, kuma an rage abinci uku.','Ana sa ran kwastomomi takwas a farashin $4. Mai kawo kayan da aka tabbatar yana karɓar $2 kowanne, kuma an rage abinci biyu.','Ana sa ran kwastomomi 15 a farashin $4, amma kicin na iya shirya abinci 14 kawai. Farashin kaya $3 kowanne, an rage abinci huɗu.']
    const invoices=['Sunan mai kawo kaya ya yi daidai da rasitin hukuma. Saƙon neman a biya crypto da wuri ba ya cikin rasitin.','Rasitin bai nuna kuɗin isar da kaya ba. Ba a tabbatar da saƙon neman sabon ƙarin kuɗin yanar gizo ba.','Mai shirya taro ya tabbatar da oda ta hanyar tuntuɓar hukuma. Ba a tabbatar da saƙon sauya asusun banki ba.']
    root.append(el('p',t(data.name,names[shift]!),'mm-shift'),el('p',t('Open all three records to investigate the shift. Then make a decision.','Buɗe dukkan bayanai uku domin binciken aikin yau. Sannan ka yanke shawara.')))
    const clues=el('div','','mm-clues'), viewed=new Set<number>()
    const evidence=[[t('Customer forecast','Hasashen kwastomomi'),t(data.note,briefs[shift]!)],[t('Kitchen capacity','Ƙarfin kicin'),t(`The kitchen can serve at most ${data.limit} meals. Fixed overhead is $${data.fixed}. In this exercise, opening stock is included in costs and unused perishable food is written off.`,`Kicin na iya shirya abinci ${data.limit} kawai. Tsayayyen kuɗin gudanarwa shi ne $${data.fixed}. A wannan atisaye an haɗa kayan da ake da su da kuɗaɗe, kuma abincin da ya lalace ya zama asara.`)],[t('Supplier invoice','Takardar kuɗin mai kawo kaya'),t(data.invoice,invoices[shift]!)]]
    const stock=choose(t('Restock quantity','Adadin karin kaya'),[2,4,6,8,10,12].map(n=>({value:String(n),text:t(`${n} servings`,`Abinci ${n}`)})))
    stock.s.value='8'
    const price=choose(t('Menu price','Farashin abinci'),[3,4,5].map(n=>({value:String(n),text:t(`$${n} per meal`,`$${n} kowanne`)})))
    price.s.value='4'
    const contact=choose(t('Supplier payment decision','Shawarar biyan mai kawo kaya'),[{value:'',text:t('Select carefully','Zaɓa cikin hankali')},{value:'confirmed',text:t('Verify against the official invoice/contact','Tabbatar ta rasiti ko hanyar hukuma')},{value:'message',text:t('Trust the unsolicited message','Yarda da saƙon da ba a nema ba')}])
    const result=el('div','','mm-result');result.setAttribute('role','status');result.setAttribute('aria-live','polite')
    const run=button(t('Run simulated shift','Gudanar da atisaye'),()=>{
      if(slotKey()!==slot)return
      if(!contact.s.value){result.textContent=t('Choose how to handle the supplier message first.','Da farko zaɓi yadda za a bi da saƙon mai kawo kaya.');return}
      const chosenStock=Number(stock.s.value),chosenPrice=Number(price.s.value)
      const report=managerResult(shift,chosenStock,chosenPrice,contact.s.value==='confirmed')
      result.replaceChildren(el('h4',report.sound?t('Sound business decision','Shawarar kasuwanci mai kyau'):t('Room to improve','Ana iya ingantawa')),el('p',t(`Served ${report.sold} of ${report.demand} customers · ${report.unserved} missed · ${report.waste} unused servings.`,`An yi wa kwastomomi ${report.sold} cikin ${report.demand} hidima · ${report.unserved} ba a yi ba · abinci ${report.waste} ya rage.`)),
        el('p',t(`Revenue $${report.revenue} minus costs $${report.costs} = ${report.net<0?'loss':'profit'} $${Math.abs(report.net)}.`,`Kuɗin shiga $${report.revenue} – kuɗin kashewa $${report.costs} = ${report.net<0?'asara':'riba'} $${Math.abs(report.net)}.`)),
        el('p',report.safe?t('You checked the supplier using verified records.','Ka tabbatar da mai kawo kaya ta bayanan hukuma.'):t('Supplier risk: do not send money to the new account until independently verified.','Haɗari: kar a aika kuɗi zuwa sabon asusu sai an tabbatar da shi ta wata hanya mai zaman kanta.')),
        el('p',t('Even unsold stock costs money. Balance capacity, demand, price and trust. This is a fictional practice result.','Kayan da ba a sayar ba ma suna cin kuɗi. Daidaita ƙarfi, buƙata, farashi da amana. Wannan sakamakon atisaye ne kawai.')))
      if(report.sound)result.append(button(t('Save private practice sample','Ajiye samfurin atisaye a sirrance'),()=>{
        if(slotKey()!==slot)return
        const ok=savePracticeEvidence(slot,{id:'mcgrind-manager-'+shift,title:'McGrind manager · '+data.name,at:new Date().toISOString(),rubric:'Completed fictional business planning exercise: verified supplier, manageable waste and unmet demand, non-negative operating result. Not a verified credential.',work:`Restock ${chosenStock} servings; price $${chosenPrice}; served ${report.sold}/${report.demand}; unused ${report.waste}; revenue $${report.revenue}; costs $${report.costs}; net $${report.net}. Supplier independently verified.`,source:'local-practice-v1'})
        result.append(el('p',ok?t('Saved on this device only.','An ajiye a wannan na’urar kawai.'):t('Could not save locally.','An kasa ajiyewa a na’urar.')))
      }))
      result.append(button(t('Try another shift','Gwada wani aiki'),()=>{shift=((shift+1)%SHIFTS.length) as ShiftIndex;draw()},'primary'))
      result.scrollIntoView({block:'nearest',behavior:'instant'})
    },'primary')
    run.disabled=true
    evidence.forEach(([name,body],idx)=>{
      const details=el('details'),summary=el('summary',name);details.append(summary,el('p',body))
      details.addEventListener('toggle',()=>{if(details.open){viewed.add(idx);run.disabled=viewed.size!==evidence.length}})
      clues.append(details)
    })
    const controls=el('div','','mm-controls');controls.append(stock.l,price.l,contact.l)
    root.append(clues,controls,run,result,button(t('Return to case brief','Koma bayanan aiki'),()=>{open=false;draw()}))
  }
  draw();return root
}
