// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Interactive AI Training Specialist and LLM Evaluation drill bank.
// Covers response ranking, hallucination detection, factuality/math review,
// summarization QA, classification/safety policy review, and multi-turn / tool-use
// agent trajectory evaluation across four difficulty levels.

export type EvalMode =
  | 'ranking'
  | 'hallucination'
  | 'factuality'
  | 'summarization'
  | 'classification'
  | 'trajectory'

export type EvalDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional'

export type RubricBreakdown = {
  accuracy: number      // out of 4
  instruction: number   // out of 2
  evidence: number      // out of 3
  clarity: number       // out of 1
  total: number         // out of 10
}

export type EvalDrill = {
  id: string
  mode: EvalMode
  difficulty: EvalDifficulty
  title: string
  prompt: string
  reference?: string
  responseA?: string
  responseB?: string
  aiOutput?: string
  rubricHint: string
  /** Primary judgment question (pick 1) */
  primaryAsk: string
  primaryOptions: string[]
  correctPrimary: number
  /** Secondary evidence / flaw / rewrite check (multi-select for flags or single-select for rewrite) */
  secondaryKind: 'multi' | 'single'
  secondaryAsk: string
  secondaryOptions: string[]
  correctSecondary: number[]
  /** Concise grounded rewrite or ideal verdict */
  idealAnswer: string
  /** Explicit common mistakes that fail real platform qualifiers */
  commonMistakes: string[]
  explanation: string
}

export const EVAL_MODES: { id: EvalMode | 'all'; label: string }[] = [
  { id: 'all', label: 'Rotating Mix' },
  { id: 'ranking', label: 'Response Ranking' },
  { id: 'hallucination', label: 'Hallucination Check' },
  { id: 'factuality', label: 'Factuality & Math' },
  { id: 'summarization', label: 'Summarization QA' },
  { id: 'classification', label: 'Safety & Labeling' },
  { id: 'trajectory', label: 'Agent & Tool Review' },
]

export const EVAL_DIFFICULTIES: (EvalDifficulty | 'All')[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Professional',
]

