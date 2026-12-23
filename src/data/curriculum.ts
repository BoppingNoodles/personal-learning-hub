import type { HubRoute, HubState, RoleTag } from '../types/hub';
import { SQL_PROBLEMS } from './sql';
import { PYTHON_PROBLEMS } from './python/problems';
import { CASE_STUDIES } from './cases/cases';

export type CurriculumItemKind = 'sql' | 'python' | 'case';

export interface CurriculumItemRef {
  kind: CurriculumItemKind;
  id: string;
}

export interface CurriculumConcept {
  id: string;
  number: number;
  title: string;
  role: RoleTag;
  whatToLearn: string;
  items: CurriculumItemRef[];
}

export interface CurriculumStage {
  id: string;
  number: number;
  title: string;
  summary: string;
  concepts: CurriculumConcept[];
}

const sql = (id: string): CurriculumItemRef => ({ kind: 'sql', id });
const py = (id: string): CurriculumItemRef => ({ kind: 'python', id });
const cs = (id: string): CurriculumItemRef => ({ kind: 'case', id });

export const CURRICULUM_STAGES: CurriculumStage[] = [
  {
    id: 'stage-0',
    number: 0,
    title: 'Stage 0: Foundations & Metric Thinking',
    summary: 'Query single tables cleanly and define metrics that actually measure product value.',
    concepts: [
      {
        id: 'sql-agg-basics',
        number: 1,
        title: 'SQL: Filtering, Grouping & Aggregations',
        role: 'Shared',
        whatToLearn: 'Know WHERE vs GROUP BY vs HAVING, COUNT(DISTINCT), MIN/MAX, ORDER BY/LIMIT, float division (1.0 *), and LOWER().',
        items: [
          sql('sql-first-login-date'),
          sql('sql-repeat-buyers'),
          sql('sql-high-value-single-order'),
          sql('sql-duplicate-emails'),
          sql('sql-top-selling-day'),
          sql('sql-active-users-7d'),
          sql('sql-conversion-rate'),
          sql('sql-weekend-vs-weekday'),
        ],
      },
      {
        id: 'cases-metrics-dq',
        number: 2,
        title: 'Case Studies: Metrics, Dashboards & Data Quality',
        role: 'DA Core',
        whatToLearn: 'Tie KPIs to a core user action, pair with guardrails, include WoW/target context, and reconcile table discrepancies by ID grain.',
        items: [
          cs('case-daily-active-users'),
          cs('case-dashboard-exec'),
          cs('case-sql-discrepancy'),
        ],
      },
    ],
  },
  {
    id: 'stage-1',
    number: 1,
    title: 'Stage 1: Core SQL & Core Python',
    summary: 'Combine tables safely, avoid NULL traps, and write clean O(n) Python without pandas.',
    concepts: [
      {
        id: 'sql-joins-nulls',
        number: 3,
        title: 'SQL: Joins, Anti-Joins & NULL Traps',
        role: 'Shared',
        whatToLearn: 'Use LEFT JOIN ... WHERE right.id IS NULL (or NOT EXISTS), put range filters in ON, and handle NULL explicitly.',
        items: [
          sql('sql-unclaimed-promo'),
          sql('sql-pages-zero-likes'),
          sql('sql-products-no-orders'),
          sql('sql-employee-bonus'),
          sql('sql-avg-selling-price'),
          sql('sql-device-pivot'),
        ],
      },
      {
        id: 'sql-subqueries-ctes',
        number: 4,
        title: 'SQL: Subqueries, Shares & Two-Level Aggs',
        role: 'Shared',
        whatToLearn: 'Break multi-step logic into CTEs, compare rows to scalar subqueries, and aggregate counts into histograms or funnels.',
        items: [
          sql('sql-second-highest'),
          sql('sql-salary-gap'),
          sql('sql-sales-by-channel'),
          sql('sql-tweets-histogram'),
          sql('sql-view-to-purchase-funnel'),
        ],
      },
      {
        id: 'py-hashmaps-strings',
        number: 5,
        title: 'Python: Hashmaps, Sets & String Cleaning',
        role: 'Shared',
        whatToLearn: 'Use dict, set, and Counter for O(1) lookups, frequency counting, deduplication, and normalizing messy text.',
        items: [
          py('py-dedupe-preserve'),
          py('py-first-unique'),
          py('py-valid-anagram'),
          py('py-palindrome-clean'),
          py('py-two-sum'),
          py('py-group-anagrams'),
          py('py-group-by-key'),
        ],
      },
      {
        id: 'py-sorting-recursion',
        number: 6,
        title: 'Python: Sorting, Single-Pass & Recursion',
        role: 'Shared',
        whatToLearn: 'Sort with multi-key tuples, maintain running state (peak/interval) in one pass, and recurse on nested lists.',
        items: [
          py('py-flatten-nested'),
          py('py-max-drawdown'),
          py('py-top-k-terms'),
          py('py-merge-intervals'),
        ],
      },
    ],
  },
  {
    id: 'stage-2',
    number: 2,
    title: 'Stage 2: Data Wrangling with Pandas',
    summary: 'Clean real-world tables, aggregate per entity, and compute rolling time-series features.',
    concepts: [
      {
        id: 'pd-cleaning-reshaping',
        number: 7,
        title: 'Pandas: Cleaning, Filtering & Reshaping',
        role: 'DA Core',
        whatToLearn: 'Combine boolean masks safely, audit missing rates, coerce strings to numeric, deduplicate, anti-join, and pivot_table.',
        items: [
          py('pd-filter-q1-orders'),
          py('pd-pct-missing'),
          py('pd-clean-currency'),
          py('pd-dedup-latest'),
          py('pd-merge-left-unmatched'),
          py('pd-customer-spend'),
          py('pd-pivot-channel-month'),
        ],
      },
      {
        id: 'pd-groupby-timeseries',
        number: 8,
        title: 'Pandas: Groupby Transforms & Time Series',
        role: 'DA Core',
        whatToLearn: 'Distinguish transform() from agg(), forward-fill per group, and use shift(), rolling(), pct_change(), and total_seconds().',
        items: [
          py('pd-value-share'),
          py('pd-ffill-prices'),
          py('pd-best-campaign'),
          py('pd-repeat-30d'),
          py('pd-rolling-3-user'),
          py('pd-mom-pct-change'),
          py('pd-session-duration'),
        ],
      },
    ],
  },
  {
    id: 'stage-3',
    number: 3,
    title: 'Stage 3: Analytical SQL & Product Diagnosis',
    summary: 'Master window functions, retention/cohorts, self-joins, and structured metric debugging.',
    concepts: [
      {
        id: 'sql-ranking-windows',
        number: 9,
        title: 'SQL: Ranking & Top-N Per Group',
        role: 'Shared',
        whatToLearn: 'Know ROW_NUMBER() vs DENSE_RANK(), always include deterministic tie-breakers, and aggregate before ranking.',
        items: [
          sql('sql-user-first-device'),
          sql('sql-second-order-date'),
          sql('sql-third-transaction'),
          sql('sql-dept-top-earner'),
          sql('sql-top-product-category'),
          sql('sql-top3-salaries'),
        ],
      },
      {
        id: 'sql-running-frames',
        number: 10,
        title: 'SQL: Running Totals & Rolling Frames',
        role: 'DA Core',
        whatToLearn: 'Write window SUM/AVG with ROWS BETWEEN frames and partitioned denominators for group shares.',
        items: [
          sql('sql-running-total-users'),
          sql('sql-net-balance'),
          sql('sql-rolling-revenue'),
          sql('sql-moving-avg-7d'),
          sql('sql-pct-of-total-cat'),
          sql('sql-cumulative-spend-cap'),
        ],
      },
      {
        id: 'sql-self-joins',
        number: 11,
        title: 'SQL: Self-Joins & Attribution',
        role: 'Shared',
        whatToLearn: 'Join a table to itself for hierarchies, unordered pairs (a < b), mutual edges, and first/last touch attribution.',
        items: [
          sql('sql-manager-direct-reports'),
          sql('sql-most-frequent-pair'),
          sql('sql-mutual-follows'),
          sql('sql-first-last-touch'),
        ],
      },
      {
        id: 'sql-retention-cohorts',
        number: 12,
        title: 'SQL: Retention, Cohorts & Time Gaps',
        role: 'DA Core',
        whatToLearn: 'Use LAG(), julianday math, date(..., "+1 month") rollover, exact year - 1 joins, and interval overlap checks.',
        items: [
          sql('sql-signup-to-order-days'),
          sql('sql-session-gaps'),
          sql('sql-day1-retention'),
          sql('sql-cohort-m1-retention'),
          sql('sql-churned-users-prev-month'),
          sql('sql-mom-growth'),
          sql('sql-yoy-growth-gaps'),
          sql('sql-overlapping-subs'),
        ],
      },
      {
        id: 'cases-product-diagnosis',
        number: 13,
        title: 'Case Studies: Product Diagnosis & Trade-Offs',
        role: 'DA Core',
        whatToLearn: 'Check numerator vs denominator, segment by mix before blaming product, spot Simpson’s paradox, and frame trade-offs.',
        items: [
          cs('case-checkout-drop'),
          cs('case-flat-revenue'),
          cs('case-saas-churn'),
          cs('case-onboarding-funnel'),
          cs('case-free-delivery'),
        ],
      },
    ],
  },
  {
    id: 'stage-4',
    number: 4,
    title: 'Stage 4: Advanced SQL, Pandas & Algorithms',
    summary: 'Handle the harder interview screens: streaks, sessionization, merge_asof, and classic data structures.',
    concepts: [
      {
        id: 'sql-advanced-patterns',
        number: 14,
        title: 'SQL: Streaks, Percentiles & Sweep-Line',
        role: 'DS Core',
        whatToLearn: 'Use gaps-and-islands (date - ROW_NUMBER), cumulative session flags, nearest-rank percentiles, and +1/-1 event sweeps.',
        items: [
          sql('sql-consecutive-logins'),
          sql('sql-longest-streak'),
          sql('sql-sessionization-30m'),
          sql('sql-median-order'),
          sql('sql-percentile-90'),
          sql('sql-peak-concurrent-users'),
        ],
      },
      {
        id: 'pd-advanced',
        number: 15,
        title: 'Pandas: Advanced Analytics Pipelines',
        role: 'DS Core',
        whatToLearn: 'Build monthly Period cohort matrices, per-segment IQR fences, leak-free merge_asof joins, and strict ordered funnels.',
        items: [
          py('pd-cohort-retention'),
          py('pd-iqr-outliers'),
          py('pd-asof-join-price'),
          py('pd-ordered-funnel'),
        ],
      },
      {
        id: 'py-algo-ds',
        number: 16,
        title: 'Python: Sliding Windows, Search & Structures',
        role: 'DS Core',
        whatToLearn: 'Maintain sliding windows, lower-bound binary search, deques, OrderedDict caches, two-heap medians, and sparse vectors.',
        items: [
          py('py-moving-avg'),
          py('py-longest-unique-substr'),
          py('py-rate-limiter'),
          py('py-binary-search-first'),
          py('py-lru-cache'),
          py('py-sparse-cosine'),
          py('py-median-stream'),
        ],
      },
    ],
  },
  {
    id: 'stage-5',
    number: 5,
    title: 'Stage 5: Statistics, ML & Experimentation',
    summary: 'Translate probability and Stat 134 foundations into A/B testing, ML code, and causal judgment.',
    concepts: [
      {
        id: 'stats-prob-bootstrap',
        number: 17,
        title: 'Stats: Probability, Variance & Bootstrap',
        role: 'DS Core',
        whatToLearn: 'Apply Bayes’ theorem, compute sample variance (ddof=1), and vectorize bootstrap confidence intervals.',
        items: [
          py('ds-bayes-posterior'),
          py('ds-weighted-stats'),
          py('ds-bootstrap-ci'),
        ],
      },
      {
        id: 'stats-ab-testing',
        number: 18,
        title: 'Experimentation: A/B Testing Math & SQL',
        role: 'DS Core',
        whatToLearn: 'Compute two-proportion z-stats, sample sizes from MDE, SRM chi-square checks, and filter contaminated experiment users.',
        items: [
          py('ds-ab-zstat'),
          py('ds-ab-sample-size'),
          py('ds-srm-chi2'),
          sql('sql-ab-experiment-summary'),
        ],
      },
      {
        id: 'stats-ml-scratch',
        number: 19,
        title: 'ML: Metrics & Core Algorithms From Scratch',
        role: 'DS Core',
        whatToLearn: 'Implement PRF1, tie-safe AUC, log loss, MSE/RMSE/MAE, leak-free scaling, Gini impurity, OLS + R², and K-means updates.',
        items: [
          py('ds-prf1'),
          py('ds-roc-auc'),
          py('ds-log-loss'),
          py('ds-regression-metrics'),
          py('ds-zscore-no-leak'),
          py('ds-gini-impurity'),
          py('ds-ols-regression'),
          py('ds-kmeans-step'),
        ],
      },
      {
        id: 'cases-exp-causal-ml',
        number: 20,
        title: 'Case Studies: Experimentation, Causal & ML Systems',
        role: 'DS Core',
        whatToLearn: 'Debug SRM, novelty, multiple testing, and SUTVA; design DiD/holdouts; align offline ML metrics with online business impact.',
        items: [
          cs('case-notification-fatigue'),
          cs('case-price-elasticity'),
          cs('case-search-ab'),
          cs('case-novelty-effect'),
          cs('case-srm'),
          cs('case-multiple-testing'),
          cs('case-network-effects'),
          cs('case-causal-no-ab'),
          cs('case-long-term-holdout'),
          cs('case-fraud-bayes'),
          cs('case-recommender-metrics'),
          cs('case-churn-prediction'),
        ],
      },
    ],
  },
];

