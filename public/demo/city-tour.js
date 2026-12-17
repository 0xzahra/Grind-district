// Keep the game preference on this lightweight launcher. The actual guide lives
// inside main.ts and runs only after the WebGL renderer draws the first frame.
try {
  const preference = localStorage.getItem('gd.ui')
  if (preference === 'light' || (!preference && matchMedia('(prefers-color-scheme: light)').matches)) {
    document.documentElement.dataset.ui = 'light'
  }
} catch { /* storage is optional */ }
