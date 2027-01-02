// The MCP server (api/_mcp.ts): speaks JSON-RPC over HTTP the way MCP clients expect, lists its tools, teaches the
// lessons without their answers, keeps the lesson digest in step with the lessons, and routes agent tools through
// the agent operations with the caller's own token.
import { mcpHandler, TOOLS } from '../api/_mcp.ts'
import { MCP_LESSONS } from '../api/_mcpLessons.ts'
import { mcpLessons } from '../scripts/gen-mcp-lessons.ts'
import agentHandler from '../api/agent.ts'
import { readFileSync } from 'node:fs'

let pass = 0, failed = 0
const ok = (c: unknown, msg: string) => { if (c) { pass++; console.log(`  ok ${msg}`) } else { failed++; console.error(`  FAIL ${msg}`) } }

type Out = { status: number; body: unknown; headers: Record<string, string> }
const calls: Array<{ op: string; body?: Record<string, unknown>; token?: string }> = []
const agent = async (op: string, o: { method: 'GET' | 'POST'; body?: Record<string, unknown>; token?: string }) => {
  calls.push({ op, body: o.body, token: o.token })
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
ok(MCP_LESSONS.length === 58 && MCP_LESSONS.every((l) => l.paragraphs.length >= 4 && l.checks.length >= 3), '58 lessons on the path (the Solana token-check lesson is hidden), each with text and checks')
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
ok(tools.length === TOOLS.filter((t) => !t.name.startsWith('solana_')).length && tools.length >= 14 && tools.every((t) => t.inputSchema?.type === 'object'), `tools/list gives ${tools.length} tools, each with an object input schema`)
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
const docs = String(page.body)
const publicDocs = docs.split('<ul id="public-tools">')[1]?.split('</ul>')[0] ?? ''
const robotDocs = docs.split('<ul id="robot-tools">')[1]?.split('</ul>')[0] ?? ''
const tags = (html: string) => Array.from(html.matchAll(/<code>([a-z_]+)<\/code>/g), match => match[1])
ok(JSON.stringify(tags(publicDocs)) === JSON.stringify(TOOLS.filter((t) => t.annotations.readOnlyHint && !t.name.startsWith('solana_')).map((t) => t.name)), 'browser docs list the current public tools from the protocol catalog (Solana tools hidden)')
ok(JSON.stringify(tags(robotDocs)) === JSON.stringify(TOOLS.filter((t) => !t.annotations.readOnlyHint).map((t) => t.name)) && tags(robotDocs).length === 6, 'browser docs keep registration and the five robot action tools separate')
ok(TOOLS.every(t => !/(wallet|payment|topup|top_up|mint|sign|transfer|withdraw|export)/i.test(t.name)), 'no MCP tool can expose or spend a real wallet')
ok(docs.includes('no wallet export, transaction-signing, payment or token-minting tool'), 'connection guide clearly states wallet trust boundary')
ok(TOOLS.length === 20 && calls.length === 0 && !/<(?:form|input|script)\b/i.test(docs), 'showing connection help invokes no tool and collects no credentials')
ok(page.headers['content-type'] === 'text/html; charset=utf-8' && (await hit('GET', undefined, { accept: 'application/json' })).status === 405, 'HTML documentation does not change legacy JSON GET behavior')
ok((await hit('OPTIONS')).status === 204 && init.headers['access-control-allow-origin'] === '*', 'CORS preflight works')

// Public catalog: through the production API function, without reading caller headers or dispatching a tool.
async function catalog(method: string | undefined): Promise<Out> {
  const out: Out = { status: 0, body: undefined, headers: {} }
  await agentHandler({
    method, query: { op: 'mcp-catalog', unrelated: 'unused-fixture-value' },
    get headers(): never { throw new Error('A caller credential or other header was read') },
    get body(): never { throw new Error('A caller body was read') },
  }, {
    setHeader: (k, v) => { out.headers[k.toLowerCase()] = v },
    status: (n) => { out.status = n; return { json: (b) => { out.body = b }, end: () => undefined } },
  })
  return out
}
const rewrites = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).rewrites as Array<{ source: string; destination: string }>
ok(rewrites.filter(r => r.source.includes('mcp')).map(r => [r.source, r.destination].join(':')).join('|') === '/mcp/catalog:/api/agent?op=mcp-catalog|/mcp:/api/agent?op=mcp|/api/mcp:/api/agent?op=mcp', 'only the explicit JSON catalog route is added; legacy route targets stay unchanged')
const json = await catalog('GET')
const metadata = json.body as { tools: unknown[]; endpoint: string; supportedVersions: string[]; serverInfo: { name: string }; catalogVersion: number; transport: string }
ok(json.status === 200 && json.headers['content-type'] === 'application/json; charset=utf-8' && json.headers['x-content-type-options'] === 'nosniff', 'explicit catalog GET returns JSON')
ok(metadata.catalogVersion === 1 && metadata.transport === 'streamable-http' && metadata.serverInfo.name === 'grind-district' && metadata.endpoint.endsWith('/mcp'), 'catalog identifies the existing MCP connection without inventing a new transport')
ok(metadata.tools.length === 18 && JSON.stringify(metadata.tools) === JSON.stringify(tools), 'catalog lists the exact 20 production tools and input schemas reported by JSON-RPC')
ok(metadata.supportedVersions.join(',') === '2025-11-25,2025-06-18,2025-03-26,2024-11-05', 'catalog only advertises actual supported legacy protocol versions')
ok(Object.keys(metadata).sort().join(',') === 'catalogVersion,endpoint,serverInfo,supportedVersions,tools,transport' && !JSON.stringify(metadata).includes('unused-fixture-value') && calls.length === 0, 'catalog returns no caller data, credentials, stored records or tool results')
const head = await catalog('HEAD')
ok(head.status === 200 && head.body === undefined && head.headers['content-type'] === json.headers['content-type'], 'HEAD returns equivalent metadata headers without a body')
const preflight = await catalog('OPTIONS')
ok(preflight.status === 204 && preflight.body === undefined && preflight.headers['access-control-allow-methods'] === 'GET, HEAD, OPTIONS' && preflight.headers['access-control-allow-credentials'] === undefined, 'catalog preflight is public without credentials')
for (const method of ['POST', 'PATCH', 'DELETE', undefined]) {
  const bad = await catalog(method)
  ok(bad.status === 405 && bad.headers.allow === 'GET, HEAD, OPTIONS', `catalog rejects ${method ?? 'a missing method'} before any dispatch`)
}
ok((await hit('GET', undefined, { accept: 'application/json' })).status === 405 && ((await hit('POST', rpc(21, 'server/discover'))).body as { error?: { code?: number } }).error?.code === -32601, 'bare legacy MCP GET and unsupported discovery stay unchanged')
ok(docs.includes('href="/mcp/catalog"'), 'the HTML connection guide links the explicit catalog')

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

// The Solana long-tail tools are listed with their inputs (they read live data, so only their shape is checked here).
const names = tools.map((t) => t.name)
ok(!names.includes('solana_long_tail') && !names.includes('solana_token_check'), 'the Solana long-tail tools are hidden (Base only)')
ok(names.includes('base_stocks') && names.includes('base_long_tail') && names.includes('base_token_check'), 'the Base stock and long-tail tools are listed')
ok(isErr(await hit('POST', rpc(20, 'tools/call', { name: 'base_token_check', arguments: { address: 'nope' } }))), 'a bad Base address is a tool error')
ok(Boolean((await hit('POST', rpc(19, 'tools/call', { name: 'solana_token_check', arguments: { mint: 'not-a-mint' } })) as { body?: { error?: unknown } }).body?.error), 'a hidden Solana tool call is refused, not a crash')

console.log(`mcp: ${pass} passed, ${failed} failed`)
if (failed) (globalThis as unknown as { process: { exit(n: number): void } }).process.exit(1)
