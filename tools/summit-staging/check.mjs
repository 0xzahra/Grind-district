// Run with PGlite installed in an isolated temporary dependency folder.
// No network, production rows, credentials or real attendees.
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
await db.exec('create role anon; create role authenticated; create role service_role bypassrls; create table public.players(privy_user_id text primary key)')
await db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
await db.exec("insert into players select 'fixture-'||i from generate_series(0,1001) i; insert into summit_organizers values ('fixture-0','Fixture host'); insert into summit_events(id,host_id,title,agenda,starts_at,ends_at,capacity,published) values ('11111111-1111-4111-8111-111111111111','fixture-0','Test summit','Test agenda',now()+interval '1 day',now()+interval '2 days',1000,true)")
const id='11111111-1111-4111-8111-111111111111'
const rsvp=async(user,on=true)=>(await db.query('select summit_rsvp($1,$2,$3) as result',[id,user,on])).rows[0].result
await db.exec('set role service_role')
const a=await rsvp('fixture-1');assert.ok(a.ticket);assert.deepEqual(await rsvp('fixture-1'),a)
await db.query("select summit_rsvp($1,'fixture-'||i,true) from generate_series(2,1000) i",[id])
assert.equal((await rsvp('fixture-1001')).error,'All tickets reserved')
assert.equal((await rsvp('fixture-1',false)).cancelled,true);assert.ok((await rsvp('fixture-1001')).ticket)
assert.equal((await db.query('select count(*)::int as count from summit_tickets')).rows[0].count,1000)
assert.equal(Number((await db.query('select registered from summit_counts(array[$1::uuid])',[id])).rows[0].registered),1000)
await db.exec('reset role; set role anon')
await assert.rejects(db.query('select * from summit_tickets'),/permission denied/)
await assert.rejects(db.query("select summit_rsvp($1,'fixture-2',false)",[id]),/permission denied/)
await db.exec('reset role')
console.log('PASS: isolated 1000-ticket limit, duplicate retry, cancellation/reallocation and private role checks; no concurrency benchmark')
await db.close()
