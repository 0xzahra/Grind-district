import './tradingTheme.css'

export type TradingTheme = 'light' | 'dark'

const STORAGE_KEY = 'gd-trading-theme'
const EVENT_NAME = 'gd:trading-theme'

export function getTradingTheme(): TradingTheme {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch { /* ignore storage restrictions */ }
  return 'light'
}

export function setTradingTheme(theme: TradingTheme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch { /* ignore storage restrictions */ }
  window.dispatchEvent(new CustomEvent<TradingTheme>(EVENT_NAME, { detail: theme }))
}

export function bindTradingTheme(
  host: HTMLElement,
  onChange?: (theme: TradingTheme) => void,
): { toggle: HTMLElement; dispose: () => void } {
  const wrap = document.createElement('div')
  wrap.className = 'gd-theme-switch'
  wrap.setAttribute('role', 'group')
  wrap.setAttribute('aria-label', 'Trading theme')

  const makeBtn = (mode: TradingTheme, label: string) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'gd-theme-btn'
    b.dataset.mode = mode
    b.textContent = label
    b.onclick = () => {
      if (getTradingTheme() !== mode) setTradingTheme(mode)
      else apply(mode)
    }
    return b
  }

  const lightBtn = makeBtn('light', 'Light')
  const darkBtn = makeBtn('dark', 'Dark')
  wrap.append(lightBtn, darkBtn)

  const apply = (theme: TradingTheme) => {
    host.dataset.tradingTheme = theme
    lightBtn.setAttribute('aria-pressed', String(theme === 'light'))
    darkBtn.setAttribute('aria-pressed', String(theme === 'dark'))
    onChange?.(theme)
  }

  const onEvent = (e: Event) => {
    const next = (e as CustomEvent<TradingTheme>).detail
    if (next === 'light' || next === 'dark') apply(next)
  }

  window.addEventListener(EVENT_NAME, onEvent)
  apply(getTradingTheme())

  return {
    toggle: wrap,
    dispose: () => window.removeEventListener(EVENT_NAME, onEvent),
  }
}
