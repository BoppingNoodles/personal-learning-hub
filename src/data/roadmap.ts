import type { RoadmapPhase } from '../types/hub';

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'phase-1',
    title: 'Phase 1: Foundations & Reset',
    timeframe: 'Dec 2026 – Jan 2027 (Winter Break)',
    goal: 'Build core Stat 134 intuition, lock in foundational SQL joins/aggregations, and shake off Python interview rust before Spring semester begins.',
    tasks: [
      {
        id: 'p1-stat134',
        text: 'Master Stat 134 Core Modules 1–6 (Counting through MGFs) or preview all 10 lectures',
        role: 'DS Core',
        link: { label: 'Open Stat 134', route: { section: 'stat134', view: 'overview' } },
      },
      {
        id: 'p1-sql-easy',
        text: 'Solve all 18 Easy SQL problems (GROUP BY, LEFT JOIN, CASE WHEN, anti-joins, dates)',
        role: 'Shared',
        link: { label: 'Open SQL Studio', route: { section: 'sql' } },
      },
      {
        id: 'p1-py-core',
        text: 'Solve 8+ Pure Python problems (18 available: hashmaps, sliding window, sorting)',
        role: 'Shared',
        link: { label: 'Open Python Lab', route: { section: 'python' } },
      },
      {
        id: 'p1-resume',
        text: 'Polish a 1-page DA/DS resume highlighting Data 8, Data 100, and 2 concrete data projects with metrics',
        role: 'Shared',
      },
      {
        id: 'p1-targets',
        text: 'Build a target tracker of 40–60 companies that hire sophomore/junior DA & DS interns',
        role: 'Shared',
      },
    ],
  },
  {
    id: 'phase-2',
    title: 'Phase 2: Spring Semester Core',
    timeframe: 'Feb – Apr 2027 (During Spring Classes)',
    goal: 'Stay on top of Berkeley Stat 134 exams while layering window functions in SQL, Pandas fluency, and structured product case thinking (sustainable ~3–4 hrs/week).',
    tasks: [
      {
        id: 'p2-stat134-exams',
        text: 'Complete Stat 134 Midterm 1, Midterm 2, and Cumulative Final mock exams in the hub',
        role: 'DS Core',
        link: { label: 'Open Mock Exams', route: { section: 'stat134', view: 'exams' } },
      },
      {
        id: 'p2-sql-med',
        text: 'Solve all 20 Medium SQL problems (CTEs, DENSE_RANK, LAG/LEAD, cohorts, rolling windows)',
        role: 'Shared',
        link: { label: 'Open SQL Studio', route: { section: 'sql' } },
      },
      {
        id: 'p2-pandas',
        text: 'Solve 10+ Pandas wrangling problems (18 available: groupby, rolling, cohorts, merges)',
        role: 'DA Core',
        link: { label: 'Open Python Lab', route: { section: 'python' } },
      },
      {
        id: 'p2-cases-1',
        text: 'Complete 8+ Case Studies (metric drops, dashboards, onboarding funnels, trade-offs)',
        role: 'DA Core',
        link: { label: 'Open Case Studies', route: { section: 'cases' } },
      },
      {
        id: 'p2-project',
        text: 'Ship 1 end-to-end portfolio project (SQL + Python/Pandas + clear business insight README)',
        role: 'Shared',
      },
    ],
  },
  {
    id: 'phase-3',
    title: 'Phase 3: Interview Sprint',
    timeframe: 'May – Jun 2027 (Pre-Application Peak)',
    goal: 'Move from solving slowly to solving cleanly under 25–30 minute screen pressure across Hard SQL, DS stats code, and A/B test cases.',
    tasks: [
      {
        id: 'p3-sql-hard',
        text: 'Solve all 12 Hard SQL problems (streaks, percentiles, sessionization, A/B lift, sweep-line)',
        role: 'Shared',
        link: { label: 'Open SQL Studio', route: { section: 'sql' } },
      },
      {
        id: 'p3-py-stats',
        text: 'Solve all 14 Stats / ML Python problems (AUC, SRM, log loss, OLS, k-means, bootstrap CI)',
        role: 'DS Core',
        link: { label: 'Open Python Lab', route: { section: 'python' } },
      },
      {
        id: 'p3-cases-all',
        text: 'Complete all 20 Case Studies (A/B design, causal inference, multiple testing, holdouts)',
        role: 'DS Core',
        link: { label: 'Open Case Studies', route: { section: 'cases' } },
      },
      {
        id: 'p3-mocks',
        text: 'Run 3 timed mock screens out loud (explain approach BEFORE coding, state assumptions & edge cases)',
        role: 'Shared',
      },
      {
        id: 'p3-star',
        text: 'Draft 5 STAR behavioral stories (ambiguity, mistake/bug, conflict, impact, proudest analysis)',
        role: 'Shared',
      },
    ],
  },
  {
    id: 'phase-4',
    title: 'Phase 4: Apply & Interview',
    timeframe: 'Jul – Sep 2027 (Summer 2028 Internship Cycle)',
    goal: 'Apply early as Summer 2028 portals open while keeping SQL, Python, probability, and case intuition sharp on a low-stress weekly cadence.',
    tasks: [
      {
        id: 'p4-apply',
        text: 'Submit applications within 48 hours of openings (big tech, fintech, retail, health, startups)',
        role: 'Shared',
      },
      {
        id: 'p4-weekly',
        text: 'Weekly maintenance loop: 2 SQL + 2 Python + 1 Case Study + 1 Stat 134 weak-spot drill',
        role: 'Shared',
        link: { label: 'Weak-Spot Drill', route: { section: 'stat134', view: 'exams' } },
      },
      {
        id: 'p4-referrals',
        text: 'Reach out to 10+ Berkeley alumni / Data 8/100 TAs for coffee chats and referrals',
        role: 'Shared',
      },
      {
        id: 'p4-retro',
        text: 'Keep a post-interview retro note after every OA or screen to patch recurring weak spots',
        role: 'Shared',
      },
    ],
  },
];
