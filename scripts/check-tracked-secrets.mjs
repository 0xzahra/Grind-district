// Defensive high-signal check for the checked-out Git tree. Never print credential values.
// This is a preventative gate, not a full-history or comprehensive secret audit.
import { execFileSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { basename } from 'node:path'
import assert from 'node:assert/strict'
const rules = [
  ['private-key header', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/],
  ['GitHub credential format', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ['AWS access-key format', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['credential-like long environment literal', /(?:^|\n)\s*(?:SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY|PRIVY_APP_SECRET|CRON_SECRET|OPENAI_API_KEY|STATS_KEY)\s*=\s*['"]?[A-Za-z0-9_+/=-]{40,}['"]?\s*(?:\n|$)/],
]
const prohibitedName = path => {
  const name=basename(path)
  if(/^\.env(?:\..*)?$/i.test(name)&&!/^\.env\.(?:example|sample|template)$/i.test(name))return true
  return /\.(?:pem|key|p12|pfx)$/i.test(name)
}
function findings(source) {return rules.filter(([,rule])=>rule.test(source)).map(([name])=>name)}
if(process.argv.includes('--self-test')){
  assert.equal(prohibitedName('api/.env.local'), true)
  assert.equal(prohibitedName('.env.example'), false)
  assert.deepEqual(findings('SUPABASE_SERVICE_ROLE_KEY=replace_me'),[])
  assert.deepEqual(findings('gh'+'p_'+'Z'.repeat(36)),['GitHub credential format'])
  assert.deepEqual(findings('-----BEGIN '+'PRIVATE KEY-----'),['private-key header'])
  console.log('secret gate self-test passed (synthetic values only)');process.exit(0)
}
const allowSparse=process.argv.includes('--allow-sparse')
const paths=execFileSync('git',['ls-files','-z'],{encoding:'utf8',maxBuffer:16*1024*1024}).split('\0').filter(Boolean)
const textual=/\.(?:ts|tsx|js|jsx|mjs|cjs|mts|cts|json|jsonc|ya?ml|toml|sql|md|txt|html|css|scss|sh|py|xml|svg|ini|conf|properties|lock)$/i
let checked=0, missing=0, skipped=0, count=0
for(const path of paths){
  if(prohibitedName(path)){console.error('Blocked credential-related tracked filename:',path);count++;continue}
  if(!textual.test(path)&&!/^\.env\.(?:example|sample|template)$/i.test(basename(path)))continue
  let st;try{st=statSync(path)}catch{missing++;continue}
  if(!st.isFile()||st.size>5*1024*1024){skipped++;continue}
  const bytes=readFileSync(path);if(bytes.includes(0)){skipped++;continue}checked++
  for(const name of findings(bytes.toString('utf8'))){console.error('Credential-format candidate:',path,'·',name);count++}
}
console.log(`High-signal tracked-text gate: ${checked} files checked; ${missing} unavailable, ${skipped} oversize/binary text paths; ${count} candidates. Values redacted. No Git-history scan.`)
if(missing&&!allowSparse){console.error('Tracked text paths missing; use a full checkout.');process.exitCode=1}
if(count)process.exitCode=1
