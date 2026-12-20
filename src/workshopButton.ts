// Optional practice. Only load a workshop when the learner opens it. Pass
// mode only: workshop decisions cannot grant course credit or update a save.
export function addWorkshop(
  parent: HTMLElement, id: string, pause: () => void, technical = () => false,
  options: { label: string; aiActivity: 'review' | 'workflow' } | null = null,
) {
  const people = id === 'people' || id === 'listening' || id === 'conversation' || id === 'speaking'
  if (!people && id !== 'nfts' && id !== 'agents') return
  const launch = document.createElement('button')
  launch.type = 'button'
  launch.className = id === 'people' ? 'gd-people-link' : 'gd-workshop-open'
  launch.setAttribute('aria-haspopup', 'dialog')
  launch.lang = 'en'
  const label = options?.label ?? (people ? 'Human interactions' : id === 'nfts' ? 'NFT creator workshop' : 'AI studio · Review & build')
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
        openAiWorkshop(technical(), options?.aiActivity)
      }
    } catch {
      launch.textContent = 'Retry · ' + label
    } finally {
      launch.removeAttribute('aria-busy')
    }
  }
  parent.append(launch)
}
