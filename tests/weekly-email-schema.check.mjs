// Execute the actual migration in an independent, in-memory PostgreSQL fixture.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const moduleId = process.env.PGLITE_MODULE || '@electric-sql/pglite'
const { PGlite } = await import(moduleId)
const db = new PGlite()
const sql = name => readFile(new URL('../supabase/migrations/' + name, import.meta.url), 'utf8')
try {
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;')
  await db.exec(await sql('20261031_players.sql'))
  await db.exec("insert into public.players (privy_user_id, username) values ('did:privy:fixture', 'fixture')")
  await db.exec(await sql('20261220050400_weekly_email_consent.sql'))
  assert.equal((await db.query('select count(*)::int as n from public.weekly_email_preferences')).rows[0].n, 0, 'migration never subscribes existing players')
  for (const role of ['anon', 'authenticated']) {
    await db.exec('set role ' + role)
    await assert.rejects(db.query('select * from public.weekly_email_preferences'), /permission denied/)
    await assert.rejects(db.exec("update public.weekly_email_preferences set revoked_at=now()"), /permission denied/)
    await db.exec('reset role')
  }
  const columns = (await db.query("select column_name from information_schema.columns where table_schema='public' and table_name='weekly_email_preferences' order by ordinal_position")).rows.map(r => r.column_name)
  assert.deepEqual(columns, ['privy_user_id','contact_binding','unsubscribe_id','consent_version','consented_at','revoked_at'])
  assert.equal((await db.query("select relrowsecurity from pg_class where oid='public.weekly_email_preferences'::regclass")).rows[0].relrowsecurity, true)
  await db.exec('set role service_role')
  await db.exec("insert into public.weekly_email_preferences values ('did:privy:fixture', repeat('a',64), '1da12670-ce44-472c-84f3-aabd5049cf30', 'city-weekly-v1', now(), null)")
  await db.exec("update public.weekly_email_preferences set revoked_at=now() where privy_user_id='did:privy:fixture'")
  await assert.rejects(db.exec('delete from public.weekly_email_preferences'), /permission denied/)
  assert.equal((await db.query("select count(*)::int as n from public.weekly_email_preferences where revoked_at is not null")).rows[0].n, 1)
  await db.exec('reset role')
  await db.exec("delete from public.players where privy_user_id='did:privy:fixture'")
  assert.equal((await db.query('select count(*)::int as n from public.weekly_email_preferences')).rows[0].n, 0, 'account deletion cascades to preferences')
} finally { await db.close() }
console.log('PASS: actual local migration, zero backfill, restricted schema, service-only consent and deletion cascade')
