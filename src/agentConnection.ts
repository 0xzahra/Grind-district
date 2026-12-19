// The Agents panel has a public connection and an optional private profile link.
// This component is mounted by the panel's existing lazy join-form hook and has
// no automatic sign-in. Load the test account session only at explicit registration.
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
  note.textContent = 'Explore public city tools without signing in.'
  host.replaceChildren(caption, title, intro, controls, note)
  host.dataset.mcpServer = 'ready'

  const box = panel?.querySelector<HTMLElement>('.mcp-more-box')
  if (!box) return
  box.style.setProperty('display', 'none', 'important')
  // Fail closed until this server confirms the availability of robot actions.
  void fetch(endpoint, { method: 'HEAD', redirect: 'error', credentials: 'omit', cache: 'no-store',
    referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000) }).then(response => {
    if (!host.isConnected || !response.ok) return
    const access = response.headers.get('x-grind-robots')
    host.dataset.robotAccess = access ?? 'unknown'
    if (access === 'read-only') {
      note.textContent = 'Read-only access. You can explore without signing in, but robots can’t join this server.'
      return
    }
    if (access !== 'registered' && access !== 'isolated') return
    const register = link(new URL('#setup', endpoint))
    register.className = 'mcp-register'
    register.textContent = access === 'isolated' ? 'Register a test robot ↗' : 'Register a robot ↗'
    note.textContent = 'Explore without signing in. Only registered robots can join or move.'
    if (access === 'isolated') {
      const issue = document.createElement('button')
      issue.type = 'button'; issue.className = 'mcp-register'; issue.textContent = 'Create my test robot'
      note.textContent = 'One robot per signed-in test account. Keep its one-time credential in your secure MCP client settings, never in chat.'
      note.setAttribute('role','status'); note.after(issue)
      issue.onclick = async () => {
        issue.disabled = true
        try {
          const { accessToken } = await import('./login.ts')
          const session = await accessToken()
          if (!session) { note.textContent = 'Sign in to a test account first, then reopen Agents.'; issue.disabled = false; return }
          if (!issue.isConnected || document.hidden) { issue.disabled = false; return }
          const response = await fetch('/api/agent-register', { method:'POST', credentials:'omit', redirect:'error', cache:'no-store', referrerPolicy:'no-referrer',
            headers: { authorization: 'Bearer ' + session, 'content-type':'application/json' }, body:'{}' })
          const result = response.ok ? await response.json() : null
          if (!result || typeof result.token !== 'string' || !/^gda_[A-Za-z0-9_-]{32}$/.test(result.token)) {
            note.textContent = response.status === 409 ? 'This account already has a test robot. Use its saved credential.' : 'Registration was not confirmed. Check your test sign-in before retrying.'
            issue.disabled = false; return
          }
          if (!issue.isConnected || document.hidden) return
          const row = document.createElement('div'); row.className = 'mcp-row'
          const key = document.createElement('input'); key.type='password'; key.readOnly=true; key.autocomplete='off'
          key.setAttribute('aria-label','One-time private robot credential'); key.value=result.token
          const copyKey = document.createElement('button'); copyKey.type='button'; copyKey.textContent='Copy credential'
          const clearKey = document.createElement('button'); clearKey.type='button'; clearKey.textContent='Clear'
          row.append(key,copyKey,clearKey); issue.replaceWith(row)
          note.textContent = 'Test robot created. Copy this once into your secure client, then clear it. This page does not save the credential.'
          const clear = () => { key.value=''; row.remove(); note.textContent='Credential cleared from this panel.'
            window.removeEventListener('pagehide', clear); window.removeEventListener('gd-auth-changed', clear); clearTimeout(timer) }
          const timer = window.setTimeout(clear,120000)
          window.addEventListener('pagehide',clear,{once:true}); window.addEventListener('gd-auth-changed',clear,{once:true}); clearKey.onclick=clear
          copyKey.onclick = async () => { try { await navigator.clipboard.writeText(key.value); note.textContent='Copied. Save it securely, then clear the panel and clipboard.' }
            catch { key.type='text'; key.focus(); key.select(); note.textContent='Copy the selected credential in private, then clear it.' } }
          copyKey.focus()
        } catch { note.textContent='Registration was not confirmed. Check before retrying.'; issue.disabled=false }
      }
      return
    }
    const summary = box.querySelector('summary')
    if (summary) {
      summary.textContent = 'Bring a robot into the city'
      summary.nextElementSibling?.after(register)
      box.style.removeProperty('display')
    }
  }).catch(() => { note.textContent = 'Open the server address to check which tools are available.' })
}