export const ALL_CONCEPTS: CurriculumConcept[] = CURRICULUM_STAGES.flatMap((s) => s.concepts);

const sqlById = new Map(SQL_PROBLEMS.map((p) => [p.id, p]));
const pyById = new Map(PYTHON_PROBLEMS.map((p) => [p.id, p]));
const caseById = new Map(CASE_STUDIES.map((c) => [c.id, c]));

export interface ResolvedCurriculumItem {
  kind: CurriculumItemKind;
  id: string;
  title: string;
  typeLabel: string;
  difficulty: string;
  role: RoleTag;
  solved: boolean;
  route: HubRoute;
}

export function resolveCurriculumItem(
  ref: CurriculumItemRef,
  hubState: HubState
): ResolvedCurriculumItem | null {
  if (ref.kind === 'sql') {
    const p = sqlById.get(ref.id);
    if (!p) return null;
    return {
      kind: 'sql',
      id: p.id,
      title: p.title,
      typeLabel: 'SQL',
      difficulty: p.difficulty,
      role: p.role,
      solved: !!hubState.sqlSolved[p.id],
      route: { section: 'sql', problemId: p.id },
    };
  }
  if (ref.kind === 'python') {
    const p = pyById.get(ref.id);
    if (!p) return null;
    return {
      kind: 'python',
      id: p.id,
      title: p.title,
      typeLabel: p.category,
      difficulty: p.difficulty,
      role: p.role,
      solved: !!hubState.pythonSolved[p.id],
      route: { section: 'python', problemId: p.id },
    };
  }
  const c = caseById.get(ref.id);
  if (!c) return null;
  return {
    kind: 'case',
    id: c.id,
    title: c.title,
    typeLabel: 'Case',
    difficulty: c.difficulty,
    role: c.role,
    solved: !!hubState.cases[c.id]?.completed,
    route: { section: 'cases', caseId: c.id },
  };
}

export function getNextUnsolvedInCurriculum(hubState: HubState): {
  concept: CurriculumConcept;
  item: ResolvedCurriculumItem;
} | null {
  for (const concept of ALL_CONCEPTS) {
    for (const ref of concept.items) {
      const resolved = resolveCurriculumItem(ref, hubState);
      if (resolved && !resolved.solved) {
        return { concept, item: resolved };
      }
    }
  }
  return null;
}

export function getOrderedIdsForKind(kind: CurriculumItemKind): {
  concept: CurriculumConcept;
  ids: string[];
}[] {
  const out: { concept: CurriculumConcept; ids: string[] }[] = [];
  for (const concept of ALL_CONCEPTS) {
    const ids = concept.items.filter((i) => i.kind === kind).map((i) => i.id);
    if (ids.length > 0) {
      out.push({ concept, ids });
    }
  }
  return out;
}