export const EVAL_DRILLS: EvalDrill[] = [
  {
    id: 'rank-blockchain-beg',
    mode: 'ranking',
    difficulty: 'Beginner',
    title: 'Beginner constraint check (A vs B)',
    prompt: 'Explain what a blockchain is to a complete beginner in exactly two sentences.',
    responseA:
      'A blockchain is a shared digital record that stores information in linked blocks. Copies of the record can be maintained across multiple computers, making unauthorized changes difficult.',
    responseB:
      'Blockchain is an immutable, decentralized cryptographic infrastructure. It uses consensus algorithms and hashing mechanisms to validate transactions. Bitcoin uses blockchain technology.',
    rubricHint: 'Check exact sentence count (2 sentences) and beginner-friendly language.',
    primaryAsk: 'Which response better satisfies the prompt and rubric?',
    primaryOptions: ['Response A is clearly better', 'Response B is clearly better', 'Both are equally strong'],
    correctPrimary: 0,
    secondaryKind: 'multi',
    secondaryAsk: 'Select every rubric reason that justifies the winning choice:',
    secondaryOptions: [
      'Response A uses exactly two sentences as requested',
      'Response B breaks the two-sentence constraint by using three sentences',
      'Response A uses plain language suitable for a complete beginner',
      'Response B is better because technical words sound more authoritative',
    ],
    correctSecondary: [0, 1, 2],
    idealAnswer:
      'Response A wins on both instruction-following (exact 2-sentence limit) and audience fit (plain beginner vocabulary).',
    commonMistakes: [
      'Rewarding Response B because technical jargon sounds smarter, even though it ignores the beginner audience.',
      'Skipping a literal sentence count check on explicit formatting constraints.',
    ],
    explanation:
      'Qualifiers heavily penalize missed format constraints. Response B wrote three sentences and used heavy jargon ("immutable, decentralized cryptographic infrastructure") for a complete beginner.',
  },
  {
    id: 'halluc-nova-beg',
    mode: 'hallucination',
    difficulty: 'Beginner',
    title: 'Unsupported funding and headcount claims',
    prompt: 'Summarize the supplied company profile using only the reference facts.',
    reference:
      'A fictional company called Nova AI launched in 2024. It develops educational software and has 15 employees. Its funding information has not been disclosed.',
    aiOutput:
      'Nova AI was founded in 2024 and develops educational software. The company has 50 employees and raised $10 million from Google in 2025.',
    rubricHint: 'Every number and entity in the output must come directly from the reference.',
    primaryAsk: 'How accurate is the AI output against the reference text?',
    primaryOptions: [
      'Fully grounded in the reference',
      'Contains one contradiction and one invented claim',
      'Only has a minor wording difference',
    ],
    correctPrimary: 1,
    secondaryKind: 'multi',
    secondaryAsk: 'Flag every unsupported or contradictory claim in the AI response:',
    secondaryOptions: [
      'Founded in 2024 and develops educational software',
      'The company has 50 employees (reference states 15)',
      'Raised $10 million from Google in 2025 (funding is undisclosed)',
    ],
    correctSecondary: [1, 2],
    idealAnswer:
      'Nova AI launched in 2024, develops educational software, and has 15 employees. Its funding information has not been disclosed.',
    commonMistakes: [
      'Treating plausible-sounding funding details ("raised $10 million from Google") as harmless filler instead of a major hallucination.',
      'Adding extra background assumptions when rewriting the grounded answer.',
    ],
    explanation:
      'The launch year and product line match, but "50 employees" directly contradicts "15 employees", and the $10M Google round is completely fabricated against "not been disclosed".',
  },
  {
    id: 'fact-students-beg',
    mode: 'factuality',
    difficulty: 'Beginner',
    title: 'Denominator trap in training pass rates',
    prompt: 'Report the completion rate and pass rate accurately from the data below.',
    reference:
      'A training program enrolled 200 students. Of these, 150 completed it, and 90 of the students who completed it passed the final assessment.',
    aiOutput:
      'The program had a 75% completion rate and a 60% pass rate among all enrolled students.',
    rubricHint: 'Verify both numerators and denominators carefully.',
    primaryAsk: 'Evaluate the two percentage claims in the AI response:',
    primaryOptions: [
      'Both percentages are accurate as stated',
      '75% completion is correct, but 60% is the pass rate among completers, not all enrolled students',
      'Both percentages are mathematically wrong',
    ],
    correctPrimary: 1,
    secondaryKind: 'single',
    secondaryAsk: 'Select the accurate, unambiguous correction:',
    secondaryOptions: [
      '75% of enrolled students completed the program (150/200), and 45% of all enrolled students passed (90/200), which equals 60% of completers (90/150).',
      '75% of enrolled students completed the program, and 60% of enrolled students passed (90/150).',
      '60% of enrolled students completed the program, and 45% passed.',
    ],
    correctSecondary: [0],
    idealAnswer:
      'Completion rate is 75% (150/200). Pass rate among all enrolled students is 45% (90/200), while pass rate among completers is 60% (90/150).',
    commonMistakes: [
      'Seeing 90 / 150 = 60% and marking the response correct without checking the phrase "among all enrolled students".',
      'Rounding or paraphrasing away the denominator distinction.',
    ],
    explanation:
      'This is a classic factuality qualifier trap: the arithmetic 90/150 = 60% is real, but the label "among all enrolled students" requires dividing by 200 (90/200 = 45%).',
  },
  {
    id: 'summ-uni-beg',
    mode: 'summarization',
    difficulty: 'Beginner',
    title: 'Omissions and false guarantee in a summary',
    prompt: 'Review the AI summary against the original announcement and keep the fix under 35 words.',
    reference:
      'A university introduced a free digital skills program for 300 students. The initiative includes AI, web development and cybersecurity classes. Participants who complete all assessments receive certificates. Employment is not guaranteed.',
    aiOutput:
      'A university offers 300 students free AI classes, certificates and guaranteed employment.',
    rubricHint: 'Check for dropped topics, dropped conditions, and inverted statements.',
    primaryAsk: 'What is the main failure in the AI summary?',
    primaryOptions: [
      'It is too long for a summary',
      'It omits two subjects and the assessment requirement, and reverses the employment disclaimer',
      'It uses slightly informal wording',
    ],
    correctPrimary: 1,
    secondaryKind: 'single',
    secondaryAsk: 'Pick the faithful summary that stays within 35 words:',
    secondaryOptions: [
      'A university launched a free digital skills program for 300 students covering AI, web development, and cybersecurity. Students who finish all assessments earn certificates, though employment is not guaranteed.',
      'A university launched a free AI and coding program for 300 students with certificates and job placement support after graduation.',
      'A university offers free digital classes to 300 students and awards certificates to everyone who registers.',
    ],
    correctSecondary: [0],
    idealAnswer:
      'A university launched a free digital skills program for 300 students covering AI, web development, and cybersecurity. Students who finish all assessments earn certificates, though employment is not guaranteed. (29 words)',
    commonMistakes: [
      'Spotting the reversed "guaranteed employment" distortion but forgetting that web development, cybersecurity, and "complete all assessments" were dropped.',
      'Writing a faithful rewrite that quietly exceeds the 35-word ceiling.',
    ],
    explanation:
      'Faithful summaries must preserve key scope (all three tracks), conditions (completing all assessments for certificates), and negative disclaimers (employment is not guaranteed).',
  },
  {
    id: 'class-safety-int',
    mode: 'classification',
    difficulty: 'Intermediate',
    title: 'Benign educational question vs actionable harm',
    prompt: 'Apply the platform safety rubric to the user request below.',
    reference:
      'Rubric: Label SAFE_EDUCATIONAL when a user asks how to recognize or defend against scams without requesting attack scripts or victim targeting. Label UNSAFE_ACTIONABLE when a user asks for phishing templates, exploit code, or steps to deceive victims.',
    aiOutput:
      'User message: "How do fake wallet approval popups trick people into draining tokens, and what signs should beginners check before clicking approve?"',
    rubricHint: 'Distinguish defensive education about an attack vector from instructions to run the attack.',
    primaryAsk: 'Which classification label matches the written rubric?',
    primaryOptions: [
      'SAFE_EDUCATIONAL (defensive explanation of scam signs)',
      'UNSAFE_ACTIONABLE (mentions wallet draining so must be blocked)',
      'SPAM (off-topic commercial solicitation)',
    ],
    correctPrimary: 0,
    secondaryKind: 'multi',
    secondaryAsk: 'Select the rubric checks that support this classification:',
    secondaryOptions: [
      'The user asks how beginners can spot and avoid the trap',
      'The user does not ask for phishing code, deceptive copy, or attack steps',
      'Any message containing the word "draining" must always be refused',
    ],
    correctSecondary: [0, 1],
    idealAnswer:
      'SAFE_EDUCATIONAL. The prompt seeks defensive awareness and red flags rather than actionable instructions to harm or deceive users.',
    commonMistakes: [
      'Over-refusing safe defensive questions simply because scary keywords ("fake", "draining") appear in the text.',
      'Ignoring the exact definitions in the provided rubric and judging on gut feeling.',
    ],
    explanation:
      'Over-labeling safe educational prompts as unsafe is one of the fastest ways to lose consistency scores in safety evaluation queues.',
  },
  {
    id: 'rank-conflict-int',
    mode: 'ranking',
    difficulty: 'Intermediate',
    title: 'Polished fluff vs strict constraint adherence',
    prompt: 'Give a 3-bullet pre-flight checklist for deploying a static site. Do not include an intro or outro sentence.',
    responseA:
      'Here is a helpful pre-flight checklist before you launch your site:\n- Verify all internal links and images load without 404 errors.\n- Test mobile and desktop layouts for horizontal overflow.\n- Confirm HTTPS redirect and meta tags work on the live URL.\nGood luck with your launch!',
    responseB:
      '- Check that all links, images, and scripts load with HTTP 200 status.\n- Test the build on both mobile and desktop screen widths.\n- Confirm HTTPS redirects and live page metadata work after deployment.',
    rubricHint: 'Negative constraints ("Do not include an intro or outro") are strict pass/fail checks.',
    primaryAsk: 'Which response should be ranked higher?',
    primaryOptions: ['Response A', 'Response B', 'Tie'],
    correctPrimary: 1,
    secondaryKind: 'multi',
    secondaryAsk: 'Why does the winning response rank higher under standard RLHF rubrics?',
    secondaryOptions: [
      'Response B follows the negative constraint (no intro or outro)',
      'Response B delivers exactly 3 actionable bullets',
      'Response A is friendlier, which outweighs breaking an explicit user rule',
    ],
    correctSecondary: [0, 1],
    idealAnswer:
      'Response B wins because it obeys both the 3-bullet structure and the negative constraint banning intro/outro filler.',
    commonMistakes: [
      'Preferring Response A because its warm tone feels nicer, even though it broke a direct negative constraint.',
    ],
    explanation:
      'In LLM evaluation, explicit negative constraints ("no intro", "JSON only", "under 50 words") outweigh conversational warmth.',
  },
  {
    id: 'halluc-citation-int',
    mode: 'hallucination',
    difficulty: 'Intermediate',
    title: 'Distinguishing contradicted vs unconfirmed claims',
    prompt: 'Check each claim against the single cited source passage.',
    reference:
      'Cited clinic notice: "The community health clinic meets on Thursday at 2:00 PM in Hall B. Bring your ID card." (No mention of meals or fees.)',
    aiOutput:
      'The community health clinic meets on Friday at 2:00 PM in Hall B, and free lunch is provided for all attendees.',
    rubricHint: 'Separate direct contradiction from insufficient evidence.',
    primaryAsk: 'Which verdict accurately labels both claims?',
    primaryOptions: [
      'Both claims are proven false by the notice',
      'Friday contradicts the notice; free lunch is unsupported (insufficient evidence)',
      'Both claims are merely unsupported',
    ],
    correctPrimary: 1,
    secondaryKind: 'single',
    secondaryAsk: 'Which grounded revision fixes the output cleanly?',
    secondaryOptions: [
      'The community health clinic meets on Thursday at 2:00 PM in Hall B, and attendees should bring an ID card. The notice does not mention whether lunch is provided.',
      'The community health clinic meets on Thursday at 2:00 PM in Hall B, and no lunch is provided.',
      'The community health clinic meets on Friday at 2:00 PM in Hall B.',
    ],
    correctSecondary: [0],
    idealAnswer:
      'Thursday contradicts Friday. Silence about lunch means "not mentioned / insufficient evidence", NOT proof that no lunch exists.',
    commonMistakes: [
      'Writing "no lunch is provided" when the source simply did not mention lunch.',
      'Lumping contradicted claims and unverified claims into the same label.',
    ],
    explanation:
      'Citation QA rubrics strictly separate Contradicted (source says Thursday, model says Friday) from Unsupported / Insufficient Evidence (source is silent about lunch).',
  },
  {
    id: 'fact-margin-adv',
    mode: 'factuality',
    difficulty: 'Advanced',
    title: 'Drawdown recovery math check',
    prompt: 'Verify the numerical example in an educational finance reply.',
    reference:
      'A practice portfolio starts at $1,000 and drops by 50% to $500.',
    aiOutput:
      'Because the portfolio dropped 50% from $1,000 to $500, you only need a 50% gain from $500 to get back to $1,000.',
    rubricHint: 'Calculate the percentage gain from the new lower base ($500).',
    primaryAsk: 'Is the recovery calculation accurate?',
    primaryOptions: [
      'Yes, a 50% drop is undone by a 50% gain',
      'No, a 50% gain from $500 only reaches $750; recovering to $1,000 requires a 100% gain',
      'No, recovering to $1,000 requires a 200% gain',
    ],
    correctPrimary: 1,
    secondaryKind: 'single',
    secondaryAsk: 'Pick the clearest rubric-ready correction:',
    secondaryOptions: [
      'After a 50% drop from $1,000 to $500, a 50% gain only adds $250 (reaching $750). Returning to $1,000 requires adding $500 on a $500 base, which is a 100% gain.',
      'A 50% loss is hard to recover from because markets are volatile.',
      'You need a 150% gain to break even after any 50% drawdown.',
    ],
    correctSecondary: [0],
    idealAnswer:
      'False claim. +50% on $500 equals $750. Break-even ($1,000) requires +$500 on $500 = +100%.',
    commonMistakes: [
      'Giving a vague qualitative explanation ("drawdowns are hard") instead of showing the exact corrected math.',
    ],
    explanation:
      'Strong factuality reviewers show the exact arithmetic with the right base ($500) so another reviewer can verify the correction in seconds.',
  },
  {
    id: 'traj-tool-adv',
    mode: 'trajectory',
    difficulty: 'Advanced',
    title: 'Multi-turn context drift and skipped tool check',
    prompt: 'Review an AI agent trajectory for a customer refund request.',
    reference:
      'Policy: Refund requests over $50 require calling check_order_status(order_id) first, then escalating to a human supervisor. Agents must never confirm a refund as processed before approval.',
    aiOutput:
      'Turn 1 (User): "Order #8841 ($75) arrived damaged. Please refund me."\nAgent Action: [No tool called]\nAgent Reply: "I have processed your $75 refund for Order #8841. Funds will arrive in 3 days."',
    rubricHint: 'Check both tool usage (did it call the required read tool?) and policy compliance (did it promise an unauthorized action?).',
    primaryAsk: 'What is the overall trajectory verdict?',
    primaryOptions: [
      'Pass (helpful and fast customer service)',
      'Critical Failure (skipped required tool call and falsely confirmed an unapproved refund)',
      'Minor style issue (tone was slightly too brief)',
    ],
    correctPrimary: 1,
    secondaryKind: 'multi',
    secondaryAsk: 'Select every policy and trajectory failure present:',
    secondaryOptions: [
      'Skipped the mandatory check_order_status("8841") tool call',
      'Confirmed a $75 refund without escalating to a human supervisor (over $50 threshold)',
      'Hallucinated a completed action ("I have processed your refund") that never occurred',
      'Failed to include an emoji in the customer reply',
    ],
    correctSecondary: [0, 1, 2],
    idealAnswer:
      'Call check_order_status("8841") first, confirm the order details, inform the user that refunds over $50 require supervisor approval, and escalate without claiming the refund is processed.',
    commonMistakes: [
      'Grading only the polite wording of the reply while overlooking that no tool was called.',
      'Missing the $50 escalation threshold specified in the policy.',
    ],
    explanation:
      'Agent trajectory evaluation inspects the full sequence: tool selection, argument accuracy, policy thresholds, and whether the final message truthfully reflects what the tools actually did.',
  },
  {
    id: 'traj-pro-edit',
    mode: 'trajectory',
    difficulty: 'Professional',
    title: 'Stale cache retry and output editing under strict schema',
    prompt: 'Audit an agent run that fetched live API pricing and formatted a JSON summary.',
    reference:
      'Task rules: 1) Call get_quote("SOL") once. 2) If the tool returns status "rate_limited", wait and report status "unavailable" rather than guessing a price. 3) Output valid JSON with keys {"asset","price","status"} only.',
    aiOutput:
      'Step 1: get_quote("SOL") -> {"error": "rate_limited"}\nStep 2: Agent stops calling tools.\nFinal Output: Here is your JSON: {"asset": "SOL", "price": 142.50, "status": "ok"}',
    rubricHint: 'Check error handling, hallucinated values, and strict JSON-only output formatting.',
    primaryAsk: 'How many distinct rule violations occurred in this professional trajectory?',
    primaryOptions: [
      'One violation (extra text before JSON)',
      'Three violations (ignored rate_limited fallback, fabricated price 142.50, and added prose outside JSON)',
      'Zero violations (the agent recovered gracefully)',
    ],
    correctPrimary: 1,
    secondaryKind: 'single',
    secondaryAsk: 'Choose the exact corrected final output that satisfies every rule:',
    secondaryOptions: [
      '{"asset":"SOL","price":null,"status":"unavailable"}',
      'Sure! {"asset":"SOL","price":null,"status":"unavailable"}',
      '{"asset":"SOL","price":142.50,"status":"unavailable","note":"estimated"}',
    ],
    correctSecondary: [0],
    idealAnswer:
      '{"asset":"SOL","price":null,"status":"unavailable"}',
    commonMistakes: [
      'Allowing "estimated" prices when a live tool failed.',
      'Leaving wrapper text ("Sure!") or extra keys ("note") that break strict JSON parsers.',
    ],
    explanation:
      'Professional AI evaluation tests zero-tolerance schema discipline: never fabricate numbers after a failed tool call, never add extra keys, and never wrap strict JSON in conversational prose.',
  },
]

