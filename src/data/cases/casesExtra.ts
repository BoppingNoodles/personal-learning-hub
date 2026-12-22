import type { CaseStudy } from '../../types/hub';

export const CASE_STUDIES_EXTRA: CaseStudy[] = [
  {
    id: 'case-daily-active-users',
    title: 'Defining Active Users for a Music App',
    role: 'DA Core',
    difficulty: 'Easy',
    estimatedMinutes: 15,
    category: 'Metric Definition',
    context: 'A music streaming app wants one headline engagement metric for its board deck. Should it define an "active user" as anyone who opened the app, played a song, or listened for at least 30 seconds?',
    sections: [
      { id: 'def', prompt: '1. Core action & time window', placeholder: 'What action proves real value? DAU, WAU, or MAU?' },
      { id: 'ratio', prompt: '2. Supporting & guardrail metrics', placeholder: 'Stickiness (DAU/MAU), listening time, skips, accidental opens...' },
      { id: 'edge', prompt: '3. Edge cases & gaming risks', placeholder: 'Auto-play, background audio, bots, offline downloads...' },
    ],
    rubric: [
      'Anchored the definition to a **core value action** (e.g., played ≥ 30 seconds) rather than passive app opens.',
      'Specified time granularity (DAU/WAU/MAU) and stickiness ratio `DAU / MAU` (or `DAU / WAU`).',
      'Flagged edge cases like auto-play queues, background play, offline sync delays, and bots.',
      'Paired engagement with a guardrail/monetization metric (e.g., completion rate, paid retention).',
    ],
    sampleAnswer: [
      {
        heading: 'Core definition',
        bullets: [
          'Define an active listener as a logged-in user who **intentionally plays ≥ 30 seconds** of audio (matches industry royalty/engagement standards and filters accidental opens).',
          'Track **WAU** and **DAU/WAU** alongside **DAU/MAU** since some listeners are weekday commuters while others listen on weekends.',
        ],
      },
      {
        heading: 'Guardrails & edge cases',
        bullets: [
          'Separate intentional plays from auto-play or push-notification accidental taps.',
          'Ensure offline plays sync retroactively without distorting same-day dashboards.',
        ],
      },
    ],
  },
  {
    id: 'case-dashboard-exec',
    title: 'Designing a Weekly Executive KPI Dashboard',
    role: 'DA Core',
    difficulty: 'Easy',
    estimatedMinutes: 20,
    category: 'Reporting & Analytics',
    context: 'The VP of Product at a B2C fitness app asks you for a single-page weekly dashboard replacing 14 scattered spreadsheets. They only spend 3 minutes reviewing it every Monday morning.',
    sections: [
      { id: 'north', prompt: '1. North Star & top 5 KPIs', placeholder: 'Keep it concise — what belongs above the fold?' },
      { id: 'context', prompt: '2. Comparisons, segmentation & alerts', placeholder: 'WoW, YoY, target lines, anomaly flags...' },
      { id: 'omit', prompt: '3. What you would leave OUT', placeholder: 'Prevent dashboard clutter and vanity metrics...' },
    ],
    rubric: [
      'Picked a focused North Star (e.g., Weekly Active Exercisers / completed workouts) plus 4–6 balanced metrics across acquisition, activation, retention, and revenue.',
      'Included **context comparisons** (WoW, YoY/seasonal, and target) rather than raw standalone numbers.',
      'Kept the layout scannable (top-line KPIs above the fold, drill-down links below) and noted what vanity metrics to exclude.',
      'Verified data freshness, definitions tooltip, and owner for each metric.',
    ],
    sampleAnswer: [
      {
        heading: 'Above-the-fold structure',
        bullets: [
          'One **North Star** (Weekly Completing Users) + Acquisition (new signups), Activation (% finishing first workout in 7 days), Retention (D30), Monetization (MRR / trial→paid), and Reliability (crash-free sessions).',
          'Every tile shows **WoW %**, **vs. target**, and a small 8-week sparkline so spikes/dips are immediately legible.',
        ],
      },
      {
        heading: 'What to leave out',
        bullets: [
          'Cumulative totals ("all-time downloads") and noisy raw event counts that always go up even when retention decays.',
        ],
      },
    ],
  },
  {
    id: 'case-sql-discrepancy',
    title: 'Why Do Finance & Product Revenue Disagree?',
    role: 'Shared',
    difficulty: 'Easy',
    estimatedMinutes: 20,
    category: 'Data Quality',
    context: 'Finance reports Q2 revenue of **$4.82M**, while Product’s analytics dashboard reports **$5.15M** (+6.8% higher). Your manager needs you to explain the gap before Friday’s review.',
    dataSnapshot: [
      { label: 'Finance Q2', value: '$4.82M' },
      { label: 'Product Q2', value: '$5.15M' },
      { label: 'Gap', value: '$330K (6.8%)' },
    ],
    sections: [
      { id: 'causes', prompt: '1. Most likely sources of discrepancy', placeholder: 'Refunds, taxes, timezones, recognized vs booked, duplicates...' },
      { id: 'plan', prompt: '2. Step-by-step reconciliation plan', placeholder: 'How do you narrow down the exact $330K?' },
      { id: 'prevent', prompt: '3. Long-term fix', placeholder: 'Single source of truth, semantic layer, automated checks...' },
    ],
    rubric: [
      'Listed classic accounting vs analytics gaps: **refunds/chargebacks**, tax/shipping, discounts/promos, UTC vs local timezone cutoff, and booked vs recognized revenue.',
      'Proposed reconciling at the **transaction/order ID grain** (outer join Finance vs Product to sum exact delta categories).',
      'Checked technical bugs: duplicate webhook events, test/internal orders, or currency conversion rates.',
      'Recommended clear metric naming (`Gross Bookings` vs `Net Recognized Revenue`) and an automated daily reconciliation alert.',
    ],
    sampleAnswer: [
      {
        heading: 'Reconciliation workflow',
        bullets: [
          'Full outer join Finance ledger and Product `orders` on `order_id` for Q2 to bucket the **$330K** into: (a) orders in Product only (test orders, failed payments, refunds), (b) orders in Finance only, and (c) matching IDs with different amounts (tax, promo codes, FX).',
          'Check timezone boundary (`UTC` vs `America/Los_Angeles`) on June 30 / March 31.',
        ],
      },
      {
        heading: 'Preventing repeat confusion',
        bullets: [
          'Rename Product’s dashboard metric explicitly (e.g., `Gross Order Value`) and expose Finance’s `Net Revenue` view from one shared SQL model with an automated >1% drift alert.',
        ],
      },
    ],
  },
  {
    id: 'case-onboarding-funnel',
    title: 'Onboarding Drop-Off Before First Action',
    role: 'DA Core',
    difficulty: 'Medium',
    estimatedMinutes: 20,
    category: 'Product Analytics',
    context: 'A collaborative notes app sees **62% of new signups leave** before creating their first note. Product wants to know what is blocking activation and what to test first.',
    dataSnapshot: [
      { label: 'Signup → Email verify', value: '81%' },
      { label: 'Verify → Template pick', value: '68%' },
      { label: 'Template → First note', value: '69%' },
    ],
    sections: [
      { id: 'diag', prompt: '1. Diagnose where users drop & how to segment', placeholder: 'Compute cumulative funnel and slice by device, channel, intent...' },
      { id: 'hyp', prompt: '2. Behavioral & UX hypotheses', placeholder: 'Friction at email verification, empty-state paralysis, slow mobile editor...' },
      { id: 'test', prompt: '3. Prioritized experiment roadmap', placeholder: 'What ships first and how do you measure success?' },
    ],
    rubric: [
      'Identified cumulative activation: `0.81 × 0.68 × 0.69 ≈ 38%` (confirming the **62% drop**!) and noted every step leaks ~20–30%.',
      'Segmented by platform (mobile vs desktop), auth method (OAuth vs email/password), and invited vs organic users.',
      'Proposed low-cost high-leverage fixes (defer email verification until after first note, offer pre-filled blank canvas / one-click starter template).',
      'Defined primary metric (7-day activated users & D14 retention) plus guardrail (spam/fake accounts if deferring email verify).',
    ],
    sampleAnswer: [
      {
        heading: 'Funnel math & biggest lever',
        bullets: [
          '`0.81 × 0.68 × 0.69 = 38.0%` reach first note, so **no single step explains everything** — each of the 3 steps drops ~19–32%!',
          'Deferring **email verification** until after the first note (or pushing SSO/Google login) can lift step 1 dramatically, while dropping straight into a working template removes step-2/3 decision fatigue.',
        ],
      },
      {
        heading: 'Guardrails',
        bullets: [
          'If deferring verification, monitor spam accounts, password-recovery tickets, and **D7/D14 retention** (not just Day-0 first notes, which can inflate with shallow clicks).',
        ],
      },
    ],
  },
  {
    id: 'case-notification-fatigue',
    title: 'Should We Increase Push Notification Frequency?',
    role: 'Shared',
    difficulty: 'Medium',
    estimatedMinutes: 20,
    category: 'Product Trade-off',
    context: 'An experiment sending **2× more daily push notifications** boosted DAU by **+3.5%** during a 1-week test, but push opt-outs increased from **1.2% to 2.1%** per week. Should we launch?',
    dataSnapshot: [
      { label: 'DAU lift (Week 1)', value: '+3.5%' },
      { label: 'Weekly opt-outs', value: '1.2% → 2.1%' },
      { label: 'Session length', value: '−4.0%' },
    ],
    sections: [
      { id: 'trade', prompt: '1. Short-term gain vs long-term cost', placeholder: 'Why do opt-outs and shorter sessions matter over 3–6 months?' },
      { id: 'seg', prompt: '2. Segmentation / personalization angle', placeholder: 'Who benefits from more pushes vs who gets annoyed?' },
      { id: 'decision', prompt: '3. Recommendation & follow-up test', placeholder: 'Launch, kill, or iterate?' },
    ],
    rubric: [
      'Recognized opt-outs are **nearly irreversible** — losing `+0.9pp` of reachable users every week compounds quickly and destroys future DAU!',
      'Noticed **session length fell −4%**, signaling lower-intent accidental opens rather than deeper engagement.',
      'Proposed quantifying net 90-day LTV/DAU (reachable base × open rate) or running a longer holdout.',
      'Suggested **targeted/capped frequency** (send extra pushes only to high-engagement users or use a propensity/value model).',
    ],
    sampleAnswer: [
      {
        heading: 'Why Week-1 DAU lies here',
        bullets: [
          'Doubling push volume buys short-term opens while burning an **irreversible asset** (notification permission). Compounding `+0.9pp/week` extra opt-outs erodes ~10% of your reachable audience in one quarter.',
        ],
      },
      {
        heading: 'Better recommendation: Do NOT ship globally',
        bullets: [
          'Do a heterogeneous treatment-effect breakdown (new vs tenured, power vs casual). Roll out extra pushes **only** for high-value event triggers (e.g., direct replies) or users predicted to engage without unsubscribing, and measure over 4+ weeks.',
        ],
      },
    ],
  },
  {
    id: 'case-price-elasticity',
    title: 'Evaluating a Subscription Price Hike ($9 → $12)',
    role: 'DS Core',
    difficulty: 'Medium',
    estimatedMinutes: 25,
    category: 'Pricing & Monetization',
    context: 'A productivity SaaS is considering raising its monthly plan from **$9 to $12** (+33%) for new subscribers. Leadership asks: "Will this increase revenue, and how do we test it?"',
    dataSnapshot: [
      { label: 'Current price', value: '$9/mo' },
      { label: 'Proposed price', value: '$12/mo (+33%)' },
      { label: 'Trial→paid rate', value: '8.0%' },
    ],
    sections: [
      { id: 'math', prompt: '1. Break-even conversion & churn math', placeholder: 'How much can conversion drop before total revenue falls?' },
      { id: 'design', prompt: '2. Experiment design & fairness/PR risks', placeholder: 'New users only vs existing, randomization unit, duration...' },
      { id: 'ltv', prompt: '3. Beyond Month-1 revenue', placeholder: 'Retention, support load, annual-plan shift, brand perception...' },
    ],
    rubric: [
      'Computed exact break-even: `9 × c_old = 12 × c_new` → conversion can fall up to **25%** (from `8.0%` down to `6.0%`) and still break even on Month-1 revenue!',
      'Flagged **fairness/PR/arbitrage risk** if two coworkers/friends see different prices (suggested geo- or account-level testing, grandfathering existing subscribers).',
      'Evaluated **LTV (not just Month-1)** — higher price might improve customer quality/lower churn, OR accelerate cancellations after Month 2.',
      'Checked secondary effects: shift toward annual plans, downgrade/free-tier retention, and refund rate.',
    ],
    sampleAnswer: [
      {
        heading: 'Break-even back-of-the-envelope',
        bullets: [
          'Revenue per trial at `$9`: `9 × 0.08 = $0.72`. To match `$0.72` at `$12`, conversion only needs to stay above `0.72 / 12 = 6.0%` (a **25% relative drop**).',
        ],
      },
      {
        heading: 'Testing safely',
        bullets: [
          'Test **new signups only** (grandfathered existing users) randomized by user/organization ID (never per-session, to avoid price flickering).',
          'Track **revenue per visitor** (not just conversion %), **Month-2/3 renewal**, refunds, and free→annual upgrades.',
        ],
      },
    ],
  },
  {
    id: 'case-recommender-metrics',
    title: 'Offline vs Online Metrics for a Feed Recommender',
    role: 'DS Core',
    difficulty: 'Medium',
    estimatedMinutes: 25,
    category: 'ML Systems',
    context: 'Your ML team trained a new home-feed ranking model that improved offline **AUC by +0.03**, yet in the online A/B test **daily watch time dropped −2%**. Explain why this happens and what to fix.',
    dataSnapshot: [
      { label: 'Offline AUC', value: '0.78 → 0.81 (+0.03)' },
      { label: 'Online watch time', value: '−2.0%' },
      { label: 'Click rate (CTR)', value: '+1.8%' },
    ],
    sections: [
      { id: 'gap', prompt: '1. Why offline AUC ≠ online watch time', placeholder: 'Clickbait, objective mismatch, feedback loops, diversity...' },
      { id: 'checks', prompt: '2. Debugging checks on offline data & online logs', placeholder: 'Leakage, position bias, cold-start users, latency...' },
      { id: 'fix', prompt: '3. How to align offline evaluation with online goals', placeholder: 'Better labels, ranking metrics (NDCG), diversity/multi-objective...' },
    ],
    rubric: [
      'Spotted the **objective mismatch**: CTR went `+1.8%` while watch time went `−2%` (model learned **clickbait** — short, catchy items rather than satisfying long reads/watches!).',
      'Checked **offline pitfalls**: target/time leakage, serving latency regression, missing diversity (repetitive feed), and position/selection bias in historical logs.',
      'Recommended aligning the training target / offline metric with true value (e.g., **dwell/watch-time-weighted NDCG@k**, satisfaction surveys, completion rate).',
      'Suggested **diversity/exploration constraints** and online interleaving / guardrail monitoring for cold-start users.',
    ],
    sampleAnswer: [
      {
        heading: 'Most likely culprit',
        bullets: [
          'The snapshot tells the story: **CTR rose (+1.8%) while watch time fell (−2.0%)**. Predicting raw clicks optimizes for thumbnails/clickbait rather than satisfying engagement.',
          'Also audit for offline **feature leakage**, **serving latency** regressions, and **filter-bubble collapse** (showing 10 near-identical items hurts session depth).',
        ],
      },
      {
        heading: 'Fixing the loop',
        bullets: [
          'Switch to a **multi-objective ranker** combining `P(click)`, `E[watch_time | click]`, and `P(negative_feedback)`, evaluated offline with `NDCG@10` on a strict future time-split.',
        ],
      },
    ],
  },
  {
    id: 'case-churn-prediction',
    title: 'Scoping a Customer Churn Model',
    role: 'DS Core',
    difficulty: 'Medium',
    estimatedMinutes: 25,
    category: 'ML Systems',
    context: 'A subscription box company wants to predict which customers will cancel next month so the retention team can email them a **$15 discount coupon**. Scope the problem end-to-end.',
    sections: [
      { id: 'frame', prompt: '1. Label, prediction horizon & leakage risks', placeholder: 'Exact churn definition, observation vs prediction window...' },
      { id: 'cost', prompt: '2. Expected value & decision threshold', placeholder: 'When does sending a $15 coupon actually make money?' },
      { id: 'uplift', prompt: '3. Why churn propensity ≠ coupon responsiveness', placeholder: 'Sure things, lost causes, persuadables (uplift modeling)...' },
    ],
    rubric: [
      'Defined a crisp **time-split label** (features strictly before cutoff `T`, label = cancels in `[T, T+30d]`) to eliminate temporal leakage.',
      'Computed **expected-value threshold** comparing coupon cost (`$15`) against saved LTV (accounting for margin!).',
      'Highlighted the **uplift modeling insight**: high-churn users aren’t always persuadable — offering `$15` to "sure things" who would stay anyway wastes margin!',
      'Proposed validating the campaign via a **randomized holdout** measuring net incremental revenue, not just model AUC.',
    ],
    sampleAnswer: [
      {
        heading: 'Framing & expected value',
        bullets: [
          'Predict `cancel within next 30 days` using only features frozen on cutoff day `T` (recency, skipped boxes, support tickets, login decay) — never future billing failures.',
          'Sending a `$15` coupon to every predicted churner wastes money on users who would have renewed anyway (*false positives*). Choose the score threshold by **expected profit**, not `0.5`!',
        ],
      },
      {
        heading: 'From propensity to uplift',
        bullets: [
          'Better yet, run a small A/B test giving coupons to a random subset across risk bands so you eventually target **persuadables** (users whose retention *lift* from the coupon exceeds `$15`).',
        ],
      },
    ],
  },
  {
    id: 'case-novelty-effect',
    title: 'Strong Week-1 A/B Lift Fading in Week 2',
    role: 'Shared',
    difficulty: 'Medium',
    estimatedMinutes: 20,
    category: 'Experiment Analysis',
    context: 'You redesigned a mobile app’s top tab icon. In Week 1, feature engagement jumped **+18%** ($p < 0.001$). By Week 2, the lift shrank to **+4%** ($p = 0.06$). What happened and how do you decide?',
    dataSnapshot: [
      { label: 'Week 1 lift', value: '+18% (p < 0.001)' },
      { label: 'Week 2 lift', value: '+4% (p = 0.06)' },
      { label: 'New users lift', value: '+2.5% (steady)' },
    ],
    sections: [
      { id: 'diag', prompt: '1. Diagnose novelty vs true effect', placeholder: 'Compare Week 1 vs Week 2 AND tenured vs brand-new users...' },
      { id: 'math', prompt: '2. Sample size & running duration', placeholder: 'Did Week 2 become underpowered, or did the effect vanish?' },
      { id: 'next', prompt: '3. Ship, wait, or kill?', placeholder: 'Include opportunity cost and guardrail checks...' },
    ],
    rubric: [
      'Identified classic **novelty effect** — tenured users clicked out of curiosity in Week 1, while **new users** (zero prior bias!) showed a steady `+2.5%`.',
      'Checked **day-by-day decay curve** (is lift flattening at `+3–4%` or still heading to `0%`?) and **new-user cohort** separately.',
      'Noted Week-2 `p = 0.06` may be **underpowered** for a smaller steady-state effect like `+3%` (don’t mistake absence of significance for proof of zero!).',
      'Recommended either extending 1–2 more weeks until the curve stabilizes (checking core metrics/guardrails) or holding out a small group.',
    ],
    sampleAnswer: [
      {
        heading: 'How to confirm novelty effect',
        bullets: [
          'Slice by **user tenure**: if tenured users drove the `+18% → +4%` decay while **newly signed-up users** stay flat around `+2.5%`, the true steady-state lift is closer to `+2–4%`, not `+18%`.',
          'Check whether cannibalized tabs lost engagement — a shiny icon often shifts clicks without growing overall sessions.',
        ],
      },
      {
        heading: 'Decision',
        bullets: [
          'Run through Week 3–4 until the daily lift curve stabilizes, and verify the true MDE is worth the design/maintenance cost before shipping.',
        ],
      },
    ],
    stat134Link: { moduleId: 'ch10-limits', label: 'Review CLT & hypothesis testing (Mod 10)' },
  },
  {
    id: 'case-multiple-testing',
    title: 'Testing 20 UI Changes Simultaneously',
    role: 'DS Core',
    difficulty: 'Hard',
    estimatedMinutes: 25,
    category: 'Experimentation Stats',
    context: 'A growth team ran **20 separate A/B tests** in one quarter at `α = 0.05`. One test came back with `p = 0.03` (+2% clicks) and they want to celebrate and ship immediately. What is the statistical trap?',
    dataSnapshot: [
      { label: 'Tests run (m)', value: '20' },
      { label: 'Alpha per test', value: '0.05' },
      { label: 'Lowest p-value', value: '0.03' },
    ],
    sections: [
      { id: 'prob', prompt: '1. Exact false-positive probability', placeholder: 'Compute P(at least 1 false positive in 20 null tests)...' },
      { id: 'corr', prompt: '2. Correction methods (Bonferroni vs BH/FDR)', placeholder: 'Trade-off between false alarms and power...' },
      { id: 'proc', prompt: '3. Practical team decision & process fix', placeholder: 'How do you handle the p = 0.03 winner?' },
    ],
    rubric: [
      'Calculated $P(\\ge 1\\text{ false positive}) = 1 - 0.95^{20} \\approx \\mathbf{64.2\\%}$ (and expected false positives $= 20 \\times 0.05 = \\mathbf{1.0}$)!',
      'Explained **Bonferroni** ($\\alpha / 20 = 0.0025$, strict FWER control, lowers power) vs **Benjamini–Hochberg (FDR)** (controls expected *proportion* of false discoveries — better for high-velocity growth teams).',
      'Pointed out `p = 0.03` is **not** even close to passing Bonferroni (`0.0025`) or BH (`0.0025` for rank 1!), and suggested checking practical lift/secondary metrics or **re-testing / replicating**.',
      'Recommended pre-registering one primary metric before running future tests.',
    ],
    sampleAnswer: [
      {
        heading: 'Stat 134 probability check',
        bullets: [
          'If all 20 changes actually do nothing, `P(at least one p < 0.05) = 1 − (0.95)^20 ≈ 64.2%`! On average you expect `1` fake winner every 20 tests — getting a *lowest* `p = 0.03` is totally unsurprising by pure luck.',
        ],
      },
      {
        heading: 'Fixing the decision rule',
        bullets: [
          'For **high-stakes launches**: use **Bonferroni** (`α/20 = 0.0025`) or **Holm–Bonferroni**.',
          'For **exploratory feature screening**: use **Benjamini–Hochberg (FDR)** — note the smallest `p` still has to beat `0.05 × (1/20) = 0.0025`.',
          'Replicate the `p = 0.03` candidate in a clean confirmation test if the business upside is big enough.',
        ],
      },
    ],
    stat134Link: { moduleId: 'ch1-counting', label: 'Review complement rule 1 − P(none) (Mod 1)' },
  },
  {
    id: 'case-causal-no-ab',
    title: 'Measuring Promo Impact Without an A/B Test',
    role: 'DS Core',
    difficulty: 'Hard',
    estimatedMinutes: 30,
    category: 'Causal Inference',
    context: 'Marketing launched a city-wide billboard & TV campaign in **Austin** on May 1 without telling Data Science — no randomized holdout exists. Sales in Austin rose **+14%** afterward. How do you estimate the true causal lift?',
    dataSnapshot: [
      { label: 'Austin post-May 1', value: '+14% sales' },
      { label: 'Other cities avg', value: '+5% sales' },
      { label: 'Randomization', value: 'None' },
    ],
    sections: [
      { id: 'bias', prompt: '1. Why +14% (and even +9%) can be biased', placeholder: 'Seasonality, selection bias, city-specific events...' },
      { id: 'method', prompt: '2. Quasi-experimental design (DiD / Synthetic Control)', placeholder: 'Pick control cities, write down the core assumption...' },
      { id: 'verify', prompt: '3. Placebo & robustness checks', placeholder: 'Parallel trends test, spillovers, cost-effectiveness...' },
    ],
    rubric: [
      'Explained why naive pre/post (`+14%`) conflates the campaign with seasonality/market growth, and naive treated-vs-other (`+9%`) can still suffer from **selection bias**.',
      'Proposed **Difference-in-Differences (DiD)** or **Synthetic Control** matching Austin to similar control cities (not just "all other cities").',
      'Stated the **parallel trends assumption** clearly and described checking it with pre-period plots and a **placebo launch date** (e.g., fake launch on March 1).',
      'Checked spillovers, Austin-specific confounders (weather, conferences, competitor outages), and ROI (incremental gross profit vs ad spend).',
    ],
    sampleAnswer: [
      {
        heading: 'Best method: DiD or Synthetic Control',
        bullets: [
          'Estimate `DiD = (Austin_post − Austin_pre) − (Control_post − Control_pre)` using a matched set of comparable cities (or **Synthetic Control** weighting multiple cities to mimic Austin’s pre-May 1 curve).',
          'Key assumption: **parallel trends** — absent the campaign, Austin would have moved along the same trajectory as the control group.',
        ],
      },
      {
        heading: 'Validating without randomization',
        bullets: [
          'Plot 12+ weeks of pre-period sales to confirm parallel trends visually and run a **placebo test** pretending the campaign started 4 weeks earlier (should yield ~0% lift!).',
          'Next time, negotiate a **geo-lift holdout** across matched DMAs before launch.',
        ],
      },
    ],
  },
  {
    id: 'case-long-term-holdout',
    title: 'Short-Term Clicks Up, Long-Term Retention Down',
    role: 'Shared',
    difficulty: 'Hard',
    estimatedMinutes: 25,
    category: 'Metric Strategy',
    context: 'Over 12 months, every individual 2-week A/B test on a Q&A platform looked positive (+1–2% clicks each). Yet annual **active contributors dropped −8%**. How could this happen and how do you fix experimentation?',
    dataSnapshot: [
      { label: 'Individual A/B tests', value: 'All +1–2% clicks' },
      { label: 'Annual contributors', value: '−8% YoY' },
      { label: 'Test duration', value: '2 weeks each' },
    ],
    sections: [
      { id: 'why', prompt: '1. Why local wins add up to a global loss', placeholder: 'Goodhart’s law, cannibalization, creator fatigue, delayed churn...' },
      { id: 'holdout', prompt: '2. Long-term holdouts & proxy metrics', placeholder: 'Global holdout group, surrogate metrics, north-star shift...' },
      { id: 'org', prompt: '3. Guardrails & incentive fixes', placeholder: 'Change what teams get rewarded for shipping...' },
    ],
    rubric: [
      'Identified **Goodhart’s Law** / short-term proxy mismatch: optimizing easy clicks can degrade answer quality, overwhelm contributors, or spam readers.',
      'Noted **cumulative & delayed effects**: a 2-week test misses slow quality erosion, ecosystem fatigue, and annual churn.',
      'Proposed a **persistent global holdout** (e.g., 1–5% of users kept on last quarter’s baseline for 3–6 months) to measure cumulative shipped impact.',
      'Recommended upgrading the North Star to a **quality-weighted / long-term value metric** (e.g., repeat contributors, resolved questions, reader satisfaction surveys) with hard quality guardrails.',
    ],
    sampleAnswer: [
      {
        heading: 'How 20 "wins" cause an 8% drop',
        bullets: [
          'Two-week click optimizations reward noisy nudges, pop-ups, and sensational content that **quietly burn out creators and erode trust** over months.',
          'Add **false-positive winner’s curse** across many tiny tests + unmeasured cross-team interactions.',
        ],
      },
      {
        heading: 'Structural fix',
        bullets: [
          'Keep a **persistent 2–5% long-term holdout** to measure the true *cumulative* impact of shipped launches each half-year.',
          'Pair fast experiments with validated **long-term surrogate metrics** (e.g., Day-30 contributor return rate, user-reported helpfulness) and require hard quality guardrails before launching.',
        ],
      },
    ],
  },
];
