// The MCP server (api/_mcp.ts): speaks JSON-RPC over HTTP the way MCP clients expect, lists its tools, teaches the
// lessons without their answers, keeps the lesson digest in step with the lessons, and routes agent tools through
// the agent operations with the caller's own token.
import { mcpHandler, TOOLS } from '../api/_mcp.ts'
import { MCP_LESSONS } from '../api/_mcpLessons.ts'
import { mcpLessons } from '../scripts/gen-mcp-lessons.ts'

let pass = 0, failed = 0
const ok = (c: unknown, msg: string) => { if (c) { pass++; console.log(`  ok ${msg}`) } else { failed++; console.error(`  FAIL ${msg}`) } }

type Out = { status: number; body: unknown; headers: Record<string, string> }
const calls: Array<{ op: string; method: string; body?: Record<string, unknown>; token?: string }> = []
const agent = async (op: string, o: { method: 'GET' | 'POST'; body?: Record<string, unknown>; token?: string }) => {
  calls.push({ op, method: o.method, body: o.body, token: o.token })
  if (op === 'join' && o.token === 'gda_test') return { status: 200, body: { agent_id: 7, name: 'robot-abc123', balance: 0, x: 0, z: 0, is_agent: true } }
  if (op === 'move' && o.token) return { status: 200, body: { x: o.body?.x, z: o.body?.z } }
  if (op === 'events') return { status: 200, body: { events: [{ id: 'gn-plaza' }] } }
  return { status: 401, body: { error: 'bad token' } }
}
async function hit(method: string, body?: unknown, headers: Record<string, string> = {}): Promise<Out> {
  const out: Out = { status: 0, body: undefined, headers: {} }
  await mcpHandler({ method, body, headers, query: { op: 'mcp' } }, {
    setHeader: (k, v) => { out.headers[k.toLowerCase()] = v },
    status: (n) => { out.status = n; return { json: (b) => { out.body = b }, end: () => undefined, send: (b) => { out.body = b } } },
  }, agent)
  return out
}
const rpc = (id: number, method: string, params?: unknown) => ({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) })
const text = (r: Out) => ((r.body as { result?: { content?: Array<{ text: string }> } }).result?.content?.[0]?.text ?? '')
const isErr = (r: Out) => (r.body as { result?: { isError?: boolean } }).result?.isError === true

// The lesson digest matches the lessons and carries no answers.
ok(JSON.stringify(MCP_LESSONS) === JSON.stringify(mcpLessons()), `api/_mcpLessons.ts matches the lessons (${MCP_LESSONS.length}); rerun scripts/gen-mcp-lessons.ts if not`)
ok(MCP_LESSONS.length === 49 && MCP_LESSONS.every((l) => l.paragraphs.length >= 4 && l.checks.length >= 3), '49 lessons on the path, each with text and checks')
ok(!/"answer"|"hint"/.test(JSON.stringify(MCP_LESSONS)), 'no answers or hints in what the server can send')

