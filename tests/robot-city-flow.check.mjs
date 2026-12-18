// Endpoint-level isolated test using the real agent handler and Supabase JS client.
// All fetches are intercepted in this process; no network or real service keys.
import assert from 'node:assert/strict'
process.env.VERCEL_ENV='preview'
process.env.SUPABASE_URL='https://production.invalid'
process.env.SUPABASE_SERVICE_ROLE_KEY='synthetic-production-not-usable'
process.env.GD_TEST_AGENTS_ISOLATED='1'
process.env.GD_TEST_AGENTS_URL='https://fake-isolated.supabase.co'
process.env.GD_TEST_AGENTS_SERVICE_ROLE_KEY='synthetic-fixture-only'
const tables={agents:[],agent_identities:[],agent_attendance:[]}
let failSave=false, dropSave=false, denyNearby=false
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
const {default:handler}=await import('../api/agent.ts')
async function rpc(name,args={},bearer=''){
  let code,body;const res={setHeader(){},status(c){code=c;return{json(b){body=b}}}}
  if(name==='register_agent'){
    await handler({method:'POST',query:{op:'register'},headers:{},body:args},res)
    return body
  }
  await handler({method:'POST',query:{op:'mcp'},headers:bearer?{authorization:'Bearer '+bearer}:{},body:{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}}},res)
  assert.equal(code,200)
  return body.result.isError?{error:body.result.content[0].text}:JSON.parse(body.result.content[0].text)
}
const a=await rpc('register_agent',{email:'navigator@example.test'});assert.ok(a.token)
const t=a.token
assert.match((await rpc('register_agent',{email:'navigator@example.test'})).error,/already/)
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
const progress=await rpc('agent_progress',{},t)
assert.equal(progress.place,'McGrind');assert.equal(progress.balance,5)
assert.equal(progress.learning_status,'not_tracked_for_robots');assert.equal(progress.lessons_completed,null);assert.equal(progress.certificates,null)
assert.equal((await rpc('nearby_agents',{},t)).nearby.length,0)
const b=await rpc('register_agent',{email:'visitor@example.test'});await rpc('join_city',{},b.token)
await rpc('move_agent',{place:'McGrind'},b.token)
tables.agents.push({...tables.agents[1],id:'old',name:'Old robot',last_seen:new Date(0).toISOString()})
tables.agents.push({...tables.agents[1],id:'far',name:'Far robot',x:88,z:80})
const near=(await rpc('nearby_agents',{},t)).nearby
assert.equal(near.length,1);assert.equal(near[0].label,b.label)
assert.deepEqual(Object.keys(near[0]).sort(),['distance','is_agent','label'])
failSave=true;assert.match((await rpc('move_agent',{place:'Campus'},t)).error,/could not complete/);failSave=false
assert.equal((await rpc('agent_status',{},t)).place,'McGrind')
dropSave=true;assert.match((await rpc('move_agent',{place:'Campus'},t)).error,/could not complete/)
denyNearby=true;assert.match((await rpc('nearby_agents',{},t)).error,/could not complete/)
console.log('PASS: endpoint register-once → status → join → named arrival → nearby → location-checked shift → own progress. Cooldown, cap, no save acknowledgement on error, no player reads, no network.')
