// Control coverage, not a claim of native-language or recorded voice QA.
import assert from 'node:assert/strict'
import { regional } from '../src/i18nRegional.ts'
import { projects } from '../src/labScenarios.ts'
import { replayActions } from '../src/labReplay.ts'
import './i18n-starter.check.mts'
const { tableFor, setLang, t } = await import('../src/i18n.ts')

const labels = new Set([
  ...Object.values(projects).flatMap(p => [p.title,p.action,...p.options]),
  ...Object.values(replayActions),
  'Quantum · What changed?', 'Local rules · Play money · No forecasts',
  'Optional exercise · Your plan stays unchanged','Restore first case','Safety check','Check the details',
])
assert.equal(new Set(regional.map(r=>r[0])).size,regional.length,'Duplicate English entry in regional controls')
for (const lang of ['ig','fuv','sw'] as const) {
  const pack = tableFor(lang)
  setLang(lang)
  for (const key of labels) {
    assert.ok(pack[key]?.trim(),lang + ': ' + key)
    assert.equal(t(key),pack[key])
  }
  for (const p of Object.values(projects)) {
    assert.equal(new Set(p.options.map(t)).size,p.options.length,'Ambiguous options: '+lang)
  }
  console.log('PASS',lang,labels.size,'unique optional exercise controls; scenario results and voice not covered.')
}
