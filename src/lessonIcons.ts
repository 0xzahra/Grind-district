const paths = {
  moon: 'M20.9 13.35A9 9 0 1 1 10.65 3.1 7 7 0 0 0 20.9 13.35Z',
  sun: 'M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  close: 'M6 6l12 12M18 6 6 18',
  sound: 'M11 5 6 9H3v6h3l5 4V5ZM15 9a4 4 0 0 1 0 6m2.8-8.8a8 8 0 0 1 0 11.6',
  mute: 'M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6',
  captions: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm6 5a2 2 0 1 0 0 4m7-4a2 2 0 1 0 0 4',
  play: 'M8 5v14l12-7-12-7Z',
  pause: 'M9 5v14m6-14v14',
  previous: 'M18 6 9 12l9 6V6ZM5 6v12',
  next: 'M6 6l9 6-9 6V6Zm13 0v12',
  more: 'M5 12h.1m6.9 0h.1m6.9 0h.1',
  practice: 'M4 19h16M6 15l4-4 3 3 5-8',
  retry: 'M4 11a8 8 0 1 1 2 6m-2-6V5m0 6h6',
  fullscreen: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  forward: 'm4 6 7 6-7 6V6Zm8 0 7 6-7 6V6Z',
  share: 'M12 15V3m-4 4 4-4 4 4M5 10H4v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V10h-1',
  download: 'M12 3v12m-4-4 4 4 4-4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3',
}

export function lessonIcon(kind: keyof typeof paths) {
  const ns = 'http://www.w3.org/2000/svg'
  const art = document.createElementNS(ns, 'svg')
  art.setAttribute('viewBox', '0 0 24 24')
  art.setAttribute('aria-hidden', 'true')
  art.setAttribute('focusable', 'false')
  art.classList.add('st-glyph', 'st-glyph-' + kind)
  const line = document.createElementNS(ns, 'path')
  line.setAttribute('d', paths[kind])
  line.setAttribute('fill', 'none')
  line.setAttribute('stroke', 'currentColor')
  line.setAttribute('stroke-width', '1.75')
  line.setAttribute('stroke-linecap', 'round')
  line.setAttribute('stroke-linejoin', 'round')
  art.append(line)
  return art
}
