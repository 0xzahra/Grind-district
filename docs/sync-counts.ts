// Run from the repo root after editing the curriculum or language picker:
// node --experimental-strip-types --import ./scripts/ts-hooks.mjs docs/sync-counts.ts [--check]
import { readFileSync, writeFileSync } from 'node:fs'
import { COURSES } from '../src/courses.ts'
import { PATH_LESSONS, WORLDS } from '../src/worlds.ts'
import { LANGS } from '../src/i18n.ts'

const lessons = COURSES.filter(c => PATH_LESSONS.includes(c.id)).length
if (lessons !== PATH_LESSONS.length) throw Error('Campus path and course data disagree')
const languages = new Set(LANGS.filter(lang => !lang.partial).map(lang => lang.id.split('-')[0])).size
const worlds = WORLDS.length
const line = `${lessons} lessons · ${worlds} worlds · ${languages} languages`
for (const file of ['index.html', 'src/entry.ts', 'README.md', 'public/how-it-works.html',
  'public/certificates.html', 'public/llms.txt', 'docs/GDD.md', 'src/campusDeck.ts']) {
  const text = readFileSync(file, 'utf8')
  const copy = text.replace(/\b\d+ lessons · \d+ worlds · \d+ languages\b/g, line)
    .replace(/\b\d+(?= (?:short lessons in|lessons on Campus|courses on the Campus path|courses ·))/g, String(lessons))
    .replace(/\b\d+(?= languages\b)/g, String(languages))
    .replace(/\b\d+(?= worlds\b| topics · \d+ courses)/g, String(worlds))
  if (copy === text) continue
  if (process.argv.includes('--check')) throw Error(`Outdated counts in ${file}`)
  writeFileSync(file, copy)
}
console.log(line)
