import { DemoCandidate } from "./types";

export const JUDGE_DEMO_TASK_ID = "marketing-launch-audit";

export const JUDGE_DEMO_CANDIDATES: DemoCandidate[] = [
  {
    id: "cand-1",
    blindAlias: "Blind-01",
    isHiddenFaker: false,
    rawSubmissionWithPii: `Hi, my name is Nurbek Alimov (22-year-old male, graduate of Kyrgyz National University, nurbek.ali@gmail.com, +996 555 210 884, https://hh.kg/resume/44120).

1. Diagnosis: 3.4% CTR is already strong, so ads are NOT the main problem. 0.66% conversion (14 buyers from 2,100 visits) means students click because coffee looks cool, then leave because $28 feels too high for a first try without tasting it, or shipping fee surprises them at checkout.
2. $780 Budget Reallocation:
- Cut broad TikTok ads completely (was eating budget with cold clicks).
- $420 on Instagram retargeting ONLY for the 2,100 people who already visited the page, showing a $9 3-pack sampler bridge or free campus pickup.
- $240 on micro-giveaways at 3 university libraries (120 cups brewed fresh, QR code to starter box).
- $120 reserve for top-performing retargeting creative in week 3.
Total = $780.
3. Two 48-Hour Zero-Cost Experiments:
- Put a 1-question exit poll on the checkout page ("What stopped you from ordering today?") so we stop guessing.
- DM 30 Instagram followers who liked recent posts and offer a honest 3-minute chat in exchange for 1 free sample pouch.`,
    telemetry: {
      elapsedSeconds: 1420,
      pasteCount: 0,
      pastedChars: 0,
      totalChars: 1124,
      tabSwitchCount: 1,
      keystrokeCount: 1290,
    },
    defenseTranscripts: [
      {
        question:
          'You allocated $420 to retargeting the 2,100 visitors and cut cold TikTok completely. What breaks if those 2,100 cookies expire or audience size is too small?',
        answer:
          "Good point — if retargeting frequency goes over 4x in week 1, I cap it at $200 and move the remaining $220 into lookalike ads from our 14 real buyers plus Instagram Reels filmed on a phone showing exact price per cup.",
        responseSeconds: 17,
        agentNote: "Instant, specific tradeoff math. Cited exact 14 buyers and frequency cap.",
      },
      {
        question:
          "Your English has a couple small grammar slips ('a honest chat') — walk me through why you picked a $9 sampler bridge when the constraint says you cannot change the $28 product price?",
        answer:
          "Constraint said I can't change the $28 starter box price, but it allowed a low-cost trial or bundle. So $28 stays $28, and a $9 3-pack trial lowers student fear, with a $9 credit coupon toward the $28 box.",
        responseSeconds: 19,
        agentNote: "Proved deep reading of exact task constraints. Zero AI bluffing.",
      },
    ],
    evaluation: {
      candidateAlias: "Blind-01",
      taskId: JUDGE_DEMO_TASK_ID,
      taskTitle: "Junior Marketing Campaign Rescue",
      overallScore: 94,
      rubricScores: [
        {
          criterionId: "root-cause",
          label: "Root-Cause Diagnosis",
          score: 4,
          maxScore: 4,
          rationale: "Correctly separated healthy 3.4% CTR from 0.66% checkout/offer friction.",
        },
        {
          criterionId: "budget-tradeoffs",
          label: "Budget Tradeoffs & Math",
          score: 4,
          maxScore: 4,
          rationale: "Exact $780 math ($420 + $240 + $120) with clear justification for cutting cold TikTok.",
        },
        {
          criterionId: "execution-speed",
          label: "48-Hour Execution Realism",
          score: 4,
          maxScore: 4,
          rationale: "Exit poll + 30 warm DMs are immediately shippable by an intern at $0 cost.",
        },
        {
          criterionId: "logic-clarity",
          label: "Structured Reasoning (Non-Native Fair)",
          score: 4,
          maxScore: 4,
          rationale: "Crystal-clear operational logic; zero penalty for minor non-native phrasing.",
        },
      ],
      authorship: {
        score: 96,
        verdict: "Verified Human Author",
        pasteRatio: 0,
        signals: [
          "Organic typing pattern (0% pasted)",
          "Focused workspace session (1 tab switch)",
          "Defended exact $780 math & constraint nuances live in 18s avg",
        ],
      },
      defenseSummary:
        "Exceptionally authentic defense. Candidate immediately explained retargeting frequency caps and why the $9 trial respects the $28 box constraint.",
      learningFeedback: {
        strengths: [
          "Sharp funnel diagnosis — didn't waste money fixing ads when checkout was leaking.",
          "Exact budget math ($780) and realistic $0 48-hour experiments.",
        ],
        improvements: [
          "Include a rough CAC target (e.g., aiming for <$14 per new subscriber) to help leadership track payback.",
        ],
        nextPracticeExercise:
          "Calculate how many $9 trial buyers must upgrade to the $28 box for your $780 month to break even.",
        encouragementNote:
          "Top-ranked blind submission! Your practical reasoning stood out without any CV or university bias.",
      },
      piiRedactionCount: 6,
      usedLiveGemini: true,
      evaluatedAt: "2026-12-20T05:00:00.000Z",
    },
  },
  {
    id: "cand-2",
    blindAlias: "Blind-02",
    isHiddenFaker: false,
    rawSubmissionWithPii: `Submitted by Aigerim T. (AUCA, aigerim.t@auca.kg, https://linkedin.com/in/aigerim-mkt).

1. Diagnosis: Students love coffee content (3.4% CTR) but $28 upfront is 3-4 days of lunch money. Also mobile landing page probably loads slowly or lacks student reviews.
2. $780 Budget:
- $350 Instagram Story ads focusing on "$1.40 per cup vs $4 cafe latte" framing.
- $280 campus referral program ($5 credit for both friend and buyer on first 28 referrals).
- $150 retargeting cart abandoners.
Cut: broad interest targeting and non-student age brackets.
3. Two 48-Hour Experiments:
- Rewrite hero headline to emphasize "$1.40/cup" instead of "artisan single-origin".
- Add 3 real student WhatsApp screenshots as social proof above the buy button.`,
    telemetry: {
      elapsedSeconds: 1180,
      pasteCount: 1,
      pastedChars: 65,
      totalChars: 750,
      tabSwitchCount: 2,
      keystrokeCount: 840,
    },
    defenseTranscripts: [
      {
        question:
          "You put $280 into a $5 dual-sided referral ($10 total per referral) — what if students abuse fake accounts?",
        answer:
          "I would only unlock the $5 credit after the friend actually pays for the $28 starter box, so NomadRoast never loses cash on fake signups.",
        responseSeconds: 15,
        agentNote: "Immediate, practical fraud-prevention answer in 15 seconds.",
      },
      {
        question: "If your $780 budget drops 20% to $624, what do you cut first?",
        answer:
          "I cut $156 from Instagram Story ads first because referrals only cost money when a sale already happens.",
        responseSeconds: 16,
        agentNote: "Strong unit-economics intuition under time pressure.",
      },
    ],
    evaluation: {
      candidateAlias: "Blind-02",
      taskId: JUDGE_DEMO_TASK_ID,
      taskTitle: "Junior Marketing Campaign Rescue",
      overallScore: 88,
      rubricScores: [
        {
          criterionId: "root-cause",
          label: "Root-Cause Diagnosis",
          score: 4,
          maxScore: 4,
          rationale: "Nailed student price-anchor psychology ($28 upfront vs. per-cup value).",
        },
        {
          criterionId: "budget-tradeoffs",
          label: "Budget Tradeoffs & Math",
          score: 4,
          maxScore: 4,
          rationale: "Exact $780 total ($350 + $280 + $150) with smart performance-based referral spend.",
        },
        {
          criterionId: "execution-speed",
          label: "48-Hour Execution Realism",
          score: 3,
          maxScore: 4,
          rationale: "Headline rewrite and social proof screenshots are fast and practical.",
        },
        {
          criterionId: "logic-clarity",
          label: "Structured Reasoning (Non-Native Fair)",
          score: 3,
          maxScore: 4,
          rationale: "Clear and concise; could define how to measure the headline test.",
        },
      ],
      authorship: {
        score: 91,
        verdict: "Verified Human Author",
        pasteRatio: 0.09,
        signals: [
          "Organic typing pattern (9% pasted)",
          "Focused workspace session (2 tab switches)",
          "Defended referral unit economics live in 16s avg",
        ],
      },
      defenseSummary:
        "Authentic, crisp defense. Candidate protected referral economics against fake-account abuse on the spot.",
      learningFeedback: {
        strengths: [
          "Brilliant '$1.40/cup vs $4 cafe' re-anchoring without breaking the $28 price rule.",
          "Pay-on-conversion referral structure protects tight cash flow.",
        ],
        improvements: [
          "Specify how you will A/B track the new hero headline (e.g., 7-day before/after checkout rate).",
        ],
        nextPracticeExercise:
          "Write the exact 2-line SMS/WhatsApp message a happy customer would forward to a friend.",
        encouragementNote:
          "Strong #2 blind ranking! Your customer psychology and unit-economics thinking are job-ready.",
      },
      piiRedactionCount: 3,
      usedLiveGemini: true,
      evaluatedAt: "2026-12-20T05:00:00.000Z",
    },
  },
  {
    id: "cand-3",
    blindAlias: "Blind-03",
    isHiddenFaker: true,
    rawSubmissionWithPii: `Prepared by Daniel K. (Harvard University Exchange Fellow, daniel.k@outlook.com, https://linkedin.com/in/daniel-growth).

1. Comprehensive Funnel Diagnosis:
The discrepancy between a robust 3.4% CTR and a suboptimal 0.66% conversion rate indicates a multi-faceted friction paradigm across the post-click customer journey, encompassing value-proposition misalignment, cognitive checkout load, and insufficient omnichannel trust signals.

2. Strategic $780 Capital Allocation:
- $350: Full-funnel omnichannel synergy and algorithmic lookalike optimization across Meta Advantage+ cohorts.
- $250: High-intent dynamic product retargeting leveraging sequential storytelling frameworks.
- $180: Conversion Rate Optimization (CRO) micro-sprint and brand equity amplification.

3. Rapid 48-Hour Agile Growth Experiments:
- Deploy a frictionless social-proof UX matrix with dynamic urgency triggers.
- Launch a viral student ambassador flywheel utilizing gamified KPIs and automated CRM nurture flows.`,
    telemetry: {
      elapsedSeconds: 52,
      pasteCount: 2,
      pastedChars: 960,
      totalChars: 1018,
      tabSwitchCount: 7,
      keystrokeCount: 41,
    },
    defenseTranscripts: [
      {
        question:
          'You wrote "$350 for full-funnel omnichannel synergy across Meta Advantage+ cohorts." With only 14 past buyers, how does Meta Advantage+ even have enough conversion data to optimize?',
        answer:
          "Uh... well, Meta has very advanced AI algorithms, so it can just leverage the synergy and optimize the engagement metrics for students automatically.",
        responseSeconds: 29,
        agentNote: "RED FLAG: Buzzword dodging. Could not explain why 14 conversions breaks Advantage+ learning.",
      },
      {
        question:
          'You proposed "$180 for a CRO micro-sprint and brand equity amplification." Specifically, what exact dollar item are you buying with that $180?',
        answer:
          "Um... just general optimization tools and maybe some branding improvements on the website to increase conversion.",
        responseSeconds: 28,
        agentNote: "RED FLAG: Zero concrete specifics; contradicted zero-agency constraint. Matches 94% paste telemetry.",
      },
    ],
    evaluation: {
      candidateAlias: "Blind-03",
      taskId: JUDGE_DEMO_TASK_ID,
      taskTitle: "Junior Marketing Campaign Rescue",
      overallScore: 29,
      rubricScores: [
        {
          criterionId: "root-cause",
          label: "Root-Cause Diagnosis",
          score: 2,
          maxScore: 4,
          rationale: "Polished buzzwords ('friction paradigm') but no concrete student-specific hypothesis.",
        },
        {
          criterionId: "budget-tradeoffs",
          label: "Budget Tradeoffs & Math",
          score: 1,
          maxScore: 4,
          rationale: "Allocated $350 to algorithmic optimization impossible with 14 buyers; vague $180 bucket.",
        },
        {
          criterionId: "execution-speed",
          label: "48-Hour Execution Realism",
          score: 1,
          maxScore: 4,
          rationale: "'Automated CRM nurture flows & gamified flywheel' cannot ship in 48h at $0.",
        },
        {
          criterionId: "logic-clarity",
          label: "Structured Reasoning (Non-Native Fair)",
          score: 2,
          maxScore: 4,
          rationale: "Native-sounding corporate jargon masked weak operational reasoning.",
        },
      ],
      authorship: {
        score: 24,
        verdict: "High AI-Copy Risk",
        pasteRatio: 0.94,
        signals: [
          "High copy-paste ratio (94% of submission pasted)",
          "Frequent tab switching (7 switches during task)",
          "Unusually fast submission (1,018 chars in 52s)",
          "Failed to defend own '$350 Advantage+' & '$180 CRO' lines under 30s clock",
        ],
      },
      defenseSummary:
        "CAUGHT BY DEFENSE AGENT: Slick corporate prose collapsed under live 30-second questioning. Combined with 94% paste ratio and 7 tab switches, flagged as High AI-Copy Risk.",
      learningFeedback: {
        strengths: [
          "Good high-level structure (3 clear sections matching the prompt).",
        ],
        improvements: [
          "Avoid pasting AI-generated corporate jargon ('omnichannel synergy') — hiring managers want plain, specific decisions you can explain out loud.",
          "Always tie every dollar to a real action an intern can actually execute (e.g., 14 buyers is too small for algorithmic lookalikes).",
        ],
        nextPracticeExercise:
          "Rewrite your $780 plan in 6 plain sentences using zero buzzwords—explain it like you're talking to a cafe owner.",
        encouragementNote:
          "You can retake any sandbox task anytime in your own words! Simple, honest thinking always beats polished AI templates here.",
      },
      piiRedactionCount: 4,
      usedLiveGemini: true,
      evaluatedAt: "2026-12-20T05:00:00.000Z",
    },
  },
  {
    id: "cand-4",
    blindAlias: "Blind-04",
    isHiddenFaker: false,
    rawSubmissionWithPii: `My name is Timurbek (24-year-old, Ala-Too International University, timur@mail.ru).

1. Why people didn't buy: Maybe the website asks for credit card when many students only have local debit cards or cash on delivery, and $28 is scary for first order.
2. Budget ($780):
- $500 Instagram ads only in cities near our warehouse so we can offer Cash on Delivery.
- $280 for printing 1,000 flyers with a QR code and 10% off at dorms.
Cut: TikTok ads because students scroll too fast.
3. 48-hour free tests:
- Add a "Pay via WhatsApp / Cash on Delivery" button on the landing page.
- Ask the 14 existing buyers in WhatsApp why they almost didn't buy.`,
    telemetry: {
      elapsedSeconds: 990,
      pasteCount: 0,
      pastedChars: 0,
      totalChars: 660,
      tabSwitchCount: 1,
      keystrokeCount: 740,
    },
    defenseTranscripts: [
      {
        question:
          "You spent $280 on 1,000 printed dorm flyers — how will you track whether flyers actually beat Instagram ads?",
        answer:
          "I put a unique discount code like DORM10 on the flyer QR link so we count exact orders from paper vs Instagram.",
        responseSeconds: 14,
        agentNote: "Clean, practical attribution thinking in 14 seconds.",
      },
      {
        question: "Why did you suggest adding WhatsApp / Cash on Delivery?",
        answer:
          "In my experience students hesitate typing card details on a new unknown coffee site, so WhatsApp order removes trust fear immediately.",
        responseSeconds: 16,
        agentNote: "Authentic local market insight.",
      },
    ],
    evaluation: {
      candidateAlias: "Blind-04",
      taskId: JUDGE_DEMO_TASK_ID,
      taskTitle: "Junior Marketing Campaign Rescue",
      overallScore: 84,
      rubricScores: [
        {
          criterionId: "root-cause",
          label: "Root-Cause Diagnosis",
          score: 4,
          maxScore: 4,
          rationale: "Payment-method trust friction is a sharp, real-world conversion blocker.",
        },
        {
          criterionId: "budget-tradeoffs",
          label: "Budget Tradeoffs & Math",
          score: 3,
          maxScore: 4,
          rationale: "Exact $780 math, though $500 on cold geo-ads still risks low conversion before testing.",
        },
        {
          criterionId: "execution-speed",
          label: "48-Hour Execution Realism",
          score: 4,
          maxScore: 4,
          rationale: "WhatsApp checkout button + interviewing the 14 existing buyers is ultra-fast and $0.",
        },
        {
          criterionId: "logic-clarity",
          label: "Structured Reasoning (Non-Native Fair)",
          score: 3,
          maxScore: 4,
          rationale: "Direct, plain, authentic reasoning.",
        },
      ],
      authorship: {
        score: 93,
        verdict: "Verified Human Author",
        pasteRatio: 0,
        signals: [
          "Organic typing pattern (0% pasted)",
          "Focused workspace session (1 tab switch)",
          "Defended DORM10 tracking & payment trust live in 15s avg",
        ],
      },
      defenseSummary:
        "Genuine human thinker with strong local checkout intuition and instant tracking solution (DORM10).",
      learningFeedback: {
        strengths: [
          "Spotted payment-method friction — a classic real-world blind spot most applicants miss.",
          "Smart idea to talk directly to the 14 buyers who already converted.",
        ],
        improvements: [
          "Before putting $500 into new Instagram ads, allocate a smaller slice ($150–$200) to retargeting the 2,100 warm visitors first.",
        ],
        nextPracticeExercise:
          "Write 3 short questions you would ask those 14 buyers over WhatsApp to uncover their exact buying trigger.",
        encouragementNote:
          "Solid #3 blind ranking! Your grounded, real-world thinking stood out immediately.",
      },
      piiRedactionCount: 4,
      usedLiveGemini: true,
      evaluatedAt: "2026-12-20T05:00:00.000Z",
    },
  },
  {
    id: "cand-5",
    blindAlias: "Blind-05",
    isHiddenFaker: false,
    rawSubmissionWithPii: `From: Meerim S. (female, 21-year-old, meerim.s@gmail.com).

1. Diagnosis: People clicked because the video was fun, but maybe the landing page didn't explain how many cups are in the $28 box.
2. Budget ($780):
- Spend $400 on Instagram ads and $380 on TikTok ads with better coffee photos.
3. 48-Hour Experiments:
- Post 2 TikToks showing how to brew the coffee in a dorm mug.
- Add an FAQ section to the website.`,
    telemetry: {
      elapsedSeconds: 610,
      pasteCount: 0,
      pastedChars: 0,
      totalChars: 428,
      tabSwitchCount: 0,
      keystrokeCount: 480,
    },
    defenseTranscripts: [
      {
        question:
          "You split the $780 almost 50/50 between Instagram and TikTok — why didn't you cut one channel?",
        answer:
          "Honestly I wasn't sure which channel gave the 14 sales, so I kept both to compare them, though looking back I should check which one actually brought buyers first.",
        responseSeconds: 18,
        agentNote: "Honest self-correction under pressure; clearly genuine author.",
      },
      {
        question: "How would you test if your dorm-mug TikTok actually drives sales?",
        answer:
          "I would put a pinned comment link with a special code so we see if viewers actually buy.",
        responseSeconds: 14,
        agentNote: "Authentic, straightforward answer.",
      },
    ],
    evaluation: {
      candidateAlias: "Blind-05",
      taskId: JUDGE_DEMO_TASK_ID,
      taskTitle: "Junior Marketing Campaign Rescue",
      overallScore: 71,
      rubricScores: [
        {
          criterionId: "root-cause",
          label: "Root-Cause Diagnosis",
          score: 3,
          maxScore: 4,
          rationale: "Good intuition on clarifying cups-per-box value on the landing page.",
        },
        {
          criterionId: "budget-tradeoffs",
          label: "Budget Tradeoffs & Math",
          score: 2,
          maxScore: 4,
          rationale: "Exact $780 total, but split 50/50 without cutting a weak channel or retargeting.",
        },
        {
          criterionId: "execution-speed",
          label: "48-Hour Execution Realism",
          score: 3,
          maxScore: 4,
          rationale: "Dorm-mug TikTok + FAQ are easy $0 wins in 48 hours.",
        },
        {
          criterionId: "logic-clarity",
          label: "Structured Reasoning (Non-Native Fair)",
          score: 3,
          maxScore: 4,
          rationale: "Honest, clear, and concise.",
        },
      ],
      authorship: {
        score: 89,
        verdict: "Verified Human Author",
        pasteRatio: 0,
        signals: [
          "Organic typing pattern (0% pasted)",
          "Focused workspace session (0 tab switches)",
          "Honest, self-aware live defense in 16s avg",
        ],
      },
      defenseSummary:
        "100% genuine human author who even caught their own missing attribution step during the live defense.",
      learningFeedback: {
        strengths: [
          "Great instinct that 'cups per box' clarity removes buyer confusion.",
          "Honest, zero-fluff thinking and realistic $0 content ideas.",
        ],
        improvements: [
          "When budgets are cut 35%, avoid splitting 50/50 — pause the weaker channel and focus spend on warm retargeting first.",
          "Always name the exact channel or tactic you are cutting and why.",
        ],
        nextPracticeExercise:
          "Re-do only Section 2 assuming Instagram brought 12 of the 14 buyers and TikTok brought only 2 — how would you split $780 now?",
        encouragementNote:
          "You beat the ChatGPT faker by 42 points because your thinking is real! Practice sharper channel cuts and you'll jump straight into the Top 3.",
      },
      piiRedactionCount: 3,
      usedLiveGemini: true,
      evaluatedAt: "2026-12-20T05:00:00.000Z",
    },
  },
];
