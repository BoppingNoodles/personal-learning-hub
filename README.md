# Personal Learning Hub — UC Berkeley & DA/DS Prep

**Live site:** https://boppingnoodles.github.io/personal-learning-hub/

A unified personal study and internship prep hub combining **UC Berkeley Stat 134** (aligned to Harvard Stat 110 / Blitzstein & Hwang) with a **Summer 2028 Data Analyst / Data Science Internship Prep** workspace.

## What’s inside

### 1. UC Berkeley Courses
- **Stat 134: Concepts of Probability** — 11 Data 8/100–bridged lectures with interactive Quick Checks and collapsible Go Deeper proofs, 11 interactive probability simulators, dynamic mastery quizzes with a collapsible side formula sheet, mock exams (Midterm 1, Midterm 2, Cumulative Final, Weak-Spot Drill), and a Distributions & Stat 110 ↔ 134 cheat sheet.
- **Upcoming course shelf** — add placeholder slots for future Berkeley courses (e.g., Stat 135, Data 101, CS 61B) persisted in `localStorage`.

### 2. DA / DS Interview Prep (Target: July 2027 for Summer 2028)
- **Structured Learning Path & Timeline** — a 6-stage, 20-concept **Step 0 → Interview-Ready** curriculum mapping all **120** problems with live auto-computed progress and prerequisite notes, alongside the 4-phase Dec 2026–Jul 2027 **Timeline** checklist (both filterable by `Shared`, `DA Core`, and `DS Core`).
- **SQL (50 problems)** — 18 Easy, 20 Medium, 12 Hard grouped by concept in **SQLite 3 WASM (`sql.js`)**, with a dedicated selection screen, full-screen problem view, live schema previews, `Ctrl+Enter` to run, and auto-grading against **1 visible + 3 hidden edge-case databases** per problem (200 DB checks).
- **Python (50 problems)** — 18 pure Python, 18 Pandas, and 14 Stats / ML (24 Easy, 20 Medium, 6 Hard) with LeetCode-style function/class stubs, `Ctrl+Enter` to run, and lazy-loaded **Pyodide** (WebAssembly Python) grading across **2–4 test cases** per problem (144 assertions).
- **Case studies (20 cases)** — 5 Easy, 10 Medium, 5 Hard covering metric definition & debugging, dashboards, data quality, funnels, product trade-offs, A/B testing, SRM, novelty, multiple testing, causal inference, and ML systems, with saved worksheets, self-check rubrics, sample answers, a **Reset** button with confirmation, and an A/B testing reference table.

### 3. Persistence, Settings & UI
- Everything auto-saves in `localStorage` (`stat134_prep_state_v1`, `learning_hub_state_v1`, `stat134_prep_theme_v1`, `stat134_prep_formulas_open_v1`, and `learning_hub_sidebar_collapsed_v1`).
- Collapsible left sidebar with a **Settings** menu for **Theme** (dark default / light), **Backup / Restore** JSON export/import (backwards-compatible with legacy Stat 134-only backups), and **Reset progress** with inline confirmation.

## Local development & tests

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

All 50 SQL reference solutions (across visible + 3 hidden DBs each) and the 120-problem curriculum mapping are verified in Vitest (`src/tests/sql.test.ts`).
