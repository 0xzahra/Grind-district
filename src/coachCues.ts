// Authored interface cues only. No input values, quiz answers or user text.
export const coachCues = {
  campus: 'Pick a lesson, or open Playground to try a skill with me.',
  select: 'Choose a lab. You can try any of these without a wallet.',
  intro: 'Start with the slider. Switch to Technical if you want to see the maths.',
  plain: 'Non-technical mode. Move the slider and watch your result change.',
  technical: 'Technical mode. Enter an exact number and check the formula behind your result.',
  adjust: 'Look at your new result. Does it fit the brief?',
  ready: 'That fits the brief. Tap Test my plan to check it.',
  safety: 'A safety check just appeared. What would you do?',
  compare: 'Try another option and compare the two outcomes.',
  retry: 'Check the limit and the safeguard, then try again.',
  done: 'Your plan passed. You can try another lab or close this practice run.',
  passed: 'Your plan passed. Continue to your certificate.',
  watch: 'Watch for what changes. You can pause the clip, or play it again.',
  popQuiz: 'So now answer this question.',
  correct: 'Correct. Let’s move on.',
  rewatch: 'Not quite. Let’s watch that clip again.',
  check: 'Make a prediction before you choose. Replay the clue if you need it.',
  replay: 'Try the example again. You can retry without starting over.',
  end: 'Look for any decisions you skipped before you move on.',
  invalid: 'Enter a whole number from one to ten.',
} as const

// Career receives only the selected view; never a name, private note, or form value.
export const careerCues: Readonly<Record<string, string>> = {
  courses: 'Open a lesson marked Start. A pass adds it to your CV.',
  paths: 'Choose a role to see which skills to practise.',
  jobs: 'Pick a job to see your next work step.',
  overview: 'Compare your learning and work here. Pin the certificates you want to show.',
  weekly: 'Check this week’s goals. Pick one that fits your next session.',
  passport: 'These stamps are for courses you passed. Open a stamp’s certificate to see the proof.',
  history: 'Your history records activity. Your passport shows which courses you passed.',
}

export const areaCues = {
  community: 'Before you publish, check the source and get permission to name people.',
  creator: 'A token and the rights to the artwork are two different things.',
  robot: 'Start with a draft. Keep a person in charge of sending it.',
  governance: 'Check who can vote, and how much power each person has.',
  climate: 'What did they measure? Who checked the claim?',
  atlas: 'Compare two networks. Who can check the records on each one?',
  market: 'When you set a price, remember to subtract your costs.',
  builders: 'Pick a role. Try a project with or without code.',
  radar: 'Check more than one clue. A green flag is not a guarantee.',
  spot: 'Try a practice order, then compare the price you saw with the price you got.',
  perps: 'Compare two leverage settings. How much changes for the same price move?',
  convert: 'Before confirming, check how much you would receive.',
  p2p: 'Keep the exercise on the practice desk. Never share a verification code.',
  stake: 'Check when your play money becomes available again.',
  defi: 'What goes in? What can change? How would you exit?',
  sol: 'Compare two indicators. Missing information is a reason to pause.',
  base: 'Tracking a price and owning a share are different. Check what the token represents.',
} as const