// Handshake and listing.
const init = await hit('POST', rpc(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } }))
const ir = (init.body as { result?: { protocolVersion?: string; capabilities?: { tools?: unknown }; serverInfo?: { name?: string } } }).result
ok(init.status === 200 && ir?.protocolVersion === '2025-06-18' && !!ir?.capabilities?.tools && ir?.serverInfo?.name === 'grind-district', 'initialize answers with the asked version, tools and server info')
const odd = await hit('POST', rpc(2, 'initialize', { protocolVersion: '1999-01-01' }))
ok((odd.body as { result?: { protocolVersion?: string } }).result?.protocolVersion === '2025-06-18', 'an unknown protocol version gets the server\'s own')
ok((await hit('POST', { jsonrpc: '2.0', method: 'notifications/initialized' })).status === 202, 'a notification gets 202 and no body')
const list = await hit('POST', rpc(3, 'tools/list'))
const tools = (list.body as { result?: { tools?: Array<{ name: string; inputSchema?: { type?: string } }> } }).result?.tools ?? []
ok(tools.length === TOOLS.length && tools.length >= 14 && tools.every((t) => t.inputSchema?.type === 'object'), `tools/list gives ${tools.length} tools, each with an object input schema`)
ok(((await hit('POST', rpc(4, 'nope/nothing'))).body as { error?: { code?: number } }).error?.code === -32601, 'an unknown method is -32601')
ok(((await hit('POST', rpc(5, 'tools/call', { name: 'rm_rf', arguments: {} }))).body as { error?: { code?: number } }).error?.code === -32602, 'an unknown tool is -32602')
ok((await hit('POST', 'not json')).status === 400, 'a body that is not JSON is a parse error')
const batch = await hit('POST', [rpc(6, 'ping'), { jsonrpc: '2.0', method: 'notifications/initialized' }, rpc(7, 'tools/list')])
ok(Array.isArray(batch.body) && (batch.body as unknown[]).length === 2, 'a batch answers each request and skips notifications')

// HTTP edges.
ok((await hit('GET', undefined, { accept: 'text/event-stream' })).status === 405, 'GET for an event stream is 405 (no stream offered)')
const page = await hit('GET', undefined, { accept: 'text/html' })
ok(String(page.body).includes('href="/?ai=1"') && String(page.body).includes('href="/"'), 'MCP back and play links preserve the deployment origin')
ok(page.status === 200 && String(page.body).includes('/mcp') && String(page.body).includes('claude mcp add'), 'a browser gets a page saying how to connect')
ok(String(page.body).includes('No account is needed to browse public lessons') && String(page.body).includes('<details>'), 'the connection page leads with public browsing and collapses the tool list')
ok(!TOOLS.some((tool) => /^(?:cert_?mint|withdraw|wallet|claim_reward)/.test(tool.name)), 'the tool list exposes no mint, wallet, cash-out, or privileged reward operation')
ok((await hit('OPTIONS')).status === 204 && init.headers['access-control-allow-origin'] === '*', 'CORS preflight works')

// Lessons through tools.
const ls = await hit('POST', rpc(8, 'tools/call', { name: 'list_lessons', arguments: { world: 4 } }))
ok(/swapFees/.test(text(ls)) && !/"world": 3/.test(text(ls)), 'list_lessons filters by world (World 4 has Hidden swap fees)')
const one = await hit('POST', rpc(9, 'tools/call', { name: 'get_lesson', arguments: { lesson_id: 'swapFees' } }))
ok(/hook/i.test(text(one)) && /choices/.test(text(one)) && !/"answer"/.test(text(one)) && !isErr(one), 'get_lesson returns the text and checks without answers')
ok(isErr(await hit('POST', rpc(10, 'tools/call', { name: 'get_lesson', arguments: { lesson_id: 'nope' } }))), 'an unknown lesson is a tool error, not a crash')
ok(/Grind District/.test(text(await hit('POST', rpc(11, 'tools/call', { name: 'about_grind_district', arguments: {} })))), 'about_grind_district answers')

