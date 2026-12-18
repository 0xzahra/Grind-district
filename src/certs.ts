import { SKILL_META, type SkillId } from './logic.ts'
import { isCoursePassLabel } from './courseTitleHistory.ts'
import { getSave, isAccountBound, slotKey } from './state.ts'
import { shareLink, shareOrCopy, profileLink, publishProfile } from './share.ts'
import { track } from './track.ts'
import { step as journeyStep } from './journey.ts'
import { stage as certStage3d, confetti as certConfetti } from './certStage.ts'
import { encodeCertId, decodeCertId, drawCertificate, certSerial, issuedWat, CERT_W, CERT_H, type CertData } from '../api/_certArt.ts'
import '@fontsource/outfit/latin-400.css'
import '@fontsource/outfit/latin-500.css'
import '@fontsource/outfit/latin-600.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import '@fontsource/archivo-black/index.css'

// Issue snapshot per course (time of first issue) so a certificate stays stable on this device.
// The real certificate is the server record (see serverCert); this only paints it before that answers.
// Device-local (localStorage), not part of the save. The pass time comes from the save's activity log when present.
const snapKey = () => slotKey() + '.certs.v2'
type Snap = { at: number }
const readSnaps = (): Record<string, Snap> => { try { return JSON.parse(localStorage.getItem(snapKey()) || '{}') as Record<string, Snap> } catch { return {} } }
const writeSnap = (course: string, s: Snap) => { try { localStorage.setItem(snapKey(), JSON.stringify({ ...readSnaps(), [course]: s })) } catch { /* private mode */ } }

/** The certificate's fields for a passed course (stable after first issue on this device). */
export function certData(course: SkillId): CertData {
  const s = getSave()
  const title = SKILL_META[course].title
  let snap = readSnaps()[course]
  if (!snap || !Number.isFinite(snap.at)) {
    const passed = s.activities.find((a) => isCoursePassLabel(course, title, a.label))
    snap = { at: passed?.at ?? Date.now() }
    writeSnap(course, snap)
  }
  return decodeCertId(encodeCertId({ n: s.name || s.username, u: s.username, c: course, t: title, at: snap.at }))!
}

/** Adopt the server's certificate fields (keeps the art identical to the server record and what was minted). */
export function adoptCertId(course: SkillId, id: string): void {
  const d = decodeCertId(id)
  if (d?.at && d.c === course) writeSnap(course, { at: d.at })
}

/** This device's certificate id (the public page only accepts the id the server issued). */
export function certId(course: SkillId): string {
  return encodeCertId(certData(course))
}

let assets: Promise<{ lockup: HTMLImageElement; shrimp: HTMLImageElement }> | null = null
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(src)); i.src = src })
export async function certAssets() {
  assets ??= Promise.all([loadImg('/brand/lockup.png'), loadImg('/brand/shrimp.png')]).then(([lockup, shrimp]) => ({ lockup, shrimp })).catch((e) => { assets = null; throw e })
  const fonts = ['400 20px Outfit', '500 20px Outfit', '600 20px Outfit', '400 20px "Archivo Black"', 'italic 400 20px "Cormorant Garamond"', '600 20px "Cormorant Garamond"', 'italic 600 20px "Cormorant Garamond"']
  const ready = Promise.race([Promise.all(fonts.map((f) => document.fonts?.load(f).catch(() => null))), new Promise((r) => setTimeout(r, 2500))])
  // Attach the image error handler immediately, even if fonts are still loading.
  const [art] = await Promise.all([assets, ready])
  return art
}

/** Paints the premium certificate (1600 x 1131) with the shared renderer the server also uses. */
export async function paintCertificate(course: SkillId, data = certData(course)): Promise<HTMLCanvasElement> {
  const c = document.createElement('canvas')
  c.width = CERT_W
  c.height = CERT_H
  const g = c.getContext('2d')!
  const a = await certAssets()
  drawCertificate(g, data, encodeCertId(data), { ...a, makeCanvas: (w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; return o } })
  return c
}