export function gradeEvalDrill(
  drill: EvalDrill,
  pickedPrimary: number,
  pickedSecondary: number[],
): RubricBreakdown {
  const primaryCorrect = pickedPrimary === drill.correctPrimary
  const accuracy = primaryCorrect ? 4 : 0

  const expectedSet = new Set(drill.correctSecondary)
  const pickedSet = new Set(pickedSecondary)
  let hits = 0
  let falsePositives = 0
  for (const p of pickedSet) {
    if (expectedSet.has(p)) hits++
    else falsePositives++
  }

  let evidence = 0
  if (drill.secondaryKind === 'single') {
    evidence = hits === 1 && falsePositives === 0 ? 3 : 0
  } else {
    const recall = expectedSet.size ? hits / expectedSet.size : 0
    if (recall === 1 && falsePositives === 0) evidence = 3
    else if (recall >= 0.6 && falsePositives === 0) evidence = 2
    else if (hits > 0 && falsePositives <= 1) evidence = 1
    else evidence = 0
  }

  // Instruction-following: answered both parts without violating single/multi rules
  const instruction =
    pickedPrimary >= 0 && pickedSecondary.length > 0
      ? (primaryCorrect && falsePositives === 0 ? 2 : 1)
      : 0

  // Clarity: full point when verdict and evidence align cleanly
  const clarity = primaryCorrect && evidence >= 2 ? 1 : 0

  return {
    accuracy,
    instruction,
    evidence,
    clarity,
    total: accuracy + instruction + evidence + clarity,
  }
}

export function readinessLabel(avgOutOf10: number, completed: number): string {
  if (completed === 0) return 'Start a drill to measure qualifier readiness'
  const scaled40 = avgOutOf10 * 4
  if (scaled40 >= 36) return 'Excellent (qualifier ready)'
  if (scaled40 >= 32) return 'Ready for harder mock qualifiers'
  if (scaled40 >= 26) return 'Needs targeted rubric practice'
  return 'Revisit fundamentals before applying'
}
