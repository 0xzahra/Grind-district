import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import { mountNftMarketplacePractice } from './nftMarketplacePractice.ts'
import { makePracticeWallet } from './practiceWallet.ts'
import { practiceBadge } from './practiceBadge.ts'
import './walletTrainingEntry.css'

/** One offline marketplace for buyer practice, collection creation and guided creator practice. */
export function openNftMarketplacePractice(back:()=>void=()=>{}, start: 'market' | 'create' = 'market', technical = false) {
  const dlg=document.createElement('dialog')
  dlg.className='pws wallet-training nft-marketplace-training';dlg.dataset.workspace='marketplace'
  dlg.setAttribute('aria-label','NFT Marketplace')
  dlg.addEventListener('keydown',event=>event.stopPropagation())
  const header=document.createElement('header'), heading=document.createElement('div'),h=document.createElement('h2')
  heading.className='pws-header-heading'; h.textContent='NFT Marketplace'
  const close=document.createElement('button');close.type='button';close.textContent='Close';close.onclick=()=>dlg.close()
  heading.append(h,practiceBadge());header.append(heading,close)
  const content=document.createElement('section');content.className='pws-content'
  const status=document.createElement('p');status.className='pws-status';status.setAttribute('role','status')
  dlg.append(header,content,status);document.body.append(dlg)
  dlg.onclose=()=>{dlg.remove();back()}
  mountNftMarketplacePractice(content,makePracticeWallet(20),(result)=>{status.textContent='Zahra: '+result},()=>{
    finishStandalonePractice('nft'); window.dispatchEvent(new CustomEvent('gd:recap-practice',{detail:'nfts'}))
  }, { start, openWorkshop: async (button) => {
    if (button.disabled) return
    button.disabled = true
    try {
      const { openNftWorkshop } = await import('./nftWorkshop.ts')
      if (dlg.open && button.isConnected) {
        button.disabled = false
        button.focus({preventScroll:true})
        openNftWorkshop(technical,true)
      }
    } catch {
      status.textContent = 'The Creator Workshop did not open. Try again.'
    } finally {
      button.disabled = false
    }
  } })
  dlg.showModal();beginStandalonePractice('nft');close.focus({preventScroll:true})
}
