import assert from 'node:assert/strict'
import { discoverLessonSource } from '../src/discoverLessonSource.ts'
for (const label of ['discover', 'discover-youtube', 'discover-kano']) {
  assert.equal(discoverLessonSource('?lesson=internet&src='+label), label)
}
for (const label of ['', 'starter', 'discover-https://x', 'discover-a@b', 'discover-'+ 'x'.repeat(16), 'DISCOVER']) {
  assert.equal(discoverLessonSource('?src='+encodeURIComponent(label)), null)
}
assert.equal(discoverLessonSource('?lesson=internet'), null)
console.log('Discover starter source checks passed')
