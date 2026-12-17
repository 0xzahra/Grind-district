# AI studio: review and build

Open **AI studio · Review & build** from the Agents lesson tools or its Playground. This optional English workshop is separate from the existing course, certificate checks and first lesson. Closing it clears the local exercise. It cannot send a message, access an account, move money, or award anything.

## Pair exercise for a campus session

**Review AI work.** One learner reads the notice, another chooses a reply and explains the evidence. Swap roles for the rating task. Rank two answers relative to one another; rate a single answer against fixed criteria. Discuss why a wrong day and an unconfirmed lunch need different labels. Check a scan, a room correction, a test prompt, a tool failure and a public name. Compare explanations after each choice. At the end, revisit the skills in your review notes.

**Build a helper.** Give the helper read access to the sample timetable. Try the same notice twice, then change the room before reviewing. Which draft should survive? Try a different event after the budget runs out. Reset and test the old notice, private request, offline tool and pause switch. Show technical notes to inspect request versions, remaining units and what the helper can do. Each tap represents one scheduled check. No background process runs. The log shows the last six actions.

**Portfolio exercise.** Make a fictional notice and write two possible replies. Ask a partner to score both against the same rubric, cite the supporting words and propose a correction. Repeat with one fact missing. Use invented examples, never a client’s confidential test.

## Content boundaries

- [Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices) distinguish comparison, classification and scoring. [Ouyang and colleagues](https://arxiv.org/abs/2203.02155) describe one way human preferences can help train a model. These practice choices do not train a model.
- The [OpenClaw workspace guide](https://docs.openclaw.ai/concepts/agent-workspace) provides examples of identity and persona files, not universal requirements. A schedule, runtime and scoped permissions are separate concerns. The [agent safety guide](https://developers.openai.com/api/docs/guides/agent-builder-safety) informs the boundary between untrusted text, permitted tools and human review.
- Zahra supplied the ArewaOS phone and naming story. The training example is her account, not a statement about current platform defaults, eligibility, rewards or availability. All campus notices and traces are fictional.

## Checks

Run `node --experimental-strip-types tests/ai-practice.check.ts` to exhaust the reachable desk states. With Playwright installed separately, run `node tests/ai-workshop.check.cjs` from the repo root. Set `AI_WEBKIT=1` to include WebKit. Optional `CHROMIUM_BIN`, `WEBKIT_BIN` and `AI_SHOTS` select browser executables and a screenshot folder. The browser test uses the actual lesson view and a local Playground harness. It blocks external requests and writes, turns off voice and uses emulated viewports. It is not physical-device, translation, audio or hosted verification.
