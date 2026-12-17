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
      const open = people
        ? (await import('./peoplePractice.ts')).openPeoplePractice.bind(null, id)
        : id === 'nfts'
          ? (await import('./nftWorkshop.ts')).openNftWorkshop
          : (await import('./aiWorkshop.ts')).openAiWorkshop
      launch.textContent = label
      // The player may have moved on or closed the tools during a slow load.
      if (!launch.isConnected || !launch.getClientRects().length || launch.closest('dialog:not([open]), details:not([open]), [inert]')) return
      launch.focus({ preventScroll: true })
      open(technical(), options?.aiActivity)
    } catch {
      launch.textContent = 'Retry · ' + label
    } finally {
      launch.removeAttribute('aria-busy')
    }
  }
  parent.append(launch)
}
