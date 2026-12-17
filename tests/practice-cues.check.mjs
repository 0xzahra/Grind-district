import assert from 'node:assert/strict'
import { practicalCourses } from '../api/_practice.ts'
import { practiceCue } from '../src/practiceCues.ts'

const phases = ['intro', 'plain', 'technical', 'adjust', 'ready', 'safety', 'compare', 'retry', 'done', 'passed', 'invalid']
const anchors = {
  risk: ['exit', 'fill', 'budget', 'downside'],
  nfts: ['exhibition', 'licence', 'edition', 'permission'],
  daos: ['vote', 'turnout', 'voting share', 'abstention'],
  agents: ['booking', 'review', 'approval', 'draft'],
  airdrops: ['grant', 'allocation', 'operators', 'appeal'],
  p2pSharks: ['quote', 'settlement', 'lot limit', 'held-payment'],
  community: ['sponsor', 'campaign', 'disclosure', 'fact-check'],
  scams: ['report', 'private channel', 'private lines', 'evidence'],
  builderPaths: ['review', 'schedule', 'peer review', 'sample'],
}
const checkPhases = ['intro', 'ready', 'retry', 'done']
for (const id of practicalCourses) {
  for (const phase of phases) {
    const line = practiceCue(id, phase)
    assert.equal(typeof line, 'string')
    assert(line.trim().split(/\s+/).length <= 22, id + ' ' + phase + ' should fit a short caption')
    // The selector has no player data to reflect.
    assert.equal(practiceCue(id, phase, 'DO NOT REFLECT'), line)
  }
  assert.equal(new Set(phases.map(phase => practiceCue(id, phase))).size, phases.length)
  for (const [i, phase] of checkPhases.entries()) {
    assert(practiceCue(id, phase).toLowerCase().includes(anchors[id][i]), id + ' ' + phase + ' should name its job')
  }
  assert.notEqual(practiceCue(id, 'technical'), practiceCue(id, 'plain'))
  assert.match(practiceCue(id, 'passed'), /certificate/)
}
for (const phase of phases.filter(phase => phase !== 'invalid')) {
  assert.equal(new Set(practicalCourses.map(id => practiceCue(id, phase))).size, practicalCourses.length)
}
assert.equal(practiceCue('risk', 'invalid'), 'Enter a whole number from one to ten.')
console.log('Practice mentor: distinct state and mode cues across all nine labs; authored captions only.')
