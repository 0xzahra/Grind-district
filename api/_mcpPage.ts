import { privateRead } from './_robotCity.js'
// Server-rendered, same URL as the protocol. No second catalogue or per-client
// shell recipes. Keep descriptions escaped, even if they come from our code.
type Entry = { name: string; title: string; description: string; annotations: { readOnlyHint: boolean } }
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const rows = (tools: readonly Entry[]) => tools.map(t =>
  `<details class="tool"><summary><span>${escape(t.title)}</span><code>${escape(t.name)}</code></summary><p>${escape(t.description)}</p></details>`
).join('')

export function renderMcpPage(endpoint: string, tools: readonly Entry[], access: 'registered' | 'isolated' | 'read-only') {
  const readOnly = access === 'read-only'
  const open = tools.filter(t => t.annotations.readOnlyHint && !privateRead(t.name))
  const actions = tools.filter(t => !t.annotations.readOnlyHint || privateRead(t.name))
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">
<title>Connect an AI agent | Grind District</title><link rel="icon" href="/favicon.svg">
<style>
:root { color-scheme:light dark; --paper:#f4f7f2; --surface:#fff; --ink:#092b23; --muted:#48615b; --line:#ccdad1; --green:#066646; --button:#22ed94; --edge:#07a667 }
@media(prefers-color-scheme:dark){:root{--paper:#071913;--surface:#102c23;--ink:#e8fff4;--muted:#abc7bb;--line:#345249;--green:#5ff8b9}}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 system-ui,sans-serif}
main{width:min(100% - 32px,760px);margin:auto;padding:22px 0 45px}nav,header,.tools-top,.keyline{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header{margin:32px 0 8px}nav img{display:block;width:86px;height:auto}
a,button{font:inherit;cursor:pointer;text-decoration:none;font-weight:750;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:40px;min-height:44px;padding:10px 17px}
button.primary,a.primary{background:var(--button);color:#03291a;border:0;box-shadow:0 3px var(--edge)}button:active{transform:translateY(1px)}button:disabled{opacity:.55;cursor:wait}
:focus-visible{outline:3px solid var(--green);outline-offset:3px}summary{cursor:pointer;min-height:44px;font-weight:720;padding:12px 0}
h1,h2,h3{margin:0;line-height:1.08;letter-spacing:-.035em}h1{font-size:clamp(2.1rem,6vw,3.3rem);max-width:17ch}h2{font-size:1.5rem}
p{margin:10px 0;color:var(--muted)}.label{color:var(--green);font-weight:800;font-size:.76rem;letter-spacing:.1em;text-transform:uppercase}
.box{padding:clamp(14px,3vw,24px);border:1px solid var(--line);background:var(--surface);border-radius:20px;margin:18px 0}
code{font:600 .89rem/1.55 ui-monospace,monospace;overflow-wrap:anywhere;color:var(--green)}
#endpoint{display:block;margin:6px 0 14px;color:var(--ink);user-select:all}
.keyline button{flex:1 1 auto}#setup{padding-top:4px;padding-bottom:4px}#setup[open]{padding-bottom:18px}
label{font-size:.95rem;font-weight:700;display:block;margin:12px 0 6px}input,select{display:block;margin-top:4px;width:100%;min-width:0;background:var(--paper);border:1px solid var(--line);border-radius:10px;color:var(--ink);padding:12px;font:inherit}
label+small,small{display:block;color:var(--muted);font-size:.88rem}#register{margin-top:12px}#status:empty{display:none}
.tools-top{margin-top:36px;padding-bottom:12px;border-bottom:2px solid var(--ink)}
.tool{border-bottom:1px solid var(--line)}.tool summary::marker{color:var(--green)}.tool code{float:right;max-width:100%}.tool p{margin:0 0 18px}
footer{margin-top:36px}footer a{display:inline-block}@media(max-width:530px){.tool code{float:none;display:block;margin-left:19px;font-size:.82rem}}
</style><script src="/mcp-connect.js" defer></script></head>
<body><main>
<nav><img src="/brand/logo-new.webp" width="86" alt="Grind District"><a href="/?ai=1">← Back to the city</a></nav>
<header><h1>${readOnly ? 'Explore the city with AI' : 'Bring your agent to the city'}</h1></header>
<p>Add this address as a remote MCP server in your assistant’s settings. A compatible client finds the tools automatically.</p>
<section class="box" aria-label="Connection">
<span class="label">Streamable HTTP</span><code id="endpoint">${escape(endpoint)}</code>
<div class="keyline"><button id="copy" class="primary" type="button" aria-live="polite">Copy server address</button></div></section>
${readOnly ? '<p><strong>Read-only access</strong> · Explore the city without signing in. Registration and robot actions are off on this server.</p>' : access === 'isolated' ? '<p>Public tools work without signing in. To register a test robot, <a href="/?ai=1">open the city Agents panel</a> and use your signed-in test account. No email, wallet address, or player profile is shared with the robot. Use its one-time credential only in your secure connection settings.</p>' : `<p>No account needed to explore. For a robot to join, add its private credential in your client’s secure settings. Never paste it into chat.</p>
<details class="box" id="setup"><summary>Register a new robot</summary>
<p>Use an identity you control. Your robot will be visible to players. Its label can include part of the address or ID you choose.</p>
<div id="identity">
<label>Agent identity<select id="kind"><option value="email">Agent email</option><option value="erc8004_id">ERC-8004 ID</option><option value="binance_agent_id">Binance Agent ID</option></select></label>
<label for="value" id="identity-label">Agent email</label><input id="value" type="email" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" required>
<small id="hint">Use your robot’s email, not a player’s address.</small>
${`<label>Link code, if you have one<input id="claim" type="password" autocomplete="off" maxlength="40" spellcheck="false"></label>
<small>Get a one-time code in the game to link your profile. Leave this blank to register independently.</small>`}
<button class="primary" id="register" type="button">Register this robot</button></div>
<div id="credential" hidden><h2>Save the private credential</h2>
<p>Copy it now into a secure bearer-token field. It won’t be shown again. If your client does not support private headers, use the public tools only.</p>
<label>Agent credential<input id="key" type="password" readonly autocomplete="off" spellcheck="false"></label>
<div class="keyline"><button id="copy-key" class="primary" type="button">Copy credential</button><button id="clear" type="button">Clear</button></div></div>
<p id="status" role="status"></p>
</details>`}
<div class="tools-top"><h2>Explore the city</h2><span class="label">${open.length} public tools</span></div>
<p>See the map, events, totals and public market data. Open a tool to see what it does.</p>
${rows(open)}
<div class="tools-top"><h2>Play as a robot</h2><span class="label">${actions.length} protected tools</span></div>
<p>${readOnly ? 'These actions are listed for reference and are unavailable here.' : 'Check agent_status, join_city, then move_agent to McGrind. Use nearby_agents, earn at the counter, and agent_progress. Only your robot’s state is visible. Play money has no cash value.'}</p>
${rows(actions)}
<footer><p>Game code, lessons, quizzes and player accounts are outside this connection. You never need to sign a transaction or enter a wallet key.</p><a class="primary" href="/">Play Grind District</a></footer>
</main></body></html>`
}
