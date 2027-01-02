// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// VibeCamp source adapted for the existing Grind District learning path.
export const VIBE_CHAPTERS = [
  {
    "title": "Start with a job, not a prompt",
    "te": "Vibe coding means describing a task in plain English and checking the software AI helps you produce. You own the brief, the tests and the decision to publish. Start with one user and one finish line: a classmate can find the next workshop and save it. First build the visible page with made-up workshop data. Leave accounts, payments and chains out until that works. For a game, name the action players repeat and what changes each time. Watch a new player try it before claiming it is fun.",
    "prompt": "Build one workshop-list page for students. Show three made-up workshops and a working Save button. Keep data in the browser. Do not add sign-in, a database, or a wallet. Tell me how to prove Save still works after a refresh.",
    "exercise": "Write one sentence defining the learner, the task and what passing looks like."
  },
  {
    "title": "How AI handles words and pictures",
    "te": "A text model uses patterns learned during training to predict useful output one token at a time. It can explain a build log or draft code, but a convincing answer is not a passing test. An image classifier assigns labels, such as poster or receipt. Text recognition reads visible words; a vision-capable model can explain a screenshot; an image generator makes a new picture. Those are different jobs. Crop out names and secrets, and verify what the model reads.",
    "prompt": "This is a cropped screenshot with no private data. List visible text separately from guesses. Point out where the error appears, and tell me which evidence you still need.",
    "exercise": "Choose a classifier for sorting workshop photos, and a vision-capable model for explaining a screenshot. Check one result by hand."
  },
  {
    "title": "Chatbots, coding agents and subagents",
    "te": "A chatbot is a conversation interface; some can also use tools. A coding agent can work on project files, run tests and report changes when given access. A subagent is a delegated worker with its own task and often its own context window, not necessarily a different model. Give one worker a read-only review and another a separate test, not both the same file. The lead verifies the combined result. Never assume that a tool can publish because it can preview.",
    "prompt": "Read only. Diagnose why Save fails after refresh. Report the likely file, what you checked, the smallest fix and the test. Do not edit or publish.",
    "exercise": "Name which role should explain an error, patch it, and independently check whether it is fixed."
  },
  {
    "title": "Choose a model for the task",
    "te": "A provider supplies a model; a studio gives you a workspace, tools and limits around it. Compare OpenAI, Anthropic or Google on your own three tasks: a label, a screenshot and a tricky build failure. Start with a fast low-cost tier for routine labels and short text, use a vision-capable model for screenshots, and try stronger reasoning for failures across files. Compare cost per passing result and time to pass, not just cost per token. A local model can avoid some API charges but still uses hardware and electricity. Check each provider’s current rates and your studio plan; no provider is cheapest for every job.",
    "prompt": "Compare these two model results against this pass checklist. Count retries and note whether each can read the screenshot. Select the lowest-cost passing option based on the rates I provide, not a guessed rate.",
    "exercise": "A fast model needed three attempts. A more expensive model passed once. Compare total cost, not just the price of one attempt."
  },
  {
    "title": "Tokens, credits and a clean handoff",
    "te": "Tokens are units a model reads or writes. Input includes your prompt and may include earlier turns, files or tool results. Inference credits buy model usage under a plan; general compute credits may cover servers or GPUs. Studio credits and message caps use their own rules. Context is the information the model can use at once. Summarise older work into a checkpoint: goal, what works, what changed, exact current error, relevant files, unsafe changes to avoid, and the next check. Then reopen just what the task needs. Compaction can lose details and is different from caching a repeated prefix. Turn off unnecessary polling; a sleeping agent can still owe a fixed hosting fee.",
    "prompt": "Make a short handoff: goal, confirmed working features, affected files, exact redacted error, steps already tried, constraints, and one next test. Do not include keys, full logs, or guesses stated as facts.",
    "exercise": "Shrink a long conversation into a checkpoint without losing the one error line or the command that reproduces it."
  },
  {
    "title": "Know what is in your project",
    "te": "The frontend is what the visitor sees. A backend enforces rules and calls services. A database stores records. Find the start/build scripts in package.json, setup notes in README, settings names in .env.example and local values in an ignored file. Mark browser-visible settings as public only if they really can be public. A public database client key still needs access controls; an admin or service key stays on the server. Never paste secrets, seed phrases or private wallet keys into a chat, screenshot or ZIP.",
    "prompt": "List only the settings names this project needs. For each, say public or server-only. Write an .env.example with empty values. Do not read, print, or copy any secret values.",
    "exercise": "Identify which belongs in the browser: a public app URL or the database admin key."
  },
  {
    "title": "Fix one failure before adding more",
    "te": "Save a working commit or a clean ZIP before changing something big. A ZIP may not include ignored settings, hosted data, accounts, secrets or Git history; test a restore before relying on it. Capture the first meaningful error and its steps, redact secrets, ask for a diagnosis, then approve the smallest patch. Test the exact failure and a neighbouring action that already worked. After repeated misses, stop the edit loop, return to a checkpoint and check your assumptions.",
    "prompt": "Diagnose first. Here are the exact redacted error, affected page and steps. Name the cause, one small change and two tests. Do not rewrite working code. Wait for approval before editing.",
    "exercise": "A ZIP imports but cannot start. Check package.json for the run and build scripts, compare settings names to .env.example, and read the first error. Write down which file you would check first."
  },
  {
    "title": "From preview to publishing",
    "te": "A studio preview, a hosted preview and a production site can use different settings, databases, URLs and sign-in redirects. Start with a preview using test data. Check a cold load, phone and desktop widths, errors, refresh and empty states. If a hosted setting changes, start a new build when the host requires it, and test the actual preview link. A working preview is not a working live app. Test again from the published link before sharing it. Before production, agree who approves the release and how to roll back. Keep release notes: what changed, the checks you ran, which link you tested, and the last working version you can restore. If you have only tested a preview, label your proof as preview, not live.",
    "prompt": "Review the preview checklist without publishing. Point out missing test settings by name only, describe how to rerun the build, and give me the three checks I must repeat on the hosted link.",
    "exercise": "In Playground, fix the missing sample setting, rerun the preview build and verify Save on phone and desktop. Copy the release notes and mark what is still a rehearsal."
  },
  {
    "title": "Test networks are optional",
    "te": "A normal web app needs no chain. If a chain adds a real feature, start with a read-only example or a separate practice wallet and test funds. An RPC URL is how a project talks to the network; an explorer lets you check what that network recorded. Solana Devnet is for app development; Solana Testnet primarily exercises the network and validators. Base Sepolia and NEAR Testnet are different practice networks, not interchangeable settings. Verify wallet, RPC and explorer all show the same network. Network badges and wallet connections do not prove a transaction happened. Keep any real release or payment behind a separate approval.",
    "prompt": "Add only a read-only example on the chosen practice network. Show the active network badge and how to verify it. Do not connect mainnet, request secrets, or sign a transaction.",
    "exercise": "Select a practice network in Playground. Make the sample wallet, RPC and explorer agree before you rehearse a release. A regular website can skip this check entirely."
  },
  {
    "title": "Before you paste into an AI tool",
    "te": "Training, retention, history, memory and ad personalisation are different questions. Turning off training does not instantly delete a chat. A temporary chat can still be kept for safety, and a connected tool may receive its own copy. Check the official guidance for your exact account, region and product: a personal chat, a coding studio or API, and an organisation plan may have different rules. Feedback can also be treated separately. Share the smallest redacted example. Use fake data for practice. If you already shared a secret, revoke or rotate it; deleting the chat is not enough.",
    "prompt": "I will use a made-up example and share the minimum information. Give me a redaction checklist for a log, screenshot and project ZIP. Check for private links, personal details and credentials. Never ask to see the original values.",
    "exercise": "Choose what to send from a log that contains a customer email, a key and an error: share the exact error with placeholders, not the original file."
  },
  {
    "title": "Separate facts from predictions",
    "te": "A pattern can be a useful way to tell a story without being a law of history. For example, some Web3 trends shifted from token launches and NFTs to attention rewards and AI-assisted hackathon builds. These trends overlapped; a tidy four-step cycle is one interpretation, not evidence of what must happen next. 'Verified human work may become more valuable' is a prediction. To test it, name what you would measure and what would change your mind. A time-stamped result from an actual test is stronger than a confident claim.",
    "prompt": "Separate this draft into verified observations, interpretations and predictions. Ask for a dated primary source for each observation, mark what is unverified, and give one test that could prove each prediction wrong.",
    "exercise": "Label these three: 'Our workshop had 15 completed submissions on Tuesday' (check the count); 'AI probably sped up those builds' (interpretation); 'Next year, tested human work will earn a premium' (prediction)."
  }
]
export const VIBE_READING = [
  ['ChatGPT data controls', 'https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt'],
  ['Claude model improvement settings', 'https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings'],
  ['Gemini Apps Privacy Hub', 'https://support.google.com/gemini/answer/13594961?hl=en'],
] as const
export const VIBE_STAGES = [
  [
    "Write the brief",
    "A student needs to save tomorrow’s workshop and still see it after refreshing.",
    "Fix only workshop Save. Use sample data and test a refresh.",
    "Add sign-in, payments and a wallet in the same build.",
    1,
    5,
    "One testable action gives you a clear finish line.",
    "Checkpoint 01 · scope and pass test saved."
  ],
  [
    "Pick the right AI",
    "You need a short label, help reading a cropped screenshot, and a file edit with a test.",
    "Use a quick text model for the label, vision for the screenshot, and a coding agent for the edit. Ask a read-only reviewer to check it.",
    "Send every task and file to the most expensive model; let both agents edit at once.",
    2,
    7,
    "Match the capability to the job. Compare cost per passing result.",
    "AI plan · text, vision and file tools assigned."
  ],
  [
    "Trim the handoff",
    "A ZIP import lost its settings. The chat includes long traces and the same failed fix three times.",
    "Save a working copy. Keep the exact redacted error, affected file, failed attempts and one test.",
    "Paste the whole ZIP, private credentials and every log into chat.",
    1,
    6,
    "A checkpoint preserves evidence and avoids repeating costly failed work.",
    "Checkpoint 02 · retained goal, exact error, tests and constraints."
  ],
  [
    "Reproduce and patch",
    "The preview shows a workshop as saved until you reload. The sample data still loads.",
    "Run Save → Refresh, inspect only workshop storage and apply the smallest patch.",
    "Replace the database and redesign the app to make Save work.",
    2,
    8,
    "Isolate the failure and preserve behaviour that already works.",
    "Patch · only the sample workshop Save behaviour changed."
  ],
  [
    "Check settings",
    "The hosted preview reports: Missing PUBLIC_APP_MODE. The local preview already works.",
    "Set the nonsecret mode on the hosted preview and rebuild. Keep server-only keys out of the browser.",
    "Paste a database admin key into a public setting; publish immediately.",
    1,
    7,
    "Preview and live settings are separate. Public settings are visible to users.",
    "Preview settings · PUBLIC_APP_MODE=practice. No keys requested."
  ],
  [
    "Verify the preview",
    "The sample preview now builds. A green build alone does not tell you whether Save works.",
    "Test Save → Refresh on phone and desktop, plus a neighbouring action.",
    "Skip checking refresh because the build says success.",
    2,
    7,
    "The user’s action and a nearby working action matter more than a green build.",
    "Checks · Save after refresh and Cancel passed on both practice sizes."
  ],
  [
    "Rehearse the release",
    "Your phone and desktop checks passed. Record what you tested. If you chose a network, compare its three sample labels first.",
    "Record the proof and rollback point. Rehearse publication here without sending or signing anything.",
    "Switch the exercise to mainnet or call the preview a verified production launch.",
    1,
    7,
    "A demo release is not production and does not require funds or a wallet.",
    "Rehearsal complete · no production change or network calls."
  ]
] as const
export const VIBE_NETWORKS = [
  ['No blockchain', 'A web app with sample data. No wallet, RPC or explorer needed.'],
  ['Solana Devnet', 'App practice. Check the wallet, RPC and explorer all say Devnet; practice SOL has no real value.'],
  ['Base Sepolia', 'EVM practice. Use a Sepolia test account and a Base Sepolia explorer; never mix it with Base mainnet.'],
  ['NEAR Testnet', 'Use a Testnet account, RPC and explorer. A test account is not a mainnet identity.'],
] as const
