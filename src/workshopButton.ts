// Optional practice. Only load a workshop when the learner opens it. Pass
// mode only: workshop decisions cannot grant course credit or update a save.
export function addWorkshop(parent: HTMLElement, id: string, pause: () => void, technical = () => false) {
  const people = id === 'people' || id === 'listening' || id === 'conversation' || id === 'speaking'
  // Hidden, not deleted (owner, 20 Dec): the city residents, Zahra Mentor, Spaces and the mock interview now carry
  // the human interaction practice, so the separate Human interactions entry is not shown to players.
  const HIDE_HUMAN_INTERACTIONS = true
  if (!people && id !== 'nfts' && id !== 'agents') return
  const launch = document.createElement('button')
  launch.type = 'button'
  launch.className = id === 'people' ? 'gd-people-link' : 'gd-workshop-open'
  launch.setAttribute('aria-haspopup', 'dialog')
  launch.lang = 'en'
  const label = (people ? 'Human interactions' : id === 'nfts' ? 'NFT creator workshop' : 'AI studio · Review & build')
  launch.textContent = label
  launch.onclick = async () => {
    if (launch.hasAttribute('aria-busy')) return
    pause()
    launch.setAttribute('aria-busy', 'true')
    launch.textContent = id === 'people' ? 'Opening…' : 'Opening workshop…'
    try {
      const ready = () => {
        launch.textContent = label
        if (!launch.isConnected || !launch.getClientRects().length || launch.closest('dialog:not([open]), details:not([open]), [inert]')) return false
        launch.focus({ preventScroll: true })
        return true
      }
      if (id === 'nfts') {
        const { openNftMarketplacePractice } = await import('./nftMarketplaceEntry.ts')
        if (!ready()) return
        openNftMarketplacePractice(() => { if (launch.isConnected) launch.focus({preventScroll:true}) }, 'create', technical())
      } else if (people) {
        const { openPeoplePractice } = await import('./peoplePractice.ts')
        if (!ready()) return
        openPeoplePractice(id)
      } else {
        const { openAiWorkshop } = await import('./aiWorkshop.ts')
        if (!ready()) return
        openAiWorkshop(technical())
      }
    } catch {
      launch.textContent = 'Retry · ' + label
    } finally {
      launch.removeAttribute('aria-busy')
    }
  }
  if (!(people && HIDE_HUMAN_INTERACTIONS)) parent.append(launch)
  if (id === 'people' && parent.classList.contains('gd-lab-head')) {
    const wallet = document.createElement('button')
    wallet.type='button'; wallet.textContent='Wallets'; wallet.className='gd-wallet-launch'
    wallet.setAttribute('aria-haspopup','dialog')
    wallet.onclick=async()=>{
      wallet.disabled=true
      try{
        const { openWalletTraining }=await import('./walletTrainingEntry.ts')
        if(wallet.isConnected){pause();openWalletTraining('hot',()=>wallet.focus({preventScroll:true}))}
      }catch{wallet.textContent='Retry Wallets'}finally{wallet.disabled=false}
    }
    parent.append(wallet)
    const nft = document.createElement('button')
    nft.type='button'; nft.textContent='NFT Marketplace'; nft.className='gd-wallet-launch gd-nft-market-launch'
    nft.setAttribute('aria-haspopup','dialog')
    nft.onclick=async()=>{
      nft.disabled=true
      try{
        const { openNftMarketplacePractice }=await import('./nftMarketplaceEntry.ts')
        if(nft.isConnected){pause();openNftMarketplacePractice(()=>nft.focus({preventScroll:true}))}
      }catch{nft.textContent='Retry NFT Marketplace'}finally{nft.disabled=false}
    }
    parent.append(nft)
  }
}
