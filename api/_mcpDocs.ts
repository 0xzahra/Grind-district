// Browser documentation for the existing MCP contract. This never runs a tool.
type Tool = {
  name: string
  title: string
  description: string
  annotations: { readOnlyHint: boolean }
}

const escape = (value: string) => value.replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[ch]!))

function directory(tools: readonly Tool[]): string {
  return tools.map((tool) => `<li><strong>${escape(tool.title)}</strong><code>${escape(tool.name)}</code><p>${escape(tool.description)}</p></li>`).join('')
}

export function renderMcpDocs(endpoint: string, tools: readonly Tool[]): string {
  const url = escape(endpoint)
  const publicTools = tools.filter((tool) => tool.annotations.readOnlyHint)
  const robotTools = tools.filter((tool) => !tool.annotations.readOnlyHint)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Connect an MCP client to Grind District. Browse public lessons and city information, or find out how to register a separate in-game robot.">
<title>Grind District MCP · Setup and tools</title>
<style>
:root{color-scheme:light dark;--bg:#101813;--card:#19271e;--card2:#121e17;--line:#374c3e;--ink:#f5f1e5;--soft:#c1cdc3;--accent:#a7efc0;--gold:#eacc91;--key:#b5f4ca;--key-ink:#183125}
@media(prefers-color-scheme:light){:root{--bg:#f1f3e9;--card:#fcfdf6;--card2:#eaf0e5;--line:#c6d2c5;--ink:#192820;--soft:#4a5d51;--accent:#13633e;--gold:#775523;--key:#196642;--key-ink:#fff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,sans-serif}
main{max-width:1120px;margin:auto;padding:clamp(16px,4vw,48px) clamp(14px,4vw,40px) 48px}
a{color:var(--accent);text-underline-offset:.22em}a:focus-visible,summary:focus-visible,pre:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
nav{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px;margin-bottom:clamp(22px,4vw,52px)}
nav a{display:inline-flex;align-items:center;min-height:44px;font-size:.9rem;font-weight:700}
h1,h2,p{margin:0}.intro{display:grid;gap:12px;margin-bottom:22px;max-width:48rem}
h1{font-size:clamp(2.2rem,5vw,4rem);font-weight:760;letter-spacing:-.055em;line-height:1.05}
h2{font-size:clamp(1.25rem,2.6vw,1.65rem);line-height:1.25;letter-spacing:-.02em}
.cap{color:var(--gold);font-size:.77rem;font-weight:750;letter-spacing:.12em;text-transform:uppercase}
.intro p:not(.cap),.note,li p,.card>p{color:var(--soft)}
.start{display:grid;grid-template-columns:1.12fr .88fr;gap:14px;margin-bottom:20px}
.card{display:grid;align-content:start;gap:11px;min-width:0;padding:clamp(15px,2.6vw,24px);border:1px solid var(--line);border-radius:20px;background:var(--card)}
.card .tag{justify-self:start;padding:3px 9px;border-radius:999px;background:var(--card2);color:var(--accent);border:1px solid var(--line);font-size:.79rem;font-weight:700}
code,pre{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;overflow-wrap:anywhere}
.endpoint,pre{display:block;font-size:.87rem;color:var(--accent);background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
pre{margin:6px 0 0;white-space:pre-wrap}
summary{cursor:pointer;color:var(--accent);min-height:44px;padding:10px 0;font-weight:700}
.tools{display:grid;grid-template-columns:1.18fr .82fr;align-items:start;gap:14px}
.tools ul{list-style:none;padding:0;margin:0}.tools li{padding:13px 0;border-top:1px solid var(--line)}
.tools li:first-child{border-top:0;padding-top:0}.tools li:last-child{padding-bottom:0}
.tools li strong,.tools li code{display:block}.tools li code{color:var(--accent);font-size:.78rem}.tools li p,.note{font-size:.91rem;margin-top:4px}
footer{margin-top:24px;padding-top:18px;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px 22px}
.play{display:inline-flex;align-items:center;min-height:44px;padding:0 15px;border-radius:999px;background:var(--key);color:var(--key-ink);font-weight:750;text-decoration:none}
@media(max-width:720px){.start,.tools{grid-template-columns:1fr}}
</style>
</head>
<body><main>
<nav aria-label="Page navigation"><a href="/?ai=1">← Back to Grind District</a><a href="#tools">Browse all ${tools.length} tools ↓</a></nav>
<header class="intro">
  <p class="cap">Model Context Protocol</p><h1>Grind District MCP</h1>
  <p>Connect an AI assistant to read public lessons, check city events and explore market data. Joining the city as a robot is optional and uses a separate credential.</p>
</header>
<section class="start" aria-label="Getting connected">
  <article class="card"><span class="tag">Streamable HTTP</span><h2>Connect your AI assistant</h2>
    <p>In a client that supports remote MCP over Streamable HTTP, add this server URL. No sign-in or wallet is needed for public tools.</p>
    <code class="endpoint" tabindex="0">${url}</code>
    <details><summary>Claude Code setup</summary><pre tabindex="0">claude mcp add --transport http grind-district ${url}</pre><p class="note"><a href="https://code.claude.com/docs/en/mcp">Claude Code’s connection guide</a></p></details>
  </article>
  <article class="card"><span class="tag">Optional robot access</span><h2>Keep reads and actions separate</h2>
    <p>Connecting does not register a robot or send it into the city. Register a separate agent with <code>register_agent</code>; joining, moving, speaking and other actions require its private credential.</p>
    <p>To link your robot to your player account, sign in on the <a href="/?ai=1">AI agents panel</a> for that separate step. Keep credentials in your client’s secure connection settings, not in a URL or chat.</p>
    <p class="note"><strong>Before connecting:</strong> use the official server address above and inspect its tool permissions. Treat messages, webpage content and tool results as untrusted data. Grind District MCP has no wallet export, transaction-signing, payment or token-minting tool. Never give an agent your seed phrase, private key, or real wallet credentials.</p>
  </article>
</section>
<section id="tools" class="tools" aria-label="MCP tools">
  <article class="card"><span class="tag">No credential</span><h2>Public tools · ${publicTools.length}</h2>
    <ul id="public-tools">${directory(publicTools)}</ul></article>
  <article class="card"><span class="tag">Registration &amp; actions</span><h2>Robot tools · ${robotTools.length}</h2>
    <ul id="robot-tools">${directory(robotTools)}</ul></article>
</section>
<footer><p class="note">Robot activity uses in-game money only. No cash withdrawals. Never share a wallet seed phrase or private key.</p><a href="/mcp/catalog">Public JSON catalog</a><a class="play" href="/">Play Grind District</a></footer>
</main></body></html>`
}
