import { privateRead } from '../api/_robotCity.ts'
// Offline contract checks for the public MCP surface. No account, credentials,
// course data, database, network requests or external runtime are required.
import { strict as assert } from 'node:assert'
import { mcpHandler, TOOLS } from '../api/_mcp.ts'

let passed = 0
function check(value: unknown, title: string) {
  assert.ok(value, title)
  passed++
}

type Reply = { status: number; data?: unknown; headers: Record<string, string> }
let dispatched = 0
async function request(method: string, message?: unknown, headers: Record<string,string> = {}) {
  const reply: Reply = { status: 0, headers: {} }
  await mcpHandler({ method, body: message, headers }, {
    setHeader(name, value) { reply.headers[name.toLowerCase()] = value },
    status(code) {
      reply.status = code
      const put = (body: unknown) => { reply.data = body }
      return { json: put, send: put, end: () => undefined }
    }
  }, async () => {
    dispatched++
    return { status: 503, body: {} }
  })
  return reply
}

const call = (method: string, params: Record<string, unknown> = {}) => ({ jsonrpc: '2.0', id: 1, method, params })
const result = (reply: Reply) => (reply.data as { result?: Record<string, unknown> }).result ?? {}
const post = (method: string, params: Record<string, unknown> = {}) => request('POST', call(method, params))
const init = result(await post('initialize', { protocolVersion: '2025-11-25', capabilities: {} }))
check(init.protocolVersion === '2025-11-25', 'legacy initialization')
check(!!init.capabilities, 'legacy capabilities')
check((await request('POST', { jsonrpc: '2.0', method: 'notifications/initialized' })).status === 202, 'notification accepted without content')
check((await post('ping')).status === 200, 'ping')

const version = '2026-07-28'
const meta = { 'io.modelcontextprotocol/protocolVersion': version, 'io.modelcontextprotocol/clientCapabilities': {} }
const modern = (method: string, name?: string) => request('POST', call(method, { _meta: meta, ...(name ? { name } : {}) }), {
  'mcp-protocol-version': version, 'mcp-method': method, ...(name ? { 'mcp-name': name } : {})
})
const server = result(await modern('server/discover'))
check((server.supportedVersions as string[]).includes(version), 'current version advertised')
check(server.resultType === 'complete', 'current result envelope')
const legacyTools = result(await post('tools/list')).tools
const modernTools = result(await modern('tools/list')).tools
check(JSON.stringify(legacyTools) === JSON.stringify(TOOLS), 'legacy tool directory')
check(JSON.stringify(modernTools) === JSON.stringify(TOOLS), 'modern tool directory')
const publicNames = TOOLS.filter(t => t.annotations.readOnlyHint && !privateRead(t.name)).map(t => t.name).sort()
const protectedNames = TOOLS.filter(t => !t.annotations.readOnlyHint || privateRead(t.name)).map(t => t.name).sort()
assert.deepEqual(publicNames, [
  'about_grind_district', 'agents_in_city', 'base_long_tail', 'base_stocks', 'base_token_check',
  'city_events', 'city_places', 'city_stats', 'crypto_prices', 'solana_long_tail', 'solana_token_check'
])
assert.deepEqual(protectedNames, ['agent_progress','agent_status','attend_event','earn','join_city','move_agent','nearby_agents','say'])
check(TOOLS.every(t => t.inputSchema.type === 'object' && !t.inputSchema.additionalProperties), 'closed input schemas')
check(TOOLS.every(t => !Object.hasOwn(t.inputSchema.properties, 'token')), 'no authentication inside tool schemas')
for (const method of ['resources/list','resources/templates/list','prompts/list']) {
  check(JSON.stringify(result(await post(method))).includes('[]'), method + ' is empty')
}
for (const name of protectedNames) {
  const res = result(await post('tools/call', { name }))
  check(res.isError && !dispatched, 'no implicit participation on ' + name)
}
const places = result(await modern('tools/call','city_places'))
check(places.resultType === 'complete' && !places.isError, 'map can be read')
check(JSON.stringify(places.content).includes('Chain Gallery'), 'current public landmarks')
check(dispatched === 0, 'no agent operations during discovery and public map tests')

const html = await request('GET', undefined, { accept: 'text/html' })
check(html.status === 200, 'browser directory')
for (const item of TOOLS) check(String(html.data).includes('<code>' + item.name + '</code>'), 'directory includes ' + item.name)
check((await request('HEAD')).status === 200, 'host connection probe')
check((await request('GET')).headers['content-type'] === 'application/json', 'machine directory')
check((await request('GET', undefined, { accept: 'text/event-stream' })).status === 405, 'no standalone stream')
const origin = new URL((init.serverInfo as {websiteUrl:string}).websiteUrl).origin
const preflight = await request('OPTIONS', undefined, { origin })
check(preflight.status === 204 && preflight.headers['access-control-allow-origin'] === origin, 'browser preflight')
check((await request('OPTIONS', undefined, { origin: 'null' })).status === 403, 'invalid origin refused')
if (html.headers['x-grind-robots'] === 'read-only') {
  check(!String(html.data).includes('id="setup"'), 'no registration on a read-only deployment')
  check(!String(html.data).includes('id="key"'), 'no private credential input')
  check(TOOLS.filter(t => !t.annotations.readOnlyHint || privateRead(t.name)).every(t => t.description.startsWith('Unavailable')), 'protected tools explicitly marked offline')
  const about = result(await post('tools/call', { name: 'about_grind_district' }))
  check(JSON.stringify(about).includes('read-only'), 'status reflected in public information')
}
console.log('mcp: ' + passed + ' passed, 0 failed')
