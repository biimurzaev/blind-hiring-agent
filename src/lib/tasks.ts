import { SandboxTask } from "./types";

export const SANDBOX_TASKS: SandboxTask[] = [
  {
    id: "event-coordinator-crisis",
    title: "150-Person Summit Run-of-Show & Crisis Fix",
    role: "Event Coordinator",
    category: "Events",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "You are coordinating a fictional 150-person Saturday tech & youth meetup ('Bishkek Builders Day') from 10:00 AM to 4:00 PM. At 8:30 AM (90 minutes before doors open), three things break at once: (1) The keynote speaker's flight is delayed by 2 hours, (2) The caterer forgot vegetarian lunch boxes for 35 guests, and (3) The venue projector HDMI cable is dead.",
    constraints: [
      "You have 2 student volunteers and a $120 petty-cash emergency budget.",
      "Doors MUST still open on time at 10:00 AM — you cannot cancel or postpone the event.",
      "Attendees paid $15/ticket and expect a smooth, welcoming experience.",
    ],
    deliverablePrompt:
      "Write your 3-part action plan: (1) Exact timeline reshuffle for 10:00 AM–1:00 PM so guests never feel awkward downtime, (2) How you assign your 2 volunteers and $120 cash in the next 60 minutes, and (3) The short, calm announcement you make to attendees at 10:05 AM.",
    starterTemplate: `1. Reshuffled 10:00 AM–1:00 PM Schedule:
- 

2. Volunteer Assignments & $120 Emergency Spend:
- Volunteer 1:
- Volunteer 2:
- Cash breakdown:

3. 10:05 AM Calm Opening Announcement:
- `,
    rubric: [
      {
        id: "schedule-rescue",
        label: "Schedule & Flow Rescue",
        description: "Swaps sessions or adds structured networking so doors open smoothly at 10:00 AM.",
        maxScore: 4,
      },
      {
        id: "resource-delegation",
        label: "Delegation & $120 Budget Math",
        description: "Gives each volunteer a clear, realistic errand (HDMI + veg food) within $120.",
        maxScore: 4,
      },
      {
        id: "guest-communication",
        label: "Calm Guest Communication",
        description: "Keeps attendees energized and informed without panic or blaming vendors.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Clear real-world event instincts regardless of native English polish.",
        maxScore: 4,
      },
    ],
  },
  {
    id: "social-media-manager-sprint",
    title: "7-Day Reels & Content Turnaround Plan",
    role: "Social Media Manager",
    category: "Social Media",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "You are hired remotely by 'Ala-Too Roasters', a fictional neighborhood coffee & pastry shop with 1,800 Instagram followers. Their last 15 posts were polished menu photos that averaged only 180 views and 9 likes. The owner wants more weekend foot traffic from local students and remote workers.",
    constraints: [
      "$0 ad budget and $0 for hiring models or studios — filmed only on a staff member's smartphone.",
      "Baristas can only spare 20 minutes twice a week to help you film.",
      "Goal is real store visits & saves/shares — not fake giveaway followers.",
    ],
    deliverablePrompt:
      "Create a practical mini-plan: (1) Diagnose why the last 15 menu photos flopped, (2) Pitch 3 specific Reel/TikTok concepts with the exact first-3-second hook and filming time (under 20 min each), and (3) Write 1 ready-to-post caption + local call-to-action that drives weekend visits.",
    starterTemplate: `1. Why the Last 15 Posts Flopped:
- 

2. Three Smartphone Reel Concepts (Hook + What We Film in <20 min):
- Reel 1:
- Reel 2:
- Reel 3:

3. Ready-to-Post Caption + Weekend Foot-Traffic CTA:
- `,
    rubric: [
      {
        id: "content-diagnosis",
        label: "Audience & Retention Diagnosis",
        description: "Spots why static menu ads fail in short-form feeds and what locals actually watch.",
        maxScore: 4,
      },
      {
        id: "hooks-and-feasibility",
        label: "Strong 3-Second Hooks & 20-Min Realism",
        description: "Concrete, scroll-stopping hooks that a busy barista can actually film on a phone.",
        maxScore: 4,
      },
      {
        id: "offline-conversion",
        label: "Real Foot-Traffic Conversion",
        description: "Uses smart local triggers (secret menu word, study-table offer, friend tag) instead of vanity likes.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Sharp creative instincts regardless of native English fluency.",
        maxScore: 4,
      },
    ],
  },
  {
    id: "podcast-video-editor-brief",
    title: "60-Min Podcast → 3 Viral Clips Blueprint",
    role: "Podcast Video Editor",
    category: "Video / Podcast",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "A remote founder sends you a raw 62-minute Zoom/Riverside video interview with a startup guest. Raw issues: (A) The guest's mic has a slight room echo and 12 'um/uh' pauses per minute, (B) The host's camera froze for 40 seconds during the best story at minute 34:10, and (C) The founder wants 1 polished YouTube episode + 3 vertical 45-second Shorts/Reels delivered within 24 hours.",
    constraints: [
      "You cannot re-record the interview.",
      "Each vertical clip must hook viewers in the first 2 seconds without misleading clickbait.",
      "You must keep turnaround repeatable for 2 episodes every week without burning out.",
    ],
    deliverablePrompt:
      "Write your editing & workflow plan: (1) Exactly how you fix the room echo, filler words, and the 40-second frozen host camera at 34:10, (2) Your 3-point checklist for picking which 45-second moments become vertical clips (plus pacing/caption style), and (3) Your repeatable 24-hour file & review workflow with the remote founder.",
    starterTemplate: `1. Fixing Audio Echo, Filler Words & 40s Frozen Camera (34:10):
- 

2. How I Pick & Edit the 3 Vertical Clips (Hook, Pacing, Captions):
- 

3. Repeatable 24-Hour Remote Delivery & Feedback Workflow:
- `,
    rubric: [
      {
        id: "technical-problem-solving",
        label: "Audio & Frozen-Cam Rescue",
        description: "Gives practical editor fixes (voice isolation/EQ, punch-in/B-roll/guest full-screen during freeze).",
        maxScore: 4,
      },
      {
        id: "short-form-retention",
        label: "Short-Form Hook & Pacing Craft",
        description: "Knows how to cut straight into tension/payoff, use clean captions, and avoid dead air.",
        maxScore: 4,
      },
      {
        id: "remote-workflow",
        label: "24-Hour Remote Reliability",
        description: "Clear file naming, timestamped review links (e.g., Frame.io/Drive), and realistic revision boundaries.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Practical editor judgment regardless of native English fluency.",
        maxScore: 4,
      },
    ],
  },
  {
    id: "event-brand-photographer-plan",
    title: "3-Hour Launch Event Shot List & Lighting Backup",
    role: "Event & Brand Photographer",
    category: "Photography",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "A local lifestyle brand hires you for a 3-hour evening product launch (6:00 PM–9:00 PM) at a dim loft with warm orange ceiling bulbs and one giant window that goes pitch-black after sunset at 6:45 PM. They need: 10 same-night vertical photos for Instagram Stories by 10:00 PM, plus 80 edited gallery photos within 48 hours for press and their website.",
    constraints: [
      "You are shooting solo with 1 camera body + 2 lenses + 1 on-camera flash (no assistant).",
      "The founder hates harsh direct flash shadows and blurry motion shots.",
      "You must deliver 10 edited vertical selects by 10:00 PM the SAME night.",
    ],
    deliverablePrompt:
      "Outline your shoot & delivery plan: (1) Your lighting & camera strategy when sunset hits at 6:45 PM (avoiding harsh flash & orange skin tones), (2) Your prioritized 6-category shot list so you never miss key PR/brand moments, and (3) Your exact 9:00 PM–10:00 PM same-night culling/export workflow.",
    starterTemplate: `1. Lighting & White-Balance Plan (6:00 PM Sunset → Dark Dim Loft):
- 

2. Prioritized 6-Category Shot List:
- 

3. Same-Night 10:00 PM Delivery Workflow (10 Vertical Selects):
- `,
    rubric: [
      {
        id: "lighting-control",
        label: "Low-Light & Color Control",
        description: "Handles mixed warm tungsten + bounce flash/diffusion/RAW white balance cleanly.",
        maxScore: 4,
      },
      {
        id: "shot-list-coverage",
        label: "Commercial Shot-List Discipline",
        description: "Covers hero product, venue before crowds, founder/guest candid reactions, and vertical crops.",
        maxScore: 4,
      },
      {
        id: "turnaround-workflow",
        label: "Same-Night Turnaround Realism",
        description: "Uses in-camera rating/star tagging, presets, or mobile transfer to reliably hit 10:00 PM.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Practical on-set judgment regardless of native English polish.",
        maxScore: 4,
      },
    ],
  },
  {
    id: "marketing-launch-audit",
    title: "Junior Marketing Campaign Rescue",
    role: "Marketing Intern",
    category: "Marketing",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "You are the marketing intern at 'NomadRoast', a fictional specialty coffee subscription box. Last month, your team spent $1,200 on Instagram and TikTok ads targeting university students. Click-through rate was 3.4% (good), landing page visits were 2,100, but only 14 people bought a $28 starter box (0.66% conversion). Your manager just told you next month's budget is cut by 35% to $780.",
    constraints: [
      "Budget is strictly capped at $780 for the next 30 days.",
      "You cannot change the $28 product price, though you may propose a low-cost trial or bundle.",
      "You have zero budget for hiring external influencers or video agencies.",
    ],
    deliverablePrompt:
      "Write a concise 3-part rescue plan: (1) Diagnose the top 2 likely reasons visitors clicked but didn't buy, (2) Reallocate the $780 budget with exact dollar amounts and justify what you cut, and (3) Propose 2 zero-cost experiments you can ship in 48 hours.",
    starterTemplate: `1. Diagnosis (Why clicks didn't convert):
- 
- 

2. $780 Budget Reallocation (Exact amounts + what I cut and why):
- 
- 

3. Two 48-Hour Zero-Cost Experiments:
- 
- `,
    rubric: [
      {
        id: "root-cause",
        label: "Root-Cause Diagnosis",
        description: "Separates traffic quality from landing-page/offer friction using the given funnel numbers.",
        maxScore: 4,
      },
      {
        id: "budget-tradeoffs",
        label: "Budget Tradeoffs & Math",
        description: "Allocates exactly $780 or less and clearly defends what gets cut.",
        maxScore: 4,
      },
      {
        id: "execution-speed",
        label: "48-Hour Execution Realism",
        description: "Proposes concrete, zero-cost experiments a real intern could ship without engineering or agencies.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Clear cause-and-effect thinking regardless of native English polish.",
        maxScore: 4,
      },
    ],
  },
  {
    id: "customer-crisis-response",
    title: "Customer Escalation & Refund Triage",
    role: "Customer Operations Intern",
    category: "Customer Support",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "You support 'SteppeDeliver', a fictional local parcel app. At 4:15 PM on Friday, a courier van broke down in heavy snow, delaying 18 orders. Three customers are furious: (A) A bakery whose perishable birthday cake is 2 hours late for a 6 PM party, (B) A VIP B2B store owner threatening to cancel their $900/month contract over 6 delayed boxes, and (C) An angry student posting publicly on Instagram about a $12 book delivery.",
    constraints: [
      "You have 1 backup motorbike courier who can only handle 1 urgent run before 6 PM.",
      "Your refund authority is capped at $50 total across all customers without manager sign-off (manager is unreachable until 7 PM).",
      "Never promise a delivery time you cannot guarantee in snow.",
    ],
    deliverablePrompt:
      "Write: (1) Your exact priority order for A, B, and C with clear reasoning, (2) How you assign the 1 backup courier and $50 refund cap, and (3) The exact short message you send to your #1 priority customer.",
    starterTemplate: `1. Priority Order (1st, 2nd, 3rd) & Why:
- 

2. Backup Courier & $50 Cap Allocation:
- 

3. Direct Message to #1 Priority Customer:
- `,
    rubric: [
      {
        id: "triage-logic",
        label: "Triage & Impact Prioritization",
        description: "Balances irreversible time-sensitivity (cake) vs. high LTV retention (B2B) vs. public PR.",
        maxScore: 4,
      },
      {
        id: "constraint-discipline",
        label: "Resource & Cap Discipline",
        description: "Respects the 1-courier limit and $50 refund ceiling without inventing impossible promises.",
        maxScore: 4,
      },
      {
        id: "empathy-clarity",
        label: "De-escalation & Ownership",
        description: "Drafts a calm, honest, action-first customer message with no corporate fluff.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Clear operational tradeoffs regardless of grammar perfection.",
        maxScore: 4,
      },
    ],
  },
  {
    id: "operations-spreadsheet-fix",
    title: "Operations Inventory & Leak Cleanup",
    role: "Operations Intern",
    category: "Operations",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "A fictional 4-person e-commerce shop ('SilkPack') tracks orders in a messy spreadsheet. Over 2 weeks, 9 orders were shipped twice ($410 lost), 14 orders had wrong phone numbers causing failed deliveries, and stock counts for their best-selling backpack went negative (-6 units) while still listed as 'In Stock' on Instagram.",
    constraints: [
      "The team uses free tools only (Google Sheets + WhatsApp/Telegram) — no paid ERP software.",
      "Staff have only 15 minutes per morning for order checks.",
      "Your process must prevent double-shipping even when two staff members edit orders on the same day.",
    ],
    deliverablePrompt:
      "Design a simple, foolproof workflow: (1) List the exact 5–7 columns your new Google Sheet needs, (2) Define the 3 daily guardrails that stop double-ships, bad phone numbers, and negative stock, and (3) Explain what happens in the 15-minute morning check.",
    starterTemplate: `1. New Google Sheet Columns (5-7 max):
- 

2. Three Guardrails (Double-ship, Phone errors, Negative stock):
- 

3. 15-Minute Morning Check Routine:
- `,
    rubric: [
      {
        id: "schema-simplicity",
        label: "Sheet Design Simplicity",
        description: "Uses minimal, unambiguous status/ID columns instead of bloated tracking fields.",
        maxScore: 4,
      },
      {
        id: "failure-prevention",
        label: "Failure-Mode Prevention",
        description: "Directly solves all 3 leaks (double-shipping, bad phone validation, stock threshold).",
        maxScore: 4,
      },
      {
        id: "human-adoption",
        label: "15-Minute Team Feasibility",
        description: "Realistic for a 4-person team using free tools without constant manual babysitting.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Clear process flow regardless of native English fluency.",
        maxScore: 4,
      },
    ],
  },
  {
    id: "junior-analyst-brief",
    title: "Junior Data Analyst Executive Brief",
    role: "Junior Business Analyst",
    category: "Analytics",
    durationMinutes: 35,
    difficulty: "Junior",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "You analyze 'EduPass', a fictional online exam-prep app. Monthly active users grew 40% in October (from 5,000 to 7,000) after launching a free referral campaign. However, weekly revenue stayed flat at $4,200, support tickets doubled, and 7-day retention dropped from 38% to 21%.",
    constraints: [
      "The founder wants to celebrate the 40% user growth and double referral spending next week.",
      "You have 1 page max to convince them what is really happening and what 3 metrics to inspect first.",
    ],
    deliverablePrompt:
      "Write a crisp executive brief: (1) Your blunt 2-sentence headline verdict on whether to double referral spend, (2) The 3 specific cohort/funnel slices you would pull first to prove what's broken, and (3) One concrete fix to test before spending another dollar.",
    starterTemplate: `1. Headline Verdict:
- 

2. Top 3 Data Slices to Pull First:
- 

3. One Fix to Test Before Scaling Spend:
- `,
    rubric: [
      {
        id: "vanity-vs-health",
        label: "Vanity vs. Health Metrics",
        description: "Spots that top-of-funnel growth is masking broken activation/referral quality.",
        maxScore: 4,
      },
      {
        id: "diagnostic-slices",
        label: "Diagnostic Cohort Thinking",
        description: "Proposes sharp segmentation (referred vs. organic, ticket reason, day-1 drop-off).",
        maxScore: 4,
      },
      {
        id: "actionable-rec",
        label: "Decision-Ready Recommendation",
        description: "Gives the founder a clear pause/fix action instead of vague 'do more research'.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Direct analytical logic regardless of English style.",
        maxScore: 4,
      },
    ],
  },
  {
    id: "product-launch-prioritization",
    title: "MVP Feature Cut Under Tight Deadline",
    role: "Product Intern",
    category: "Product",
    durationMinutes: 30,
    difficulty: "Entry / Intern",
    nonCommercialBadge: "Standardized Fictional Sandbox — Zero Free Labor",
    scenario:
      "You are helping launch 'ClinicQueue', a fictional mobile booking page for 3 small neighborhood dental clinics. Launch is in 10 days with 1 solo developer. Stakeholders requested 6 features: (1) Online slot picker with SMS confirmation, (2) Dark mode, (3) Patient loyalty points wallet, (4) Dentist bio & photo gallery, (5) One-click reschedule/cancel link, and (6) Multi-clinic analytics dashboard.",
    constraints: [
      "The solo developer can ship at most 2–3 small features reliably in 10 days.",
      "The clinics' #1 real pain point today is 25% patient no-shows and phone lines jamming every morning.",
    ],
    deliverablePrompt:
      "Write your scope decision: (1) Which 2 features ship in v1 and why, (2) Which 4 features get cut and how you politely explain the cut to stakeholders, and (3) How you'll measure success 14 days after launch.",
    starterTemplate: `1. Ship in v1 (Max 2 features) & Why:
- 

2. Cut for Later (4 features) & Stakeholder Explanation:
- 

3. 14-Day Success Metrics:
- `,
    rubric: [
      {
        id: "user-pain-focus",
        label: "Alignment to Core Pain Point",
        description: "Prioritizes booking + SMS / reschedule directly targeting phone jams and no-shows.",
        maxScore: 4,
      },
      {
        id: "ruthless-scoping",
        label: "Scope & Developer Realism",
        description: "Respects the 10-day, 1-dev constraint and cuts shiny distractions cleanly.",
        maxScore: 4,
      },
      {
        id: "outcome-metrics",
        label: "14-Day Measurement Plan",
        description: "Tracks concrete behavior (no-show % drop, phone call reduction) rather than vanity clicks.",
        maxScore: 4,
      },
      {
        id: "logic-clarity",
        label: "Structured Reasoning (Non-Native Fair)",
        description: "Clear product reasoning regardless of native English fluency.",
        maxScore: 4,
      },
    ],
  },
];

export function getTaskById(id: string): SandboxTask | undefined {
  return SANDBOX_TASKS.find((task) => task.id === id);
}
