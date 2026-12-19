// Optional practice. Only load a workshop when the learner opens it. Pass
// mode only: workshop decisions cannot grant course credit or update a save.
export function addWorkshop(parent: HTMLElement, id: string, pause: () => void, technical = () => false) {
  const people = id === 'people' || id === 'listening' || id === 'conversation' || id === 'speaking'
  if (!people && id !== 'nfts' && id !== 'agents') return
  const launch = document.createElement('button')
  launch.type = 'button'
  launch.className = id === 'people' ? 'gd-people-link' : 'gd-workshop-open'
  launch.setAttribute('aria-haspopup', 'dialog')
  launch.lang = 'en'
  const label = people ? 'Human interactions' : id === 'nfts' ? 'NFT creator workshop' : 'AI studio · Review & build'
  launch.textContent = label
  launch.onclick = async () => {
    if (launch.hasAttribute('aria-busy')) return
    pause()
    launch.setAttribute('aria-busy', 'true')
    launch.textContent = id === 'people' ? 'Opening…' : 'Opening workshop…'
    try {
      const open = people
        ? (await import('./peoplePractice.ts')).openPeoplePractice.bind(null, id)
        : id === 'nfts'
          ? (await import('./nftWorkshop.ts')).openNftWorkshop
          : (await import('./aiWorkshop.ts')).openAiWorkshop
      launch.textContent = label
      // The player may have moved on or closed the tools during a slow load.
      if (!launch.isConnected || !launch.getClientRects().length || launch.closest('dialog:not([open]), details:not([open]), [inert]')) return
      launch.focus({ preventScroll: true })
      open(technical())
    } catch {
      launch.textContent = 'Retry · ' + label
    } finally {
      launch.removeAttribute('aria-busy')
    }
  }
  parent.append(launch)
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
