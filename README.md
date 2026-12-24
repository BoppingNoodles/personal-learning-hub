# Personal Learning Hub — UC Berkeley & DA/DS Prep

**Live site:** https://boppingnoodles.github.io/personal-learning-hub/

A unified personal study and internship prep hub combining **UC Berkeley Stat 134** (aligned to Harvard Stat 110 / Blitzstein & Hwang) with a **Summer 2028 Data Analyst / Data Science Internship Prep** workspace.

## What’s inside

### 1. UC Berkeley Courses
- **Stat 134: Concepts of Probability** — 11 Data 8/100–bridged lectures with interactive Quick Checks and collapsible Go Deeper proofs, 11 interactive probability simulators, dynamic mastery quizzes with a collapsible side formula sheet, mock exams (Midterm 1, Midterm 2, Cumulative Final, Weak-Spot Drill), and a Distributions & Stat 110 ↔ 134 cheat sheet.
- **Upcoming course shelf** — add placeholder slots for future Berkeley courses (e.g., Stat 135, Data 101, CS 61B) persisted in `localStorage`.

### 2. DA / DS Interview Prep (Target: July 2027 for Summer 2028)
- **4-Phase Roadmap** — Dec 2026 through July 2027 milestones tagged `Shared`, `DA Core`, and `DS Core`, with persistent checkboxes and direct links into each studio.
- **SQL Interview Studio (16 problems)** — real in-browser **SQLite 3 WASM (`sql.js`)** with live schema previews, `Ctrl+Enter` execution, and auto-grading against both visible and hidden edge-case databases.
- **Python & Pandas Lab (14 problems)** — pure Python, Pandas data wrangling, and DS/Stats functions graded via lazy-loaded **Pyodide** (WebAssembly Python) with per-test-case feedback.
- **Case Studies & A/B Tests (8 cases)** — metric debugging, A/B design, unit economics, Bayes fraud precision, Simpson’s paradox, SUTVA/network effects, executive memo, and Sample Ratio Mismatch, with saved structured worksheets, self-check rubrics, and an A/B testing cheat sheet.

### 3. Persistence & Backups
- Everything auto-saves in `localStorage` (`stat134_prep_state_v1` and `learning_hub_state_v1`), with a unified **Backup / Restore** JSON export/import in the sidebar footer (also backwards-compatible with legacy Stat 134-only backups!).
- Default dark mode with Light/Dark toggle.

## Local development & tests

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

All SQL reference solutions are verified directly against `public/sql-wasm.wasm` inside Vitest (`src/tests/sql.test.ts`).
