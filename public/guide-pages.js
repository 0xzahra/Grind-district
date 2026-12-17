// Compare and Updates use the same explicit choice as the game. Until a
// player picks one, follow their screen. Never send this preference anywhere.
(() => {
  const root = document.documentElement
  const scheme = window.matchMedia('(prefers-color-scheme: dark)')
  let choice = null
  const read = () => {
    try { choice = localStorage.getItem('gd.ui') } catch { /* private window: keep the in-page choice */ }
  }
  const apply = () => {
    const dark = choice === 'dark' || (choice !== 'light' && scheme.matches)
    root.dataset.ui = dark ? 'dark' : 'light'
    const toggle = document.getElementById('theme-toggle')
    if (!toggle) return
    toggle.hidden = false
    toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    toggle.setAttribute('aria-label', toggle.title)
  }
  read()
  apply()
  document.addEventListener('DOMContentLoaded', () => {
    apply()
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      choice = root.dataset.ui === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem('gd.ui', choice) } catch { /* switching still works */ }
      apply()
    })
  })
  window.addEventListener('storage', e => {
    if (e.key === 'gd.ui' || e.key === null) { read(); apply() }
  })
  window.addEventListener('pageshow', e => { if (e.persisted) { read(); apply() } })
  scheme.addEventListener?.('change', apply)
})()
