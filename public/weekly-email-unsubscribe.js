(() => {
  const button = document.getElementById('unsubscribe')
  const status = document.getElementById('status')
  const token = location.hash.slice(1)
  if (!/^[a-f0-9-]{36}\.[a-zA-Z0-9_-]{43}$/.test(token)) {
    status.textContent = 'This link is incomplete. You can also unsubscribe in Settings → Notifications → Weekly email.'
    return
  }
  button.disabled = false
  button.addEventListener('click', async () => {
    button.disabled = true
    status.textContent = 'Unsubscribing…'
    try {
      const response = await fetch('/api/profile?op=weekly-email-off', {
        method: 'POST', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unsubscribe', token }),
      })
      if (response.status === 400) {
        status.textContent = 'This link is not valid. Unsubscribe in Settings → Notifications → Weekly email.'
        return
      }
      if (!response.ok) throw Error('Not confirmed')
      status.textContent = 'You’ve unsubscribed from weekly emails.'
      history.replaceState(null, '', location.pathname)
    } catch {
      status.textContent = 'The change could not be confirmed. Try again.'
      button.disabled = false
    }
  })
})()
