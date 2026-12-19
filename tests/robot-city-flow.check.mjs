// Endpoint-level isolated test using the real agent handler and Supabase JS client.
// All fetches are intercepted in this process; no network or real service keys.
import assert from 'node:assert/strict'
process.env.VERCEL_ENV='preview'
process.env.SUPABASE_URL='https://production.invalid'
process.env.SUPABASE_SERVICE_ROLE_KEY='synthetic-production-not-usable'
process.env.GD_TEST_AGENTS_ISOLATED='1'
process.env.VERCEL_GIT_COMMIT_REF='lesson-art'
process.env.GD_TEST_AGENTS_PROJECT_REF='fake-isolated'
process.env.GD_TEST_AGENTS_PRIVY_APP_ID=process.env.VITE_PRIVY_APP_ID='fixture-app'
process.env.GD_TEST_AGENTS_PRIVY_SECRET='synthetic-only'
process.env.GD_TEST_AGENTS_URL='https://fake-isolated.supabase.co'
process.env.GD_TEST_AGENTS_SERVICE_ROLE_KEY='synthetic-fixture-only'
const tables={agents:[],agent_identities:[],agent_attendance:[]}
let failSave=false, dropSave=false, denyNearby=false, failAttend=false, dropAttend=false, writes=0
const json=(v,c=200,headers={})=>new Response(v===null?null:JSON.stringify(v),{status:c,headers:{'content-type':'application/json',...headers}})
globalThis.fetch=async(input,init={})=>{
  const u=new URL(input), table=u.pathname.split('/').pop(), rows=tables[table], method=init.method||'GET', q=u.searchParams
  assert.equal(u.origin,process.env.GD_TEST_AGENTS_URL)
  assert.ok(rows,'unexpected table '+table)
  const body=init.body?JSON.parse(init.body):null
  const filter=(row)=>[...q].every(([k,v])=>{
    if(['select','order','limit','on_conflict'].includes(k))return true
    const i=v.indexOf('.'),op=v.slice(0,i), val=v.slice(i+1)
    if(op==='eq')return String(row[k])===val
    if(op==='neq')return String(row[k])!==val
    if(op==='gte')return row[k]>=val
    if(op==='lte')return row[k]<=val
    throw new Error('unknown filter: '+k)
  })
  let matches=rows.filter(filter)
  if (method==='POST'||method==='PATCH') writes++
  if (table==='agent_attendance' && failAttend) return json({message:'simulated save failure'},503)
  if (table==='agent_attendance' && dropAttend) return json(null)
  if(method==='HEAD')return json(null,200,{'content-range':'0-0/'+matches.length})
  if(method==='POST'){
    if(table==='agents'&&rows.some(r=>r.ident===body.ident))return json({code:'23505',message:'duplicate'},409)
    const now=new Date().toISOString()
    const row=table==='agents'?{id:'robot-'+(rows.length+1),is_agent:true,x:0,z:0,balance:0,last_seen:now,window_start:now,window_count:0,last_earn_at:null,earned_today:0,earned_day:now.slice(0,10),created_at:now,...body}:body
    rows.push(row);matches=[row]
  }else if(method==='PATCH'){
    if(failSave)return json({message:'fixture unavailable'},500)
    if(dropSave){matches=[];dropSave=false}
    for(const row of matches)Object.assign(row,body)
  }else if(denyNearby&&q.has('x'))return json({message:'fixture unavailable'},500)
  const sel=q.get('select')||'*', mapped=matches.slice(0,Number(q.get('limit'))||999).map(row=>sel==='*'?row:Object.fromEntries(sel.split(',').map(k=>[k,row[k]])))
  const single=new Headers(init.headers).get('accept')?.includes('vnd.pgrst.object')
  return json(single?mapped[0]||null:mapped)
}
const {makeAgentHandler}=await import('../api/agent.ts')
const {robotOwnerKey}=await import('../api/_previewRobotIdentity.ts')
// Substitute the boundary that normally calls the Privy SDK, not the database or MCP handler.
const handler=makeAgentHandler(async proof=>['operator-a','operator-b'].includes(proof)?robotOwnerKey('fixture-app','did:privy:'+proof):null)
async function rpc(name,args={},bearer=''){
  let code,body;const res={setHeader(){},status(c){code=c;return{json(b){body=b}}}}
  if(name==='register_agent'){
    await handler({method:'POST',query:{op:'register'},headers:bearer?{authorization:'Bearer '+bearer}:{},body:args},res)
    return body
  }
  await handler({method:'POST',query:{op:'mcp'},headers:bearer?{authorization:'Bearer '+bearer}:{},body:{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}}},res)
  assert.equal(code,200)
  return body.result.isError?{error:body.result.content[0].text}:JSON.parse(body.result.content[0].text)
}
assert.match((await rpc('register_agent',{email:'ignore@example.test'})).error,/signed-in/)
assert.match((await rpc('register_agent',{},'unverified-session')).error,/verified/)
assert.equal(writes,0)
const a=await rpc('register_agent',{},'operator-a');assert.ok(a.token);assert.match(a.label,/^Robot-[a-f0-9]{12}$/)
assert.equal(tables.agent_identities.length,0)
assert.ok(!JSON.stringify(tables).includes('operator-a'))
const t=a.token
assert.match((await rpc('register_agent',{},'operator-a')).error,/already/)
assert.match((await rpc('agent_progress')).error,/credential/)
assert.match((await rpc('agent_progress',{token:t})).error,/Unsupported/)
assert.equal((await rpc('agent_status',{},t)).in_city,false)
assert.match((await rpc('move_agent',{place:'McGrind'},t)).error,/join_city/)
assert.equal((await rpc('join_city',{},t)).in_city,true)
assert.match((await rpc('earn',{},t)).error,/McGrind/)
assert.equal((await rpc('move_agent',{place:'McGrind'},t)).place,'McGrind')
const first=await rpc('earn',{},t);assert.equal(first.earned,5);assert.equal(first.balance,5)
assert.match((await rpc('earn',{},t)).error,/limit/)
const me=tables.agents[0];me.last_earn_at=null;me.earned_today=100
assert.match((await rpc('earn',{},t)).error,/limit/)
const before=structuredClone(tables), beforeWrites=writes; const progress=await rpc('agent_progress',{},t)
assert.equal(progress.place,'McGrind');assert.equal(progress.balance,5)
assert.equal(progress.learning_status,'not_tracked_for_robots');assert.equal(progress.lessons_completed,null);assert.equal(progress.certificates,null)
assert.equal((await rpc('nearby_agents',{},t)).nearby.length,0)
await rpc('agent_status',{},t)
assert.deepEqual(tables,before);assert.equal(writes,beforeWrites)
const b=await rpc('register_agent',{},'operator-b');await rpc('join_city',{},b.token)
await rpc('move_agent',{place:'McGrind'},b.token)
tables.agents.push({...tables.agents[1],id:'old',name:'Old robot',last_seen:new Date(0).toISOString()})
tables.agents.push({...tables.agents[1],id:'far',name:'Far robot',x:88,z:80})
const near=(await rpc('nearby_agents',{},t)).nearby
assert.equal(near.length,1);assert.equal(near[0].label,b.label)
assert.deepEqual(Object.keys(near[0]).sort(),['distance','is_agent','label'])
const receipt=await rpc('attend_event',{event_id:'campus-101'},t);assert.equal(receipt.attending,'campus-101')
failAttend=true;assert.match((await rpc('attend_event',{event_id:'gn-plaza'},t)).error,/could not complete/);failAttend=false
dropAttend=true;assert.match((await rpc('attend_event',{event_id:'gn-plaza'},t)).error,/could not complete/);dropAttend=false
assert.equal(tables.agent_attendance.some(r=>r.event_id==='gn-plaza'),false)
failSave=true;assert.match((await rpc('move_agent',{place:'Campus'},t)).error,/could not complete/);failSave=false
assert.equal((await rpc('agent_status',{},t)).place,'McGrind')
dropSave=true;assert.match((await rpc('move_agent',{place:'Campus'},t)).error,/could not complete/)
denyNearby=true;assert.match((await rpc('nearby_agents',{},t)).error,/could not complete/)
console.log('PASS: signed-in owner binding stub, neutral labels, explicit absence of row writes on reads, attendance receipt confirmed per row; endpoint register-once → status → join → named arrival → nearby → location-checked shift → own progress. Cooldown, cap, no save acknowledgement on error, no player reads, no network.')
