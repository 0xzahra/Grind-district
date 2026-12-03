// Builds the OpenGame export: the game as static files in opengame-export/, index.html at the top, every path
// relative, opengame.json beside index.html, then zips the folder's contents to opengame-export.zip.
// It deploys nothing. Run: npm run export:opengame
//
// Paths: the browser resolves a path in code (fetch, images, sounds) against index.html, and a path in a
// stylesheet against the stylesheet, so each kind of file gets the right relative form. The server's routes
// (api/…) become relative too: OpenGame hosts static files only, so the game runs without them, as it does
// offline. Public pages that live on the website (a CV, a certificate, the MCP address) link to the website.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync, existsSync } from 'node:fs'
import { join, relative, dirname, posix, sep } from 'node:path'

const OUT = 'opengame-export'
const ZIP = 'opengame-export.zip'
const SITE = 'https://www.grinddistrict.app'

rmSync(OUT, { recursive: true, force: true })
rmSync(ZIP, { force: true })
// Analytics stay off in the export (OpenGame games carry no tracking of their own).
execFileSync('npx', ['vite', 'build', '--config', 'vite.opengame.config.ts'], { stdio: 'inherit', env: { ...process.env, VITE_TRACKING: '0' } })

const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p] })
// Names served at the site root: everything in public/, the built assets, and the server's routes.
const ROOT_NAMES = [...new Set([...readdirSync('public'), ...readdirSync(OUT), 'api'])].filter((n) => n !== 'index.html')
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const NAMES = ROOT_NAMES.map(esc).join('|')
const ON_SITE = /^(cv|cert|mcp|s)(\/|$|\?)/ // pages served by the website, not files
const PAGES = { '': 'index.html', 'how-it-works': 'how-it-works.html', guide: 'how-it-works.html', start: 'how-it-works.html', certificates: 'certificates.html', 'vs-courses': 'vs-courses.html', compare: 'vs-courses.html', demo: 'demo.html' }

/** A root path ("/brand/x.png?v=2", "/how-it-works", "/") as seen from a file in `dir` (relative to OUT). */
function rel(path, dir) {
  const m = /^([^?#]*)(.*)$/.exec(path)
  const p = m[1], tail = m[2]
  if (ON_SITE.test(p)) return `${SITE}/${path}`
  const file = PAGES[p] ?? p
  const up = posix.relative(dir.split(sep).join('/') || '.', '.')
  return (up ? `${up}/` : './') + file + tail
}

const counts = {}
const note = (k) => { counts[k] = (counts[k] ?? 0) + 1 }
const TEXT = /\.(html|js|mjs|css|json|webmanifest|svg|txt|xml)$/
for (const f of walk(OUT)) {
  if (!TEXT.test(f)) continue
  const fileDir = relative(OUT, dirname(f))
  // Code runs against index.html; stylesheets, pages and the manifest against their own folder.
  const base = /\.m?js$/.test(f) ? '' : fileDir
  const before = readFileSync(f, 'utf8')
  let s = before
  if (/\.html$/.test(f)) {
    s = s.replace(/(\s(?:href|src|action|poster)=")\/(?!\/)([^"]*)"/g, (_, a, p) => { note(`attr ${p.split(/[/?#]/)[0] || '/'}`); return `${a}${rel(p, fileDir)}"` })
  }
  if (/\.webmanifest$/.test(f)) s = s.replace(/"(start_url|scope)":\s*"\/"/g, (_, k) => { note('manifest /'); return `"${k}": "./"` })
  if (/sw\.js$/.test(f)) s = s.replace(/(['"`])\/\1/g, (_, q) => { note('sw /'); return `${q}./${q}` })
  // Quoted, back-ticked or url(…) paths that start at a root name: "/brand/…", `/assets/voice/…`, url(/notify/…)
  // In code a "(" can open a regular expression, so url(…) is only read in stylesheets.
  const open = /\.css$/.test(f) ? `['"\`(]` : `['"\`]`
  s = s.replace(new RegExp(`(${open})\\/(${NAMES})(?=[/'"\`?#)\\s]|$)([^'"\`)\\s]*)`, 'g'), (_, q, name, more) => { note(name); return q + rel(name + more, base) })
  s = s.replace(new RegExp(`(${open})\\/((?:cv|cert|mcp|s)(?:[/?][^'"\`)\\s]*)?)(?=['"\`)\\s])`, 'g'), (_, q, p) => { note(`site ${p.split(/[/?]/)[0]}`); return q + rel(p, base) })
  if (s !== before) writeFileSync(f, s)
}

// opengame.json beside index.html: the title, and Auto for everything not decided yet. No build section.
writeFileSync(join(OUT, 'opengame.json'), JSON.stringify({
  $schema: 'https://opengame.io/schema/opengame.json',
  title: 'Grind District',
  description: 'auto',
  tagline: 'auto',
  genre: 'auto',
  controls: 'auto',
  players: 'auto',
}, null, 2) + '\n')

// What is left that still starts at the root, for a person to look at.
const left = []
for (const f of walk(OUT)) {
  if (!TEXT.test(f) || /\.(txt|xml)$/.test(f)) continue
  const s = readFileSync(f, 'utf8')
  for (const m of s.matchAll(new RegExp(`(?:(?:href|src)="|url\\(|['"\`])\\/(${NAMES})(?=[/'"\`?#)])`, 'g'))) left.push(`${relative(OUT, f)}: ${m[0]}`)
}

// Limits: 4 GB zipped, 5 GB unpacked, 25,000 files, no file over 1 GB, index.html at the top.
const files = walk(OUT)
const sizes = files.map((f) => statSync(f).size)
const total = sizes.reduce((a, b) => a + b, 0)
const biggest = Math.max(...sizes)
execFileSync('zip', ['-q', '-r', '-X', join('..', ZIP), '.'], { cwd: OUT })
const zipped = statSync(ZIP).size
const mb = (n) => `${(n / 1048576).toFixed(1)} MB`
console.log(JSON.stringify({
  folder: OUT, zip: ZIP, indexAtTop: existsSync(join(OUT, 'index.html')), files: files.length, unpacked: mb(total), zipped: mb(zipped),
  biggestFile: `${relative(OUT, files[sizes.indexOf(biggest)])} (${mb(biggest)})`,
  withinLimits: files.length <= 25000 && total <= 5 * 1024 ** 3 && zipped <= 4 * 1024 ** 3 && biggest <= 1024 ** 3,
  madeRelative: counts, stillAbsolute: left.slice(0, 40),
}, null, 2))
