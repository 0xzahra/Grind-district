// The operator handles registration, not the language model. No identity, claim
// code or credential is ever stored by this page or put into a URL.
(() => {
  const $ = id => document.getElementById(id)
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); return true } catch { return false }
  }
  const status = text => { $('status').textContent = text }
  $('copy').onclick = async () => {
    const el = $('endpoint')
    const copied = await copy(el.textContent)
    if (!copied) {
      const r = document.createRange()
      r.selectNodeContents(el)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(r)
    }
    $('copy').textContent = copied ? 'Address copied' : 'Select the address to copy'
    window.setTimeout(() => { $('copy').textContent = 'Copy server address' }, 2400)
  }
  if (!$('setup')) return
  if (location.hash === '#setup') $('setup').open = true
  const presets = {
    email: ['Agent email', 'Use your robot’s email, not a player’s address.', 'email', 120],
    erc8004_id: ['ERC-8004 ID', 'Format: eip155:chainId:registryAddress:agentId. Read-only registry lookup, not proof of ownership.', 'text', 160],
    binance_agent_id: ['Binance Agent ID', 'Use a name.ai identifier. This only looks up the name, without signing.', 'text', 40]
  }
  $('kind').onchange = () => {
    const [label, hint, type, length] = presets[$('kind').value]
    $('identity-label').textContent = label
    $('hint').textContent = hint
    $('value').value = ''
    $('value').type = type
    $('value').maxLength = length
    status('')
  }
  $('register').onclick = async () => {
    if (!$('value').reportValidity()) return
    const value = $('value').value.trim()
    const claim = $('claim')?.value.trim() || ''
    if (!value || (claim && !/^gdc_[\w-]{8,36}$/.test(claim))) return status('Check the identity and optional link code.')
    const button = $('register')
    button.disabled = true
    status('Registering your robot…')
    try {
      const response = await fetch('/api/agent-register', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ [$('kind').value]: value, ...(claim ? { claim } : {}) }),
        cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer'
      })
      if (!response.ok) {
        status(({ 400: 'Check the identity and any link code. Codes expire after 30 minutes.', 409: 'This identity already has a robot. Use its existing credential.', 429: 'Too many registrations from this network. Try again in an hour.' })[response.status] || 'Registration is unavailable. Public tools still work without it.')
        return
      }
      const data = await response.json()
      if (typeof data?.token !== 'string' || !/^gda_[\w-]{32}$/.test(data.token)) throw new Error()
      $('identity').hidden = true
      $('value').value = ''
      if ($('claim')) $('claim').value = ''
      $('credential').hidden = false
      $('key').value = data.token
      status(data.linked === false ? 'Robot registered, but its optional profile link was not saved.' : 'Robot registered. Store the credential before leaving this page.')
      $('copy-key').focus()
    } catch { status('Could not confirm registration. Check before retrying.') }
    finally { button.disabled = false }
  }
  $('copy-key').onclick = async () => {
    if (!$('key').value) return
    if (await copy($('key').value)) status('Copied. Save it securely, then clear it from this page and your clipboard.')
    else {
      $('key').type = 'text'
      $('key').focus()
      $('key').select()
      status('Copy the selected credential in private, then clear it.')
    }
  }
  const clear = () => {
    $('value').value = $('key').value = ''
    if ($('claim')) $('claim').value = ''
    $('key').type = 'password'
    if (!$('credential').hidden) {
      $('credential').hidden = true
      status('Credential cleared from this page.')
    }
  }
  $('clear').onclick = clear
  window.addEventListener('pagehide', clear)
})()
