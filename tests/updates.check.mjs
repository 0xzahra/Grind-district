import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const file = new URL('../public/updates.json', import.meta.url)
const { updates } = JSON.parse(readFileSync(file, 'utf8'))
assert(Array.isArray(updates) && updates.length, 'Release notes must contain a non-empty updates array')
const ids = new Set()
for (const entry of updates) {
  assert(typeof entry.id === 'string' && entry.id.trim(), 'An update has no ID')
  assert(!ids.has(entry.id), `Duplicate update ID: ${entry.id}`)
  assert(typeof entry.title === 'string' && entry.title.trim(), `Missing title for ${entry.id}`)
  ids.add(entry.id)
}
console.log(`Release notes: ${ids.size} valid entries`)
