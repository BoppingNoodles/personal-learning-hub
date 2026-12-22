import type { CaseStudy } from '../../types/hub';
import { CASE_STUDIES_EXTRA } from './casesExtra';

const BASE_CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case-checkout-drop',
    title: 'Checkout Conversion Dropped 12%',
    role: 'DA Core',
    difficulty: 'Easy',
    estimatedMinutes: 20,
    category: 'Metric Debugging',
    context: 'You are a Data Analyst intern at an e-commerce app. On Monday morning, the dashboard shows **checkout conversion fell from 4.2% to 3.7%** (−12% relative) week-over-week. Your PM asks: "Is something broken?"',
    dataSnapshot: [
      { label: 'Conversion WoW', value: '4.2% → 3.7% (−12%)' },
      { label: 'Site visits', value: '+18% WoW' },
      { label: 'Total orders', value: '+4% WoW' },
    ],
    sections: [
      { id: 'clarify', prompt: '1. First sanity checks & metric definition', placeholder: 'What would you verify about logging, timeframe, and numerator vs denominator?' },
      { id: 'segment', prompt: '2. How would you slice the data?', placeholder: 'List 4–5 dimensions (platform, traffic source, new vs returning, geo, payment)...' },
      { id: 'hypotheses', prompt: '3. Top hypotheses & next action', placeholder: 'Notice visits rose +18% while orders rose +4%! What could explain that?' },
    ],
    rubric: [
      'Checked data quality / logging outage / denominator shift before blaming the product.',
      'Noticed visits spiked +18% while total orders still rose +4% (likely traffic mix shift / Simpson’s paradox!).',
      'Segmented by platform (iOS/Android/web), app version, traffic channel (paid/viral), new vs returning, payment method.',
      'Checked external factors (holiday, competitor promo, seasonality) and recent deploys/experiments.',
      'Proposed a concrete follow-up action + owner (e.g., verify new ad campaign quality or isolate iOS bug).',
    ],
    sampleAnswer: [
      {
        heading: 'Immediate sanity check',
        bullets: [
          'Verify event logging didn’t drop checkout_complete events and compare same day-of-week last week + last year.',
          'Check numerator vs denominator: **total orders actually went UP +4%**, while visits jumped **+18%** — so this looks like lower-intent traffic flooding the denominator rather than fewer buyers!',
        ],
      },
      {
        heading: 'Segment to isolate the cause',
        bullets: [
          'Slice by acquisition channel (did a new social/display ad bring window-shoppers?), device/OS version, new vs returning users, and payment gateway.',
          'Check funnel step-by-step: Home → Product → Cart → Payment → Confirm. A sharp cliff at one step = bug; flat drop across early steps = traffic quality.',
        ],
      },
      {
        heading: 'Actionable recommendation',
        bullets: [
          'If returning-user conversion is flat and only new-ad traffic converted lower, don’t roll back product features — instead tell Marketing to optimize CAC/ROAS on the new campaign.',
        ],
      },
    ],
  },
  {
    id: 'case-search-ab',
    title: 'Design an A/B Test: New Search Ranking',
    role: 'DS Core',
    difficulty: 'Medium',
    estimatedMinutes: 25,
    category: 'Experiment Design',
    context: 'The search team built a new ML ranking model and wants to run an online A/B test on a shopping app. Design the experiment end-to-end before writing a line of code.',
    sections: [
      { id: 'metrics', prompt: '1. Primary, secondary, and guardrail metrics', placeholder: 'Pick 1 North Star decision metric, 2 diagnostic metrics, and 2 guardrails...' },
      { id: 'setup', prompt: '2. Randomization unit, hypothesis, and sample size', placeholder: 'User-level vs session-level vs query-level? What inputs set sample size n?' },
      { id: 'pitfalls', prompt: '3. Threats to validity & launch criteria', placeholder: 'Peeking, novelty, latency, multiple testing, SRM...' },
    ],
    rubric: [
      'Chose 1 unambiguous primary metric (e.g., search-to-purchase conversion or revenue per user).',
      'Added guardrail metrics (page latency, zero-result rate, crash rate, refunds/returns).',
      'Picked **user-level** randomization (consistent experience across sessions; avoids cross-contamination).',
      'Named the 4 sample-size inputs: baseline rate, MDE, significance level $\\alpha$ (typically 0.05), and power $1 - \\beta$ (typically 0.80).',
      'Warned against peeking / stopping early and accounted for running full 1–2 weekly cycles.',
    ],
    sampleAnswer: [
      {
        heading: 'Metrics hierarchy',
        bullets: [
          'Primary: **revenue per searching user** (or search-attributed conversion rate — single crisp metric to avoid p-hacking).',
          'Guardrails: p95 search latency, zero-result rate, and return/refund rate (in case the model pushes clickbait!).',
        ],
      },
      {
        heading: 'Design & sizing',
        bullets: [
          'Randomize at the **user_id** level so the same person doesn’t see jarring ranking flips between visits.',
          'Run for at least 1–2 full weeks to cover weekday/weekend cycles. Rough sample size per arm: $n \\approx \\frac{16 \\sigma^2}{\\delta^2}$ (for $\\alpha = 0.05$, power $0.80$).',
        ],
      },
      {
        heading: 'Launch decision',
        bullets: [
          'Verify Sample Ratio Mismatch (SRM) passes first; don’t peek before hitting $n$. Ship if primary beats MDE with $p < 0.05$ AND no guardrail degrades materially.',
        ],
      },
    ],
    stat134Link: { moduleId: 'ch10-limits', label: 'Review CLT & Normal approx (Mod 10)' },
  },
  {
    id: 'case-free-delivery',
    title: 'Should We Launch a Free Delivery Threshold?',
    role: 'Shared',
    difficulty: 'Medium',
    estimatedMinutes: 20,
    category: 'Product Trade-off',
    context: 'A food-delivery app charges `$4.99` delivery on every order. A PM proposes **free delivery on orders over `$35`**. Average order value (AOV) is currently `$28`. How would you decide whether to launch?',
    dataSnapshot: [
      { label: 'Current AOV', value: '$28.00' },
      { label: 'Gross margin', value: '25% of order' },
      { label: 'Delivery fee', value: '$4.99 / order' },
    ],
    sections: [
      { id: 'math', prompt: '1. Back-of-the-envelope unit economics', placeholder: 'For an order that moves from $28 to $36, do we make more or less profit?' },
      { id: 'risks', prompt: '2. Behavioral shifts & cannibalization', placeholder: 'What happens to users who ALREADY ordered > $35?' },
      { id: 'test', prompt: '3. How would you validate this?', placeholder: 'City/user test? What profit metric decides launch?' },
    ],
    rubric: [
      'Computed the incremental margin: e.g., $28→$35 adds $7×25% = $1.75 margin, vs losing $4.99 fee = **net loss of $3.24** on that order unless volume/frequency jumps!',
      'Flagged **cannibalization** on orders that already exceeded $35 (pure fee giveaway!).',
      'Weighed upside: higher conversion, higher AOV, and better retention / order frequency.',
      'Recommended testing multiple thresholds (e.g., `$35` vs `$45` vs `$50`) or measuring **net contribution profit per user** (not just AOV!).',
    ],
    sampleAnswer: [
      {
        heading: 'Quick math check',
        bullets: [
          'If a `$28` order jumps to `$35`, we earn `$7 × 0.25 = +$1.75` extra margin — NOT enough to offset the `-$4.99` delivery fee (`-$3.24` net per order!).',
          'To break even on fee loss alone, incremental gross margin must beat `$4.99` (around `+$20` more basket size at 25% margin) OR boost overall order frequency enough.',
        ],
      },
      {
        heading: 'Experiment plan',
        bullets: [
          'Use **contribution margin per user** (not vanity AOV!) as the primary metric across 3 arms: control, `$40` threshold, `$50` threshold.',
          'Consider limiting free delivery to a paid membership pass to avoid cannibalizing existing `$35+` organic orders.',
        ],
      },
    ],
  },
  {
    id: 'case-fraud-bayes',
    title: 'Evaluating a Fraud Classifier (1% Base Rate)',
    role: 'DS Core',
    difficulty: 'Medium',
    estimatedMinutes: 20,
    category: 'ML & Bayes',
    context: 'Only **1%** of transactions are fraudulent. A vendor pitches a model with **"95% recall and 95% specificity (5% false positive rate) — 95% accurate!"** Should you deploy it to auto-block flagged cards?',
    dataSnapshot: [
      { label: 'Fraud base rate', value: '1.0%' },
      { label: 'Recall P(flag | fraud)', value: '95%' },
      { label: 'False positive rate', value: '5%' },
    ],
    sections: [
      { id: 'bayes', prompt: '1. Compute precision out of 1,000 transactions', placeholder: 'How many real fraudsters are caught vs innocent buyers blocked?' },
      { id: 'tradeoff', prompt: '2. Should you auto-block? What instead?', placeholder: 'Compare the cost of a false positive vs false negative...' },
      { id: 'metric', prompt: '3. Better evaluation metrics than accuracy', placeholder: 'PR-AUC, threshold tuning, expected dollar loss...' },
    ],
    rubric: [
      'Computed exact Bayes precision: out of 1,000 txns, 10 fraud (9.5 caught) vs 990 legit (49.5 falsely flagged) → **precision ≈ 16%** (84% of blocks are innocent customers!).',
      'Called out why "95% accuracy" is misleading on imbalanced 1% data (a dumb "never flag" model gets 99% accuracy!).',
      'Proposed **tiered friction** (2FA/SMS step-up instead of hard auto-block!) and tuning the probability threshold using real dollar costs.',
      'Recommended PR-AUC / precision@recall rather than accuracy.',
    ],
    sampleAnswer: [
      {
        heading: 'The 1,000-transaction reality check',
        bullets: [
          '10 real frauds × 0.95 = **9.5 true positives**. 990 good buyers × 0.05 = **49.5 false positives**.',
          'Precision = `9.5 / (9.5 + 49.5) ≈ 16.1%`. Auto-blocking would frustrate **5 innocent customers for every 1 fraudster stopped**!',
        ],
      },
      {
        heading: 'Recommendation',
        bullets: [
          'Do NOT auto-block at this threshold. Send flagged orders to low-friction **2FA / verification**, and reserve hard blocks for a much higher-precision score cutoff.',
          'Evaluate models with **expected dollar cost** (chargeback cost × FN + churn/lost-sale cost × FP) and **PR-AUC**.',
        ],
      },
    ],
    stat134Link: { moduleId: 'ch2-condprob', label: 'Review Bayes Unit Square (Mod 2)' },
  },
  {
    id: 'case-saas-churn',
    title: 'SaaS Churn Spiked — Or Did It? (Simpson’s Paradox)',
    role: 'DA Core',
    difficulty: 'Medium',
    estimatedMinutes: 20,
    category: 'Cohort & Bias',
    context: 'A SaaS company’s overall monthly churn rose from **4.0% to 4.8%**. Leadership wants to revert last month’s product update. When you inspect the segments, **Enterprise churn dropped** (2.0% → 1.8%) and **SMB churn dropped** (6.0% → 5.7%). How is that possible?',
    sections: [
      { id: 'explain', prompt: '1. Explain how overall churn can rise while BOTH segments improve', placeholder: 'What changed about the customer mix?' },
      { id: 'check', prompt: '2. What charts/tables would you show executives?', placeholder: 'Cohort curves, mix share table, revenue-weighted churn...' },
    ],
    rubric: [
      'Identified **Simpson’s Paradox (composition / mix shift)**: SMB share of customers grew sharply (e.g., from 50% to 75%)!',
      'Verified both segments improved independently, so reverting the product update would hurt *both* segments.',
      'Recommended tracking **segment-level churn** and **revenue-weighted (NRR/GRR)** churn alongside headline logo churn.',
    ],
    sampleAnswer: [
      {
        heading: 'Mix shift math',
        bullets: [
          'Before: 50% Enterprise (2.0%) + 50% SMB (6.0%) = **4.0%** blended churn.',
          'After: 25% Enterprise (1.8%) + 75% SMB (5.7%) = `0.25(1.8) + 0.75(5.7)` = **4.725%** blended churn — higher overall even though every single tier improved!',
        ],
      },
      {
        heading: 'Executive takeaway',
        bullets: [
          'Do **not** revert the product update. Report **tier-stratified cohorts** and **Net Dollar Retention** so a fast-growing SMB acquisition channel doesn’t distort health reporting.',
        ],
      },
    ],
  },
  {
    id: 'case-network-effects',
    title: 'Two-Sided Marketplace Test (SUTVA Violation)',
    role: 'DS Core',
    difficulty: 'Hard',
    estimatedMinutes: 25,
    category: 'Causal Inference',
    context: 'Rideshare app wants to test a **new driver surge-bonus algorithm** that increases driver pay by 10% during peak hours. If you randomize 50% of drivers into Treatment and 50% into Control in the same city, why will your estimate be biased?',
    sections: [
      { id: 'bias', prompt: '1. Explain the interference (spillover) mechanism', placeholder: 'How does giving half the drivers a bonus affect Control drivers?' },
      { id: 'design', prompt: '2. Better randomization designs', placeholder: 'Geo/city holdouts? Time switchback? Pros & cons of each...' },
    ],
    rubric: [
      'Identified **SUTVA / interference violation**: Treatment drivers flood busy zones, cannibalizing rides from Control drivers and inflating the apparent lift!',
      'Proposed **geo/cluster randomization** (randomizing whole cities/regions) or **time-based switchback** (alternating 1–2 hour windows).',
      'Noted trade-offs: fewer independent clusters reduces statistical power; switchbacks face carryover effects.',
    ],
    sampleAnswer: [
      {
        heading: 'Why naive A/B breaks',
        bullets: [
          'Both groups compete for the **same riders**. Treatment drivers accept more trips → fewer riders left for Control → Control looks artificially worse, so you **overestimate** the bonus’s lift.',
        ],
      },
      {
        heading: 'Fix: cluster or switchback',
        bullets: [
          '**Geo-matched clusters:** randomize entire cities (paired by size/seasonality). Cleanest separation, lower power.',
          '**Switchback:** toggle the algorithm on/off across the whole city every 1–2 hours with washout buffers to dampen carryover effects.',
        ],
      },
    ],
  },
  {
    id: 'case-flat-revenue',
    title: 'Feature Adoption Up, Revenue Flat',
    role: 'DA Core',
    difficulty: 'Easy',
    estimatedMinutes: 20,
    category: 'Executive Memo',
    context: 'Six weeks after launching a "Smart Bundle" recommendation widget, **38% of users click it** and bundle orders tripled — yet **overall company revenue is completely flat**. Write your diagnostic memo.',
    sections: [
      { id: 'causes', prompt: '1. List 3 plausible explanations', placeholder: 'Cannibalization, novelty effect, discount margin loss...' },
      { id: 'action', prompt: '2. Next analysis & decision', placeholder: 'How do you measure *incremental* revenue vs shifted revenue?' },
    ],
    rubric: [
      'Recognized **cannibalization** (buyers who would have bought full-price single items switched into discounted bundles!).',
      'Checked **novelty effect** (week-1 clicks high, decaying by week 6) and **discount depth / margin impact**.',
      'Proposed a clean **holdout A/B test** comparing *total* revenue per user (not clicks on the widget!).',
    ],
    sampleAnswer: [
      {
        heading: 'Why clicks deceive',
        bullets: [
          'Widget clicks are a **vanity metric** — buyers often just route their existing cart through the discounted bundle, lowering average margin while leaving total demand flat.',
        ],
      },
      {
        heading: 'How to settle it',
        bullets: [
          'Run a persistent holdout test measuring **total net profit per user** (including non-bundle SKUs). If non-bundle sales fell by the same amount bundle sales rose, pause or restrict bundles to low-intent carts.',
        ],
      },
    ],
  },
  {
    id: 'case-srm',
    title: 'Sample Ratio Mismatch (51.8% vs 48.2%)',
    role: 'DS Core',
    difficulty: 'Hard',
    estimatedMinutes: 20,
    category: 'Experiment Debugging',
    context: 'Your A/B test was configured for a **50/50 split** across `100,000` users. At the end of week 2, Treatment has `51,800` users and Control has `48,200` users — and Treatment shows a huge `+6%` lift (`p = 0.0001`). Do you ship?',
    dataSnapshot: [
      { label: 'Treatment n', value: '51,800 (51.8%)' },
      { label: 'Control n', value: '48,200 (48.2%)' },
      { label: 'Expected SD', value: '√(100k·0.5·0.5) ≈ 158' },
    ],
    sections: [
      { id: 'stat', prompt: '1. Prove whether 51,800 vs 48,200 is random noise', placeholder: 'Compute the z-score under Bin(100,000, 0.5)!' },
      { id: 'causes', prompt: '2. Likely engineering bugs & decision', placeholder: 'Redirect/crash drop-off, bot filtering, hashing bug...' },
    ],
    rubric: [
      'Calculated $z = \\frac{51800 - 50000}{\\sqrt{100000 \\cdot 0.25}} = \\frac{1800}{158.1} \\approx \\mathbf{11.4\\text{ SDs}}$ ($p \\approx 0$!) — impossible by chance.',
      'Said **DO NOT SHIP** — all p-values and lift estimates are invalidated when assignment is biased.',
      'Listed common SRM causes: Treatment crashes/redirects losing logging, bot filtering hitting arms unevenly, cache/hash bug, or triggering downstream of a Treatment-affected event.',
    ],
    sampleAnswer: [
      {
        heading: 'Stat 134 sanity check (1 line!)',
        bullets: [
          'Under a fair 50/50 coin toss, `E[n_T] = 50,000` and `SD = sqrt(100,000 × 0.5 × 0.5) ≈ 158`. Seeing `51,800` is **+11.4 standard deviations** away! (Or run a chi-square goodness-of-fit test.)',
        ],
      },
      {
        heading: 'Decision: STOP and debug',
        bullets: [
          'Treat the `+6%` lift as untrustworthy (e.g., if `1,800` low-intent Control users crashed out or Treatment kept extra bots, survivorship bias creates a fake lift!). Fix the bucketing/logging bug and re-run from scratch.',
        ],
      },
    ],
    stat134Link: { moduleId: 'ch5-continuous', label: 'Review Normal z-scores (Mod 5)' },
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  ...BASE_CASE_STUDIES,
  ...CASE_STUDIES_EXTRA,
];

export const AB_CHEAT_SHEET = [
  { term: 'Sample size rule (α=0.05, power=0.80)', formula: 'n ≈ 16 σ² / δ² per arm (continuous) or 16 p(1−p) / δ² (conversion rate).' },
  { term: 'Minimum Detectable Effect (MDE, δ)', formula: 'Smallest lift that matters financially — smaller δ needs 4× more users when halved!' },
  { term: 'Peeking problem', formula: 'Checking p < 0.05 every day inflates false positives from 5% to ~20–30%. Commit to n first.' },
  { term: 'Multiple testing (Bonferroni)', formula: 'Testing m metrics/variants? Use α / m per test to control family-wise false alarms.' },
  { term: 'Sample Ratio Mismatch (SRM)', formula: 'Always run a 50/50 z-test or χ² check on arm counts BEFORE trusting any lift!' },
  { term: 'Novelty / Primacy effects', formula: 'Compare Week 1 vs Week 2+ and new users vs tenured users to see if excitement fades.' },
];
