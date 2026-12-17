# Regional language coverage

Baseline: `lesson-art` at `bbd51e43`. A dictionary entry means there is a matching source string. It is not a translation percentage, a native-speaker review, or evidence that every page uses the entry.

| Interface locale | Dictionary entries | Different from the English source | Campus applied takeaways | Three welcome-card captions | Bundled translated welcome-card recordings |
| --- | ---: | ---: | ---: | ---: | ---: |
| Yorùbá | 182 | 179 | 49 optional, text only | 0 of 3 | 0 of 3 |
| Igbo (Beta) | 501 | 496 | 0 | 3 of 3 | 0 of 3 |
| Nigerian Fulfulde (Beta) | 501 | 493 | 0 | 3 of 3 | 0 of 3 |
| Kiswahili | 501 | 497 | 0 | 3 of 3 | 0 of 3 |

The language picker has 17 options: two English variants, 13 other standard languages, and two opt-in Beta languages. The `gd.lang` preference applies on this browser and origin. It is not account sync.

## What learners see and hear

- **City, Campus and Settings** use the shared interface lookup for matching text and accessible names. This includes common entry actions. In Igbo, Fulfulde and Kiswahili, the packs also cover the age chooser, current welcome cards, core lesson controls and lab option labels. Yorùbá has common basics including Continue, Back, Next and Close, but the current Tools label, purpose-specific accessible names, and title-screen menu coverage are less complete. The four-step movement guide is a separate system from the three-card welcome.
- **Campus curriculum:** 49 core lessons, 515 clip lines and 195 decision prompts. All 515 source narration files are present. None of the 515 clip lines or 195 decision prompts/hints has a translation in these four locales. Each of the 49 core courses has one separately authored **Applied** caption in Yorùbá and Hausa. Open that caption with its language button. There is no corresponding bundled recording for those 98 captions. A translated UI word can also coincide with an answer option; that does not constitute a translated quiz.
- **Beyond the core:** all 51 Life Skills clips, 4 Campus Challenge clips and 14 Marketing & Selling clips also have their English narration assets. None has an authored Applied caption in these four locales. Recorded exports use the same English script and recordings; the export was not retested on a physical device.
- **Playback and mentor:** an available phone/browser voice can speak some mentor interface lines. An English recording or caption can be the fallback. That is separate from lesson playback, which selects a file from the lesson’s authored English text. The optional quiz read-along uses an available local voice for the language of the visible question; it does not translate the question or read the answer key.
- **Route boundaries:** the locale applies in the city and to shared Campus/Life Skills clips at `/watch.html?lesson=…` and Marketing & Selling at `/marketing.html?clip=…` after the bootstrap fix. The latter two use existing translations only. Standalone `/demo.html`, `/how-it-works.html`, `/shipped.html`, `/stats.html` and `/certificates.html` are still English; the public certificate and printable CV are not translated.

## Validate before extending

1. Review the title/age controls, three welcome cards, the first core lesson and first quiz, one safety-sensitive lab, and credential wording with native speakers for Yorùbá, standard Igbo, Nigerian Fulfulde, and Kiswahili. Preserve assessment IDs, options, and answer indexes; translate by stable item ID. Keep usernames, payout/permission terms, and numbers accurate.
2. Pilot one whole learner journey per locale: entry → first lesson → practice → CV. Record or verify every caption and audio file against the approved script. Start with plain language and a glossary for phrases like seed phrase, play money, draft approvals, and certificate. Do not equate interface coverage with a dubbed or fully translated course.
3. Smoke-test 320px narrow screens and the physical Android Chrome and iPhone Safari entry, playback, quiz reading, mute, shared links, and export with and without a matching installed voice. Check English fallback when localization is unavailable.

Automated checks: `node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/i18n-starter.check.mts`, `tests/lab-regional.check.mts`, and `tests/studio.check.ts` (same flags). The optional Playwright check `node tests/i18n-shared-lesson.browser.cjs` tests real shared route UI and unchanged English recording URLs; the local Vite fixture at `/tests/i18n-regional.check.html` also exercises the reversible language picker and protected fields.