let latestOpen = 0
export async function openCertificate(course: SkillId, opts: { first?: boolean; verify?: Promise<boolean> } = {}): Promise<void> {
  const owner = getSave()
  if (!owner.skills[course]?.passed) return
  const request = ++latestOpen
  document.getElementById('cert-dlg')?.remove()
  const dlg = document.createElement('div')
  dlg.id = 'cert-dlg'
  dlg.className = 'wallet-dlg cert-dlg'
  dlg.setAttribute('role', 'dialog')
  dlg.setAttribute('aria-label', 'Certificate')
  const guest = !isAccountBound()
  const originalSlot = slotKey()
  // A first signup may migrate the guest save in-place. Object identity alone isn't sufficient.
  const current = () => getSave() === owner && slotKey() === originalSlot && !isAccountBound() === guest
  let data = certData(course)
  let id = encodeCertId(data)
  const canvas = await paintCertificate(course, data).catch(() => null)
  if (request !== latestOpen || !current()) return
  if (!canvas) {
    // A failed download of the artwork doesn't erase the pass or count as a certificate view.
    const msg = document.createElement('p')
    msg.textContent = 'Your pass is on your CV, but the certificate image didn’t load.'
    const retry = document.createElement('button')
    retry.className = 'primary'; retry.textContent = 'Reload certificate'
    retry.onclick = () => { dlg.remove(); if (current()) void openCertificate(course, opts) }
    const dismiss = document.createElement('button')
    dismiss.className = 'ghost'; dismiss.textContent = 'Close'; dismiss.onclick = () => dlg.remove()
    dlg.append(msg, retry, dismiss)
    document.body.append(dlg)
    retry.focus({ preventScroll: true })
    return
  }
  canvas.style.width = '100%'
  canvas.style.height = 'auto'
  canvas.style.borderRadius = '8px'
  canvas.setAttribute('role', 'img')
  const meta = document.createElement('p')
  meta.className = 'muted cert-meta'
  const share = document.createElement('button')
  share.className = 'primary'
  const save = document.createElement('a')
  save.className = 'cert-dl'
  save.textContent = 'Download PNG'
  save.download = `grind-district-${course}-certificate.png`
  const show = () => {
    canvas.setAttribute('aria-label', `${data.t} certificate for ${data.n}, issued ${issuedWat(data)}`)
    meta.textContent = `Nº ${certSerial(data)} · Issued ${issuedWat(data)}`
    save.href = canvas.toDataURL('image/png')
  }
  show()
  // The share link names the server's record of this certificate; it is fetched (issued on first ask) here.
  let link = ''
  const fetchServer = async () => {
    if (!current()) { dlg.remove(); return }
    share.disabled = true
    share.textContent = 'Preparing link…'
    if (opts.verify) {
      await opts.verify
      opts.verify = undefined
    } else {
      await import('./certMint.ts').then(m => m.pendingLesson(course)?.()).catch(() => false)
    }
    if (!dlg.isConnected || !current()) { dlg.remove(); return }
    const r = await import('./certMint.ts').then((m) => m.serverCert(course, id)).catch(() => ({ error: 'Could not reach Grind District' }))
    if (!dlg.isConnected || !current()) { dlg.remove(); return }
    share.disabled = false
    if ('certId' in r) {
      if (r.certId !== id) {
        adoptCertId(course, r.certId)
        const d = decodeCertId(r.certId)
        if (d) { data = d; id = r.certId; await paintCertificate(course, data).then((c) => canvas.getContext('2d')!.drawImage(c, 0, 0)).catch(() => null); show() }
      }
      if (!dlg.isConnected || !current()) { dlg.remove(); return }
      share.onclick = onShare
      share.title = ''
      link = shareLink(`/cert/${r.serial || id}`, 'cert', getSave().username)
      share.textContent = 'Share certificate'
      prepareImageShare()
    } else if ('exam' in r && r.exam) {
      // The share link needs a pass on the short exam graded on the server (taken once per course).
      link = ''
      const retry = (await import('./certMint.ts')).pendingLesson(course)
      share.textContent = retry ? 'Retry syncing decisions' : 'Confirm earlier lesson for a link'
      share.title = r.error
      share.onclick = async () => {
        if (retry) return void fetchServer()
        const passed = await import('./certMint.ts').then((m) => m.certExam(course)).catch(() => false)
        share.onclick = onShare
        if (passed) void fetchServer()
      }
    } else {
      link = ''
      share.textContent = 'Retry share link'
      share.title = r.error
    }
    void import('./certMint.ts').then((m) => m.renderMint(mint, course, id)).catch(() => { mint.textContent = '' })
  }
  const onShare = async () => {
    if (!current()) { dlg.remove(); return }
    if (!link) return void fetchServer()
    const r = await shareOrCopy(`${SKILL_META[course].title} certificate`, link, 'cert')
    if (r !== 'failed') track('cert_shared', { course })
    share.textContent = r === 'copied' ? 'Link copied' : r === 'shared' ? 'Shared' : 'Could not share'
  }
  share.onclick = onShare
  // One tap to the networks: the post carries the public certificate page, whose preview card is the certificate
  // image itself; each link is tagged with where it was posted, so the stats page can show which one brings players.
  const nets = document.createElement('div')
  nets.className = 'cert-nets'
  const tagged = (via: string) => { const u = new URL(link); u.searchParams.set('src', via); u.searchParams.delete('utm_source'); return u.toString() }
  const blurb = () => `Passed ${SKILL_META[course].title} in Grind District. Certificate's on my CV. Free 3D city, learn Web3 in a minute:`
  const net = (label: string, via: string, open: () => string | null) => {
    const b = document.createElement('button')
    b.type = 'button'; b.className = `ghost cert-net cert-net-${via}`; b.textContent = label
    b.onclick = async () => {
      if (!current()) { dlg.remove(); return }
      if (!link) return void fetchServer()
      const url = open()
      if (url) window.open(url, '_blank', 'noopener')
      track('cert_shared', { course, via })
    }
    return b
  }
  nets.append(
    net('Post on X', 'x', () => `https://x.com/intent/post?text=${encodeURIComponent(blurb())}&url=${encodeURIComponent(tagged('x'))}`),
    net('Cast on Farcaster', 'farcaster', () => `https://warpcast.com/~/compose?text=${encodeURIComponent(blurb())}&embeds[]=${encodeURIComponent(tagged('farcaster'))}`),
  )
  const actions = document.createElement('div')
  actions.className = 'cert-actions'
  // Phones that can share files get the certificate picture itself attached, with the link.
  const prepareImageShare = () => canvas.toBlob((blob) => {
    if (!blob || !dlg.isConnected || !current()) return
    const file = new File([blob], `grind-district-${course}-certificate.png`, { type: 'image/png' })
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
    if (!nav.share || !nav.canShare?.({ files: [file] })) return
    const send = document.createElement('button')
    send.type = 'button'
    send.className = guest ? 'primary cert-net' : 'ghost cert-net'
    send.textContent = 'Share image'
    send.onclick = async () => {
      if (!current() || !dlg.isConnected) { dlg.remove(); return }
      // No public URL for a device-only pass. Signed-in file sharing uses the final certificate art.
      if (!guest && !link) return
      const text = guest ? 'I completed “' + SKILL_META[course].title + '” as a guest in Grind District.' : blurb() + ' ' + tagged('image')
      try {
        await nav.share({ files: [file], text })
        track('cert_shared', { course, via: 'image' })
      } catch { /* dismissal is not a share */ }
    }
    if (guest) actions.after(send)
    else nets.append(send)
  }, 'image/png')
  const mint = document.createElement('div')
  mint.className = 'cert-mint'
  const close = document.createElement('button')
  close.className = 'ghost'
  const cv = opts.first ? document.querySelector<HTMLElement>('.cv-wrap') : null
  close.textContent = cv ? 'View my CV' : 'Close'
  close.onclick = () => {
    dlg.remove()
    if (!cv?.isConnected || !current()) return
    const fold = cv.closest('details')
    if (fold) fold.open = true
    cv.tabIndex = -1
    cv.focus({ preventScroll: true })
    cv.scrollIntoView({ block: 'center' })
    try { localStorage.setItem(slotKey() + '.cvSeen', '1') } catch { /* private mode */ }
    journeyStep('cv_seen', { via: 'certificate' })
  }
  // Right after a first pass: say plainly what just happened (the CV underneath already lists the course).
  const lead = document.createElement('div')
  lead.className = 'cert-lead'
  if (opts.first) {
    const h = document.createElement('strong'); h.textContent = 'Certificate earned'
    const p = document.createElement('p'); p.textContent = guest ? `Your CV on this device now includes “${SKILL_META[course].title}”. No wallet needed.` : `Your CV now includes “${SKILL_META[course].title}”.`
    lead.append(h, p)
  }
  // A guest's first certificate: offer a free account (email or passkey) so it stays with them. Optional, one tap to skip.
  const keep = document.createElement('div')
  keep.className = 'cert-keep'
  if (guest) {
    const t = document.createElement('strong'); t.textContent = 'Make this permanent'
    const d = document.createElement('p'); d.textContent = 'Create a free account to save your guest CV. An existing account opens its own progress.'
    const row = document.createElement('div'); row.className = 'cert-keep-row'
    const go = document.createElement('button'); go.type = 'button'; go.className = 'primary'; go.textContent = 'Create free account'
    go.onclick = () => {
      dlg.remove()
      void import('./login.ts').then((m) => {
        if (current() && !isAccountBound()) m.openLogin('Create an account to keep your certificate.', 'signup')
      })
    }
    const no = document.createElement('button'); no.type = 'button'; no.className = 'ghost'; no.textContent = 'Not now'
    no.onclick = () => keep.remove()
    row.append(go, no)
    keep.append(t, d, row)
  }
  const wrap = document.createElement('div'); wrap.className = 'cs-in-dlg'
  const flat = document.createElement('div'); flat.className = 'cs-canvas-wrap'; flat.append(canvas)
  wrap.append(certStage3d(flat))
  actions.append(save, close)
  // The CV and file belong to the learner, even without an account. Keep both above the guest prompt.
  dlg.append(...(opts.first ? [lead] : []), wrap, meta, ...(guest ? [actions, keep] : [mint, share, nets, actions]))
  document.body.append(dlg)
  try { localStorage.setItem(slotKey() + '.certSeen', '1') } catch { /* private mode */ }
  // Rendering the certificate does not mean the learner opened their CV.
  dlg.tabIndex = -1
  dlg.focus({ preventScroll: true })
  if (opts.first) certConfetti(wrap)
  if (guest) prepareImageShare()
  else void fetchServer()
}

export function passedCount(): number {
  return Object.values(getSave().skills).filter((v) => v?.passed).length
}

export async function shareCv(): Promise<string> {
  const s = getSave()
  if (!isAccountBound() || !s.username) return 'failed'
  const link = profileLink(s.username)
  void publishProfile()
  const r = await shareOrCopy(`${s.name}'s Grind District CV`, link, 'cv')
  if (r !== 'failed') track('cv_shared', { courses: passedCount() })
  return r
}
