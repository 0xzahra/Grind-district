// Small chain marks for the certificate mint dialog: drawn here as simple inline SVG (no network, no image files),
// in each chain's brand colour. Client only.
const svg = (body: string) => `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">${body}</svg>`

export const CHAIN_LOGOS: Record<string, string> = {
  base: svg('<rect x="2" y="2" width="28" height="28" rx="8" fill="#0052ff"/><rect x="9" y="9" width="14" height="14" rx="2.5" fill="#fff"/>'),
  near: svg('<rect x="2" y="2" width="28" height="28" rx="8" fill="#0b0d0e"/><path d="M10 23V9h1.6l8.4 10.6V9H22v14h-1.6L12 12.4V23z" fill="#fff"/>'),
}
