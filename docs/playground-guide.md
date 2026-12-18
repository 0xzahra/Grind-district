# GDD addendum · Campus mentor and Playground (test branch)

## Entering practice
- Open the control centre → Learn & live → Playground. A guest can choose any of the nine simulations without opening a lesson or creating an account.
- Learn, Campus, Trade and supported activity desks also have a visible Playground button by Zahra. These begin with a relevant simulation. The selector at the top of a standalone lab changes labs without changing a course.
- The course check stays bound to its own exercise. Standalone runs cannot unlock a certificate, award currency or mark a course as passed. An existing pass is not invalidated.

## Interacting
- Every new run starts in Non-technical. Drag the slider and see the result. Switch to Technical to enter a whole number and inspect the formula. Both views use the same plan, safeguard and grading model.
- An incomplete plan now highlights the relevant control and displays a retry message. Explain this step works locally. Optional comparisons only illustrate different outcomes. They do not change the graded inputs.
- A successful standalone plan can be replayed or changed to another lab. The graded route returns the original attempt to Campus for its normal completion checks.

## Guide and audio
- Zahra stays visible in the supported Campus path, non-Junior lesson player, activity desks and all nine labs. Her avatar toggles advice. On a lesson, her help opens inline and pauses the clip rather than covering the screen. Decision prompts can play a cue while the lesson clip is stopped.
- Voice follows the game's existing voices and lesson sound settings. Guide Mute affects the guide in this session, not all game audio. Captions remain visible. Only a deliberate user gesture starts playback.
- The 34 added English lines use the same synthetic narrator as existing clips. This is authored guidance linked to actions, not a recording of a person, a microphone, an always-on AI service or a stream of private input. The optional online explanation is separate and remains feature-gated.
- Safety questions are local, optional and ungraded. A hidden or closed panel releases its own cue; a different character's current speech is not deliberately interrupted on exit.

## Recheck
Run the project build, tests/practice.check.ts, tests/lab-scenarios.check.ts and tests/mentor-browser.check.cjs. On the preview verify the control-centre button and the Learn and Wallet → Trade entrances using a guest. Confirm a technical edit persists on switching to Non-technical, an invalid entry cannot pass, and guide mute, replay and close work without the optional assistant. Check mobile hardware speakers separately from emulation.

### Trading & DeFi: chart and pool exercises

Open Playground → Trading & DeFi → Open Chart Lab. The date range chooses how much of the fictional tape to show; the interval chooses the UTC time in each candle. YTD begins on 1 January of the tape year. One calendar month and four weeks are separate choices. Zoom changes the number of bars on screen; the arrows pan without changing prices. Tap a candle for its open, high, low, close, volume and shape. Diamond markers flag some observed patterns; the inspection row explains the evidence. Forming bars never get a confirmed pattern. No external quotes, trading advice or live chart service are used.

For liquidity provision, choose Trading & DeFi → Order book vs pool → Liquidity pool. Contribute both assets, run a fictional buy or sell, compare your pool position against simply holding, then remove it. The 0.3% sample swap fees stay in the reserves; they are not credited a second time. Deposits and withdrawals are session-only, with no account, chain, grade or city balance writes.

### Community: Personal brand studio

In the standalone Community Playground, choose **Practise your profile**. The same optional rehearsal opens from the Marketing lesson's Tools drawer and from Life Skills. It never replaces a Campus check or awards a certificate.

Compare two fictional creator profiles, write a one-line audience and result, name proof you can show with permission, and choose one visual to repeat. Try a post on X, LinkedIn, Telegram, TikTok, Instagram, Facebook or Reddit. Compare two openings and choose an outcome to measure: relevant enquiries or sales, not follower count. Zahra's optional voice uses authored hints, never your draft.

The handle field previews the format `grinddistrict.app/@username` and validates the name locally. It is not an availability check, reservation or public profile. Nothing is sent, copied to the clipboard or saved. Closing discards the draft. Publishing a real public profile remains a separate, opt-in account feature.
