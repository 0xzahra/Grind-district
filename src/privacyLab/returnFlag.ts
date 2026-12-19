// Privacy Lab "Back to City": if the visitor opened the lab from the Playground, ask the game to reopen the 3D city
// straight away (the game's existing gd.autoEnter path) instead of stopping on the welcome screen.
for (const id of ['back-city', 'back-city-bottom']) {
  document.getElementById(id)?.addEventListener('click', () => {
    try {
      if (sessionStorage.getItem('gd.privacyLabReturn') === '1') {
        sessionStorage.removeItem('gd.privacyLabReturn')
        sessionStorage.setItem('gd.autoEnter', '1')
      }
    } catch { /* private mode: the welcome screen's Enter the City still works */ }
  })
}
