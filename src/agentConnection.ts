// The Agents panel has a public connection and an optional private profile link.
// This component is mounted by the panel's existing lazy join-form hook and has
// no imports from the game, tutor, curriculum, authentication or wallet.
export function mountAgentConnection(panel: HTMLElement | null): void {
  const host = panel?.querySelector<HTMLElement>('.mcp-card')
  if (!host || host.dataset.mcpServer) return

  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
  const endpoint = new URL('/mcp', location.protocol === 'https:' || local
    ? location.origin : 'https://www.grinddistrict.app')
  const link = (url: URL) => {
    const a = document.createElement('a')
    a.href = url.href
    a.rel = 'noopener noreferrer'
    a.target = '_blank'
    return a
  }
  const caption = document.createElement('p')
  caption.dataset.noI18n = ''
  caption.className = 'mcp-kick'
  caption.textContent = 'Streamable HTTP'
  const title = document.createElement('h3')
  title.textContent = 'Connect your assistant'
  const intro = document.createElement('p')
  intro.textContent = 'Add this address in your assistant’s remote MCP settings. It finds the city tools automatically.'

  const controls = document.createElement('div')
  controls.className = 'mcp-row'
  const address = link(endpoint)
  address.dataset.noI18n = ''
  address.className = 'mcp-address'
  address.setAttribute('aria-label', 'Open the server address and tool directory in a new tab')
  const value = document.createElement('code')
  value.dir = 'ltr'
  value.textContent = endpoint.href
  address.append(value)
  const copy = document.createElement('button')
  copy.type = 'button'
  copy.className = 'mcp-copy'
  copy.setAttribute('aria-live', 'polite')
  const label = 'Copy server address'
  copy.textContent = label
  let reset: number | undefined
  copy.addEventListener('click', async () => {
    window.clearTimeout(reset)
    try {
      await navigator.clipboard.writeText(endpoint.href)
      copy.textContent = 'Address copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(value)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      copy.textContent = 'Hold the address to copy'
    }
    reset = window.setTimeout(() => { copy.textContent = label }, 2400)
  })
  controls.append(address, copy)
  const note = document.createElement('p')
  note.textContent = 'Explore without signing in. Only registered robots can join or move.'
  host.replaceChildren(caption, title, intro, controls, note)
  host.dataset.mcpServer = 'ready'

  const summary = panel?.querySelector('.mcp-more-box summary')
  if (summary) {
    summary.textContent = 'Bring a robot into the city'
    const register = link(new URL('#setup', endpoint))
    register.className = 'mcp-register'
    register.textContent = 'Register a robot ↗'
    summary.nextElementSibling?.after(register)
  }
}
