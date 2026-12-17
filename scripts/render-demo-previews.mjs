// Rebuild the demo's current source artwork without using stale UI captures.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { writeFile } from 'node:fs/promises'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { filmFor } from '../src/studio.ts'
import { illustrate } from '../src/studioCanvas.ts'
import { drawCertificate, CERT_W, CERT_H } from '../api/_certArt.ts'

const width = 540, height = 960, fps = 15
const scenes = [
  { id: 'internet', beat: 0, name: 'current-lesson', group: 'CAMPUS', reel: true },
  { id: 'internet', beat: 1, name: 'current-practice', group: 'CAMPUS', reel: true },
  { id: 'spot', beat: 0, name: 'current-market', group: 'MARKET LESSON' },
  { id: 'risk', beat: 0, name: 'current-play-money', group: 'RISK LESSON' },
  { id: 'consistency', beat: 0, name: 'current-progress', group: 'LIFE SKILLS' },
]

for (const { id, beat: index, name, group, reel } of scenes) {
  const beat = filmFor(id)?.beats[index]
  if (!beat) throw Error('Missing demo scene: ' + id)
  const canvas = createCanvas(width, height)
  const g = canvas.getContext('2d')
  const draw = (seconds) => {
    g.fillStyle = '#0b201b'; g.fillRect(0, 0, width, height)
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#87e1b1'
    g.font = 'bold 18px sans-serif'
    g.fillText('GRIND DISTRICT · ' + group, width / 2, 88)
    g.fillStyle = '#f9f5e9'; g.font = 'bold 36px sans-serif'
    g.fillText(beat.heading, width / 2, 144, width - 70)
    g.save(); g.translate(0, 201); g.scale(width / 720, width / 720)
    illustrate(g, beat, seconds, index)
    g.restore()
    g.textAlign = 'left'; g.font = '24px sans-serif'; g.fillStyle = '#f9f5e9'
    const rows = []
    for (const word of beat.text.split(' ')) {
      const last = rows.at(-1) ?? ''
      const candidate = last ? last + ' ' + word : word
      if (!rows.length || g.measureText(candidate).width > width - 76) rows.push(word)
      else rows[rows.length - 1] = candidate
    }
    rows.forEach((row, i) => g.fillText(row, 38, 682 + 33 * i))
    g.fillStyle = '#87e1b1'; g.font = 'bold 15px sans-serif'
    g.fillText('CURRENT LESSON ARTWORK', 38, 899)
  }
  draw(0.7)
  await writeFile(`public/demo/${name}.webp`, await canvas.encode('webp', 77))
  if (!reel) continue
  const ffmpeg = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pixel_format', 'rgba', '-video_size',
    `${width}x${height}`, '-r', String(fps), '-i', 'pipe:0', '-an', '-codec:v', 'libx264',
    '-pix_fmt', 'yuv420p', '-crf', '27', '-movflags', '+faststart', `public/demo/${name}.mp4`
  ], { stdio: ['pipe', 'inherit', 'inherit'] })
  const finished = once(ffmpeg, 'exit')
  for (let frame = 0; frame < 6 * fps; frame++) {
    draw(frame / fps)
    if (!ffmpeg.stdin.write(Buffer.from(g.getImageData(0, 0, width, height).data))) await once(ffmpeg.stdin, 'drain')
  }
  ffmpeg.stdin.end()
  const [code] = await finished
  if (code !== 0) throw Error(`Video export failed for ${name}: ${code}`)
}

const certificate = createCanvas(CERT_W, CERT_H)
const cg = certificate.getContext('2d')
const [lockup, shrimp] = await Promise.all(['lockup', 'shrimp'].map((name) => loadImage(`public/brand/${name}.png`)))
// Authentic renderer and design, explicitly an example; the id cannot resolve to an issued credential.
drawCertificate(cg, { v: 2, n: 'Sample Learner', u: 'sample', c: 'internet', t: 'What the internet is', d: '2026-12-16' }, 'demo-not-issued', { lockup, shrimp, makeCanvas: createCanvas })
cg.save()
cg.translate(CERT_W / 2, CERT_H / 2); cg.rotate(-0.23)
cg.fillStyle = '#0c291aD9'; cg.fillRect(-440, -48, 880, 96)
cg.fillStyle = '#fffbed'; cg.font = 'bold 48px sans-serif'; cg.textAlign = 'center'; cg.textBaseline = 'middle'
cg.fillText('SAMPLE · NOT ISSUED', 0, 0)
cg.restore()
const frame = createCanvas(width, height), g = frame.getContext('2d')
g.fillStyle = '#0b201b'; g.fillRect(0, 0, width, height)
g.textAlign = 'center'; g.fillStyle = '#87e1b1'; g.font = 'bold 18px sans-serif'
g.fillText('GRIND DISTRICT · CERTIFICATES', width / 2, 130)
g.fillStyle = '#fffbed'; g.font = 'bold 34px sans-serif'; g.fillText('A record of what you learned', width / 2, 198)
g.drawImage(certificate, 20, 277, 500, 500 * CERT_H / CERT_W)
g.fillStyle = '#87e1b1'; g.font = 'bold 15px sans-serif'; g.fillText('CURRENT CERTIFICATE DESIGN · EXAMPLE ONLY', width / 2, 808)
await writeFile('public/demo/current-certificate.webp', await frame.encode('webp', 80))
