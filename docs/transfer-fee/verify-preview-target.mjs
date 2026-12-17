// Offline consistency check only. Supply public refs and deployment metadata,
// never secrets, environment dumps, connection strings or project keys.
import assert from 'node:assert/strict'

function verify(args) {
  const [target, gitRef, project, expectedSha, deployedSha, productionRef, previewRef, api, client, databaseHost] = args
  assert.equal(args.length, 10, 'Supply 10 non-secret arguments per preview-preflight.md')
  assert.equal(target === 'preview' && gitRef === 'lesson-art' && project === 'zahra-projects/grind-district',
    true, 'Target must be the Grind District Vercel Preview on lesson-art')
  assert.equal(/^[0-9a-f]{40}$/.test(expectedSha) && expectedSha !== '0'.repeat(40) && deployedSha === expectedSha,
    true, 'Git and deployed candidate SHA must match in full')
  const ref = /^[a-z0-9]{20}$/
  assert.equal(ref.test(productionRef) && ref.test(previewRef), true, 'Use canonical Supabase project refs from the dashboards')
  assert.equal(productionRef !== previewRef, true, 'Preview and Production refs must be different')
  const expected = 'https://' + previewRef + '.supabase.co'
  // Enforce canonical domains rather than comparing DNS names. Userinfo,
  // alternate ports, DSNs, paths, queries and fragments are not accepted.
  assert.equal(api === expected || api === expected + '/', true, 'Server SUPABASE_URL does not match the isolated preview project')
  assert.equal(client === 'disabled' || client === expected || client === expected + '/', true, 'Browser VITE_SUPABASE_URL does not match preview; use disabled only if browser Supabase is unset')
  assert.equal(databaseHost === 'db.' + previewRef + '.supabase.co', true, 'Use the direct database hostname from the verified preview dashboard, not a DSN or shared pooler')
  return expectedSha.slice(0, 12)
}

if (process.argv.length === 3 && process.argv[2] === '--self-test') {
  const production = 'a'.repeat(20), preview = 'b'.repeat(20), sha = 'af'.repeat(20)
  const server = 'https://' + preview + '.supabase.co', live = 'https://' + production + '.supabase.co'
  const db = 'db.' + preview + '.supabase.co'
  const sample = ['preview','lesson-art','zahra-projects/grind-district',sha,sha,production,preview,server,server,db]
  assert.equal(verify(sample),sha.slice(0,12))
  assert.equal(verify([...sample.slice(0,8),'disabled',db]),sha.slice(0,12))
  assert.equal(verify([...sample.slice(0,7),server+'/',server+'/',db]),sha.slice(0,12))
  const wrong = [
    [0,'production'],[1,'main'],[2,'zahra-projects/another-app'],[3,sha.slice(0,12)],[4,'dc'.repeat(20)],
    [5,preview],[6,'wrong'],[7,live],[7,server+'?project=other'],[7,server+':443'],[7,server+'.example.com'],
    [7,'http://'+preview+'.supabase.co'],[8,live],[8,''],[9,'db.'+production+'.supabase.co'],[9,'aws.pooler.supabase.com'],
    [9,'postgresql://user:placeholder@'+db+'/postgres'],
  ].map(([index, value]) => sample.with(index,value))
  wrong.push(sample.slice(0,-1),[...sample,'extra'],sample.with(3,'0'.repeat(40)).with(4,'0'.repeat(40)))
  for (const trial of wrong) assert.throws(() => verify(trial))
  console.log('PASS: three isolated configs accepted; ' + wrong.length + ' wrong-scope, stale, shared-target or malformed configs rejected')
} else {
  try {
    const commit = verify(process.argv.slice(2))
    console.log('PASS: candidate ' + commit + ' has consistent distinct project refs/hosts. This checks inputs only; finish provider and synthetic smoke checks.')
  } catch (error) {
    // Assertion messages are authored above. Never echo supplied operands.
    console.error('STOP: ' + (error instanceof assert.AssertionError ? error.message : 'Invalid metadata'))
    process.exitCode = 1
  }
}