// Agent tools go through the agent operations with the caller's token.
calls.length = 0
const noTok = await hit('POST', rpc(12, 'tools/call', { name: 'join_city', arguments: {} }))
ok(isErr(noTok) && calls.length === 0, 'join_city without a token says so and calls nothing')
const joined = await hit('POST', rpc(13, 'tools/call', { name: 'join_city', arguments: { token: 'gda_test' } }))
ok(!isErr(joined) && /robot-abc123/.test(text(joined)) && calls.at(-1)?.token === 'gda_test', 'join_city passes the token to the agent operation')
const viaHeader = await hit('POST', rpc(14, 'tools/call', { name: 'move_agent', arguments: { place: 'Campus' } }), { authorization: 'Bearer gda_head' })
ok(!isErr(viaHeader) && calls.at(-1)?.op === 'move' && calls.at(-1)?.token === 'gda_head' && calls.at(-1)?.body?.z === -40, 'a token on the connection works, and a place name becomes x, z')
ok(isErr(await hit('POST', rpc(15, 'tools/call', { name: 'move_agent', arguments: { place: 'Atlantis', token: 'x' } }))), 'an unknown place is a tool error')
ok(isErr(await hit('POST', rpc(16, 'tools/call', { name: 'register_agent', arguments: {} }))), 'register_agent needs an email or an ERC-8004 id')
const bad = await hit('POST', rpc(17, 'tools/call', { name: 'earn', arguments: { token: 'nope' } }))
ok(isErr(bad) && /bad token/.test(text(bad)), 'an error from the city comes back as a tool error')
ok(/gn-plaza/.test(text(await hit('POST', rpc(18, 'tools/call', { name: 'city_events', arguments: {} })))), 'city_events needs no token')

// Only synthetic identities and a local stub are used. Never register or earn against a real service.
const auth = { authorization: 'Bearer gda_test' }
const action = (name: string, args: Record<string, unknown> = {}) => rpc(21, 'tools/call', { name, arguments: args })
calls.length = 0
for (const name of ['earn', 'say', 'move_agent', 'attend_event']) {
  const out = await hit('POST', action(name, { text: 'test', event_id: 'mock', place: 'Campus' }))
  ok(isErr(out) && calls.length === 0, name + ' requires the agent’s own credential')
}
const mismatch = await hit('POST', action('join_city', { token: 'gda_other' }), auth)
ok(isErr(mismatch) && !/gda_/.test(text(mismatch)) && calls.length === 0, 'mixed account credentials fail without echo or dispatch')
ok(isErr(await hit('POST', action('join_city', { token: ['gda_other'] }), auth)) && calls.length === 0, 'a malformed identity cannot select the connected agent')
const note = await hit('POST', { jsonrpc: '2.0', method: 'tools/call', params: { name: 'earn' } }, auth)
ok(note.status === 202 && calls.length === 0, 'notifications never trigger agent actions')
await hit('POST', [action('city_events'), action('agents_in_city'), action('register_agent', { email: 'test@example.invalid' })], auth)
ok(calls.length === 3 && calls.every(c => !c.token), 'no credential forwarded for events, public lists or registration')
calls.length = 0
await hit('POST', action('earn', { agent_id: 999, reward: 999, balance: 999 }), auth)
const earnCall = calls.at(-1)
ok(earnCall?.op === 'earn' && earnCall.method === 'POST' && earnCall.token === 'gda_test' && !earnCall.body, 'only the city determines agent identity, balance and earnings')
calls.length = 0
await hit('POST', [action('join_city', { token: 'gda_test' }), action('earn')])
ok(calls.length === 1 && calls[0]?.op === 'join', 'a credential in one batch item never authorises a sibling')
ok(!isErr(await hit('POST', action('join_city', { token: 'gda_test' }), auth)), 'matching connection and tool credentials still work')

// The Solana long-tail tools are listed with their inputs (they read live data, so only their shape is checked here).
const names = tools.map((t) => t.name)
ok(names.includes('solana_long_tail') && names.includes('solana_token_check'), 'the Solana long-tail tools are listed')
ok(names.includes('base_stocks') && names.includes('base_long_tail') && names.includes('base_token_check'), 'the Base stock and long-tail tools are listed')
ok(isErr(await hit('POST', rpc(20, 'tools/call', { name: 'base_token_check', arguments: { address: 'nope' } }))), 'a bad Base address is a tool error')
ok(isErr(await hit('POST', rpc(19, 'tools/call', { name: 'solana_token_check', arguments: { mint: 'not-a-mint' } }))), 'a bad mint address is a tool error, not a crash')

console.log(`mcp: ${pass} passed, ${failed} failed`)
if (failed) (globalThis as unknown as { process: { exit(n: number): void } }).process.exit(1)
