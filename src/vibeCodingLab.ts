import { VIBE_CHAPTERS, VIBE_READING, VIBE_NETWORKS, VIBE_STAGES } from './vibeCodingData.ts'
import './vibeCoding.css'

const el = <T extends keyof HTMLElementTagNameMap>(tag:T, text = '', style = '') => {
  const out = document.createElement(tag)
  if(text) out.textContent = text
  if(style) out.className = style
  return out
}
const button = (label:string, act:()=>void) => {
  const out = el('button',label); out.type = 'button'; out.onclick = act; return out
}
export function mountVibeCoding(
  parent:HTMLElement, announce:(msg:string,cue?:string)=>void, recap:()=>void,
):void {
  const shell = el('section','','vcamp')
  const heading = el('h3','Build a workshop list')
  const setup = el('label','Optional practice network')
  const network = el('select'); network.setAttribute('aria-label','Optional practice network')
  for(const [name] of VIBE_NETWORKS) { const o=new Option(name); if(/solana/i.test(name)) o.hidden=true; network.add(o) } // Solana Devnet hidden: Base only
  const networkNote=el('p',VIBE_NETWORKS[0][1],'vcamp-muted')
  network.onchange=()=>{
    networkNote.textContent=VIBE_NETWORKS[network.selectedIndex]?.[1]??VIBE_NETWORKS[0][1]
    reviewNetwork()
  }
  setup.append(network)
  let step=0,spent=0,errors=0,blocked=false,patched=false,saved=false,complete=false
  let reproduced=false, view:'Phone'|'Desktop'='Phone'
  const checks=new Set<string>()
  let previewBuilt=false, networkReviewed=false
  const mode = el('select')
  for (const [value, label] of [['','Not set'],['practice','practice (sample data)'],['live','live (wrong for this rehearsal)']]) mode.add(new Option(label,value))
  mode.setAttribute('aria-label','Preview mode')
  const previewResult=el('p','Build failed: Missing PUBLIC_APP_MODE','vcamp-build-log')
  previewResult.setAttribute('role','status')
  mode.onchange=()=>{
    previewBuilt=false
    previewResult.textContent='Setting changed. Run a new preview build to check it.'
  }
  const rebuild=button('Run preview build',()=>{
    previewBuilt=mode.value==='practice'
    previewResult.textContent=previewBuilt
      ? 'Preview is ready. PUBLIC_APP_MODE=practice. No live settings changed.'
      : mode.value==='live'?'Build stopped: preview must use sample data.':'Build failed: Missing PUBLIC_APP_MODE'
  })
  const previewSettings=el('div','','vcamp-tool')
  const modeLabel=el('label','PUBLIC_APP_MODE')
  modeLabel.append(mode)
  previewSettings.append(el('strong','Hosted preview · sample only'),modeLabel,rebuild,previewResult)

  const wallet=el('select'), rpc=el('select'), explorer=el('select')
  const networkCheck=el('div','','vcamp-tool')
  networkCheck.append(el('strong','Network check · simulated'))
  for(const [label, select] of [['Sample wallet network',wallet],['Sample RPC network',rpc],['Sample explorer network',explorer]] as const){
    select.setAttribute('aria-label',label)
    select.add(new Option('Not checked',''))
    for(const [name] of VIBE_NETWORKS.slice(1).filter(([n])=>!/solana/i.test(n))) select.add(new Option(name,name))
    const field=el('label',label)
    field.append(select);networkCheck.append(field)
    select.onchange=()=>{networkReviewed=false;networkStatus.textContent='Selection changed. Compare the three labels again.'}
  }
  const networkStatus=el('p')
  networkStatus.setAttribute('role','status')
  const review=button('Compare network labels',()=>{
    const target=network.value
    networkReviewed=[wallet,rpc,explorer].every(field=>field.value===target)
    networkStatus.textContent=networkReviewed
      ? 'All three match '+target+'. No connection or transaction made.'
      : 'Not a match. The sample wallet, RPC and explorer must all say '+target+'.'
  })
  networkCheck.append(review,networkStatus)
  function reviewNetwork(){
    networkReviewed=false
    for(const field of [wallet,rpc,explorer]) field.selectedIndex=0
    networkStatus.textContent=''
    if(step===6) render()
  }
  const networkMatches=()=>network.selectedIndex===0||networkReviewed

  const cost=el('output','','vcamp-budget')
  const evidence=el('p','','vcamp-feedback'); evidence.setAttribute('role','status')
  const story=el('div','','vcamp-story')
  const screen=el('div','','vcamp-preview')
  const log=el('ul','','vcamp-log')
  const progress=el('progress'); progress.max=VIBE_STAGES.length; progress.setAttribute('aria-label','Build steps finished')
  const prompts=el('details','','vcamp-prompts')
  prompts.append(el('summary','Copy a prompt or try a mini challenge'))
  for(const chapter of VIBE_CHAPTERS){
    const topic=el('details')
    const template=el('textarea',chapter.prompt); template.readOnly=true; template.rows=4
    template.setAttribute('aria-label',chapter.title+' prompt')
    const copy=button('Copy prompt',()=>{
      void (async()=>{
        try { await navigator.clipboard.writeText(chapter.prompt); evidence.textContent='Prompt copied.' }
        catch { template.focus(); template.select(); evidence.textContent='Selected. Use Copy on your device.' }
      })()
    })
    topic.append(el('summary',chapter.title),template,copy,el('p','Try it: '+chapter.exercise))
    if(chapter.title==='Before you paste into an AI tool'){
      const reading=el('ul')
      for(const [label,url] of VIBE_READING){
        const link=el('a',label); link.href=url; link.target='_blank'; link.rel='noopener noreferrer'
        const row=el('li'); row.append(link); reading.append(row)
      }
      topic.append(reading)
    }
    prompts.append(topic)
  }
  function sample(){
    const state=el('p',saved?'Saved':'Not saved')
    const save=button('Save sample workshop',()=>{saved=true;state.textContent='Saved';evidence.textContent='Saved in this preview. Now simulate refresh.'})
    const refresh=button('Simulate refresh',()=>{
      const hadSaved=saved
      if(!patched) saved=false
      if(hadSaved&&!patched) reproduced=true
      if(hadSaved&&saved&&patched) checks.add(view+' save')
      sample()
      evidence.textContent=saved?'After refresh: the workshop is still saved.':'After refresh: the workshop is not saved.'
      if(step===3||step===5) render()
    })
    const cancel=button('Cancel sample RSVP',()=>{
      const unchanged=saved
      if(patched&&unchanged) checks.add(view+' cancel')
      evidence.textContent=unchanged?'RSVP cancelled. The saved workshop did not change.':'RSVP cancelled. Check it after saving a workshop.'
      sample()
      if(step===5) render()
    })
    const sizes=el('select'); sizes.setAttribute('aria-label','Sample layout')
    for(const v of ['Phone','Desktop']) sizes.add(new Option(v,v,false,v===view))
    sizes.onchange=()=>{ view=sizes.value==='Desktop'?'Desktop':'Phone'; sample(); screen.querySelector('select')?.focus() }
    const frame=el('div','','vcamp-frame')
    frame.dataset.layout=view
    frame.append(el('p','Design club · Tomorrow at 3 p.m.'),state,save,refresh,cancel)
    screen.replaceChildren(el('strong','Sample app · Campus workshop'),sizes,frame,el('small',checks.size+' of 4 sample checks passed.'))
  }
  function render(focus=false){
    cost.value=spent+' training credits used · no real charges'
    progress.value=step
    if(step===VIBE_STAGES.length){
      network.disabled=true
      const result=el('h4','Release rehearsal complete')
      const proof=el('textarea')
      proof.readOnly=true;proof.rows=5
      proof.setAttribute('aria-label','Release notes')
      proof.value=[
        'Campus workshop list · rehearsal only',
        'Patch: keep a saved workshop after refresh.',
        'Preview build: passed with sample data.',
        'Phone and desktop: Save after refresh and Cancel both checked.',
        network.selectedIndex===0?'Network: not needed.':'Network labels matched: '+network.value+' (simulated).',
        'Rollback: return to the last working checkpoint.',
        'Not published. No wallet or funds used.',
      ].join('\n')
      const copyNotes=button('Copy release notes',()=>{
        void (async()=>{
          try { await navigator.clipboard.writeText(proof.value); evidence.textContent='Release notes copied.' }
          catch { proof.focus(); proof.select(); evidence.textContent='Release notes selected. Use Copy on your device.' }
        })()
      })
      result.tabIndex=-1
      story.replaceChildren(result,el('p','Keep this record of what worked and how to undo the change. No app was published.'),proof,copyNotes,button('Start another rehearsal',()=>{
        step=spent=errors=0;blocked=patched=saved=reproduced=false;checks.clear();view='Phone';network.disabled=false;network.selectedIndex=0;previewBuilt=false;mode.value='';previewResult.textContent='Build failed: Missing PUBLIC_APP_MODE';reviewNetwork();networkNote.textContent=VIBE_NETWORKS[0][1];log.replaceChildren();evidence.textContent='';sample();render(true)
      }))
      if(!complete){ complete=true; recap() }
      if(focus) result.focus()
      return
    }
    const [title,scenario,correct,wrong,small,big,reason,proof]=VIBE_STAGES[step]!
    const label=el('h4',(step+1)+' / '+VIBE_STAGES.length+' · '+title); label.tabIndex=-1
    const description=el('p',scenario)
    if(blocked){
      story.replaceChildren(label,description,el('p','Three unsuccessful attempts. Stop spending and restore the last working checkpoint.'),button('Return to checkpoint',()=>{
        blocked=false;errors=0;evidence.textContent='Checkpoint restored. Training credits already used still count.';render(true)
      }))
    }else{
      const choose=(right:boolean)=>{
        if(right&&step===3&&!reproduced){
          evidence.textContent='Prove the problem first: save the sample workshop, then simulate refresh.'
          screen.querySelector('button')?.focus()
          return
        }
        if(right&&step===4&&!previewBuilt){
          evidence.textContent='Set the preview mode and run the build before going on.'
          mode.focus()
          return
        }
        if(right&&step===6&&!networkMatches()){
          evidence.textContent='Match the sample wallet, RPC and explorer before rehearsing release.'
          wallet.focus()
          return
        }
        if(right&&step===5&&checks.size<4){
          evidence.textContent='In each sample layout, save, refresh, then cancel the RSVP. All four checks must pass.'
          screen.querySelector('select')?.focus()
          return
        }
        spent+=right?small:big
        if(right){
          log.append(el('li',proof))
          if(step===3){ patched=true; saved=false }
          step++;errors=0;sample()
        }else{
          errors++;blocked=errors>=3
        }
        render(right||blocked)
        evidence.textContent=(right?'Good call. ':'Not yet. ')+reason
        announce(evidence.textContent)
      }
      const options=el('div','','vcamp-options')
      for(const right of step%2===0?[false,true]:[true,false]) options.append(button(right?correct:wrong,()=>choose(right)))
      const tools=step===4?[previewSettings]:step===6&&network.selectedIndex>0?[networkCheck]:[]
      story.replaceChildren(label,description,...tools,options)
    }
    if(focus) label.focus()
  }
  const records=el('details')
  records.append(el('summary','Rehearsal log'),log)
  shell.append(heading,el('p','Brief → preview → test → fix → settings → verify → rehearse publishing. No AI calls, wallets, or real credits.'),setup,networkNote,cost,progress,story,evidence,screen,records,prompts)
  parent.append(shell)
  sample(); render()
}
