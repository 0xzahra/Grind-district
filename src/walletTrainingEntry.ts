import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import { mountWalletPractice, type TrainingSide } from './walletPracticeUi.ts'
import { practiceBadge } from './practiceBadge.ts'
import './walletTrainingEntry.css'

/** The city launcher mounts only the offline wallet simulator, not other practice desks. */
export function openWalletTraining(side:TrainingSide,back:()=>void=()=>{}) {
  const dlg=document.createElement('dialog')
  dlg.className='pws wallet-training';dlg.dataset.workspace='wallet'
  dlg.setAttribute('aria-label','Wallets · hot and cold')
  dlg.addEventListener('keydown',event=>event.stopPropagation())
  const header=document.createElement('header'), heading=document.createElement('div'),h=document.createElement('h2')
  heading.className='pws-header-heading'; h.textContent='Wallets · hot and cold'
  const close=document.createElement('button');close.type='button';close.textContent='Close';close.onclick=()=>dlg.close()
  heading.append(h,practiceBadge());header.append(heading,close)
  const content=document.createElement('section');content.className='pws-content'
  const status=document.createElement('p');status.className='pws-status';status.setAttribute('role','status')
  dlg.append(header,content,status);document.body.append(dlg)
  dlg.onclose=()=>{dlg.remove();back()}
  mountWalletPractice(content,side,(result)=>{status.textContent='Zahra: '+result},()=>{
    finishStandalonePractice('wallets')
    if(side==='hot')window.dispatchEvent(new CustomEvent('gd:recap-practice',{detail:'wallet'}))
  })
  dlg.showModal();beginStandalonePractice('wallets');close.focus({preventScroll:true})
}
