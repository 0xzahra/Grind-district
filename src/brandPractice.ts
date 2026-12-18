import { coachBar } from './coachBar.ts'
import { cleanUsername } from '../api/_username.ts'
import { POST_FORMATS, postFormatIssue, type PostFormat } from './brandPostFormats.ts'
import './brandPractice.css'

const channels = {
  X: 'Open with the result in one sentence. Put a sample in the next paragraph.',
  LinkedIn: 'Describe a professional problem, the work you did and one observable result.',
  Telegram: 'Answer one question the group already asks. Check its rules before offering a service.',
  TikTok: 'Write your first spoken line. Follow it with a shot that shows your work.',
  Instagram: 'Choose the first image of your carousel. Put the result in the first line of the caption.',
  Facebook: 'Name a local need. Share one relevant example and invite a specific response.',
  Reddit: 'Read the community rules. Lead with a useful answer; disclose your role and omit promotion where prohibited.',
}
type Channel = keyof typeof channels
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text='') => {
  const el = document.createElement(tag); el.textContent=text; return el
}
export function openBrandDesk(opener: HTMLButtonElement) {
  const d=node('dialog'); d.className='gd-brand-desk';d.setAttribute('aria-label','Personal brand studio')
  const head=node('header'), body=node('section'), nav=node('footer')
  const close=node('button','Close');close.type='button';close.onclick=()=>d.close()
  head.append(node('small','PLAYGROUND / COMMUNITY'),close)
  const title=node('h2','Personal brand studio')
  const privacy=node('p','Private rehearsal. Nothing is saved, claimed or posted. Closing clears your draft.')
  // Only authored hints go to this optional, device-local voice; never a learner's draft.
  const mentor=coachBar('Look for a promise you can check.',true,true,true)
  const guide=mentor.bar;guide.classList.add('gd-brand-guide')
  body.tabIndex=-1
  d.append(head,title,privacy,body,guide,nav)
  let step=0,channel:Channel='X',postFormat:PostFormat='Mistake',visual='Forest',choice='',metric='',audience='',result='',proof='',handle='',copy='',baseline=''
  const accents:Record<string,string>={Forest:'#54dfa4',Amber:'#efc16c',Sky:'#92c7fc'}
  let retired=false
  const dispose=()=>{if(retired)return;retired=true;mentor.dismiss();d.remove();if(opener.isConnected)opener.focus({preventScroll:true})}
  d.onclose=dispose
  // Dialog is outside its parent sheet: discard draft if the source is unmounted.
  const observer=new MutationObserver(()=>{if(!opener.isConnected&&d.open)d.close()})
  observer.observe(document.body,{subtree:true,childList:true});d.addEventListener('close',()=>observer.disconnect(),{once:true})
  d.addEventListener('keydown',e=>e.stopPropagation());d.addEventListener('keyup',e=>e.stopPropagation())
  const button=(name:string, action:()=>void)=>{const b=node('button',name);b.type='button';b.onclick=action;return b}
  const say=(s:string)=>{mentor.say(s)}
  function field(label:string,value:string,example:string,multi:boolean,fn:(v:string)=>void,max:number) {
    const wrap=node('label',label),input=multi?node('textarea'):node('input')
    input.value=value;input.placeholder=example;input.maxLength=max;input.autocomplete='off';input.spellcheck=!multi
    if(multi){input.translate=false;input.setAttribute('autocorrect','off')}
    const notes:Record<string,string>={
      'Who do you help?':'Name one group instead of trying to help everyone.',
      'What do you help them do?':'Choose an outcome a reader could check.',
      'What proof could you pin?':'Choose a practice sample or work you have permission to show.',
      'Practise a username':'This is a practice link. It does not reserve a username or publish the profile.',
      'Draft the post in your own words':'Edit any AI draft into your own voice. Use one example, clear punctuation and a small invitation.',
    }
    input.onfocus=()=>say(notes[label]||'Try a draft in your own words.')
    input.oninput=()=>fn(input.value);wrap.append(input);body.append(wrap)
    return input
  }
  function picker<T extends string>(label:string,values:T[],current:T,onPick:(s:T)=>void) {
    const wrap=node('label',label),select=node('select');for(const s of values)select.add(new Option(s,s));select.value=current
    select.onchange=()=>onPick(select.value as T);wrap.append(select);body.append(wrap)
  }
  const nextStep=(n:number)=>{step=n;render();body.focus({preventScroll:true});d.scrollTop=0}
  function render() {
    body.replaceChildren();nav.replaceChildren()
    if(step===0) {
      body.append(node('small','01 / 03 · Study a profile'),node('h3','Who would you introduce to a campus organiser?'))
      for(const [key,msg] of [['reach','“Digital expert • 100k followers • serious enquiries only.”'],['work','“I help campus clubs fill volunteer shifts. Pinned: a rota template and a labelled practice example.”']]){
        const b=button(msg,()=>{choice=key;render();say(key==='work'?'You can tell who the work is for and inspect an example. Borrow the structure, not the wording.':'A large following does not tell the organiser what this person can deliver. Compare the other profile.')})
        b.setAttribute('aria-pressed',String(key===choice));body.append(b)
      }
      const next=button('Draft my profile',()=>nextStep(1));next.disabled=choice!=='work';nav.append(next)
      if(!choice)say('Look for the promise you can check, not the biggest number.')
    }else if(step===1){
      body.append(node('small','02 / 03 · Build a profile'),node('h3','Let a stranger see the fit'))
      field('Who do you help?',audience,'Campus event organisers',false,v=>audience=v,65)
      field('What do you help them do?',result,'Fill volunteer shifts with a rota people can read on a phone',false,v=>result=v,110)
      field('What proof could you pin?',proof,'Before-and-after rota, shared with permission',false,v=>proof=v,130)
      field('Practise a username',handle,'campusdesign',false,v=>{handle=v;updateLink()},21)
      const link=node('output');link.className='gd-brand-link';body.append(link)
      function updateLink(){const u=cleanUsername(handle.trim().replace(/^@/,''));link.textContent=handle.trim()?(u.ok?'Preview only: grinddistrict.app/@'+u.name:('reason' in u?u.reason:'Check the handle.')):'Preview only: grinddistrict.app/@username'}
      updateLink()
      picker('Visual to repeat on your profile and pinned sample',Object.keys(accents),visual,s=>{visual=s;d.style.setProperty('--brand-accent',accents[s]!)})
      nav.append(button('Back',()=>nextStep(0)),button('Try it on a platform',()=>{
        const missing=[audience,result,proof].findIndex(s=>!s.trim())
        if(missing!==-1){body.querySelectorAll('input')[missing]?.focus();say(['Name one group first.','Name a result they can recognise.','Use one piece of work you can show with permission.'][missing]!);return}
        if(handle.trim()&&!cleanUsername(handle.trim().replace(/^@/,'')).ok){body.querySelectorAll('input')[3]?.focus();say('Adjust the practice handle, or leave it blank.');return}
        nextStep(2)
      }))
      say('Try a nickname and sample work. Don’t enter a real client’s private details.')
    }else{
      body.append(node('small','03 / 03 · Test your offer'),node('h3','Show one sample. Make one invitation.'))
      const card=node('article');card.className='gd-brand-card'
      card.append(node('small','PROFILE PREVIEW'),node('strong','I help '+audience.trim()+' '+result.trim().replace(/[.!?]+$/,'')+'.'),node('p','Pinned proof: '+proof.trim()))
      body.append(card)
      const channelHint=node('p')
      picker('Practise for',Object.keys(channels) as Channel[],channel,s=>{channel=s;channelHint.textContent=channels[s]})
      channelHint.textContent=channels[channel];body.append(channelHint)
      const formatHint=node('p',POST_FORMATS[postFormat].prompt);formatHint.id='gd-brand-format-hint';formatHint.setAttribute('aria-live','polite')
      picker('Post format',Object.keys(POST_FORMATS) as PostFormat[],postFormat,s=>{
        postFormat=s;formatHint.textContent=POST_FORMATS[s].prompt;editor.placeholder=POST_FORMATS[s].shape
      })
      const sample=node('details');sample.className='gd-brand-sample'
      sample.append(node('summary','See a first draft and an edit'),
        node('small','GENERIC FIRST DRAFT'),
        node('p','Introducing an innovative solution that streamlines team coordination and empowers volunteers to maximise impact.'),
        node('small','EDITED VERSION'),
        node('p','Our club rota had every shift in one long group message. Two people turned up at the same time.'),
        node('p','I split the rota by day and put the sign-up link under each one. Try it for your next event.'),
        node('p','If you start with AI, check the details and rewrite the post with a real example you are allowed to share. This practice checks formatting, not how the post was written.'))
      body.append(formatHint,sample)
      const editor=field('Draft the post in your own words',copy,POST_FORMATS[postFormat].shape,true,v=>{copy=v;editor.removeAttribute('aria-invalid')},800)
      editor.setAttribute('aria-describedby',formatHint.id)
      const compare=node('details')
      compare.append(node('summary','Try a second draft'))
      const first=node('p',baseline || 'Keep a first version here while you try a different opening. Both clear on close.');first.style.whiteSpace='pre-wrap';first.translate=false
      compare.append(first,button('Keep current draft for comparison',()=>{if(!copy.trim()){say('Write a first draft before comparing.');return};baseline=copy;first.textContent=baseline;say('Change one thing in the editor. Which version makes the next step clearer?')}))
      body.append(compare)
      picker('Choose the result you would measure',['Choose a measure','Follower count','Relevant enquiries or sales'],metric||'Choose a measure',v=>metric=v)
      nav.append(button('Edit profile',()=>nextStep(1)),button('Review my draft',()=>{
        const issue=postFormatIssue(copy)
        editor.setAttribute('aria-invalid',String(!!issue))
        if(issue){
          editor.focus()
          say({
            empty:'Write your own short draft. Show the work before asking for a sale.',
            paragraphs:'Separate two short paragraphs with a blank line. A link by itself is not a paragraph.',
            spacing:'Remove extra spaces at the edges. Leave one blank line between paragraphs.',
            punctuation:'Finish each paragraph with punctuation, so the next one reads as a new thought.',
          }[issue])
          return
        }
        if(metric!=='Relevant enquiries or sales'){say('Which result tells you that the right people want the work?');return}
        say('Ready to test. Ask one reader who this is for and what they would do next. Revise the unclear part. This draft has not been published.')
      }))
      say('A respectful offer names one useful next step. Leave room for a no.')
    }
  }
  render();document.body.append(d);d.showModal()
}
