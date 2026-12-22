# Stat 134 Winter Prep

An interactive study companion to build a rock-solid foundation for **UC Berkeley Stat 134 (Concepts of Probability)** over winter break, aligned chapter-by-chapter with **Harvard Stat 110** (*Introduction to Probability* by Blitzstein & Hwang, freely available at [probabilitybook.net](https://probabilitybook.net/)).

## What’s inside

- **2-days-per-chapter study plan** (10 core modules spanning Dec 21, 2026 – Jan 9, 2027, leaving 9 buffer days before Spring 2027 instruction starts on Jan 19, plus an optional Markov Chains preview).
- **Concise, intuition-first lectures** with KaTeX math, worked examples, and explicit **Stat 110 vs Pitman (Stat 134)** notation trap callouts (e.g., Geometric/Negative Binomial support shift, Adam/Eve vs Tower/Total Variance, rate vs scale).
- **Interactive labs in every module**: Birthday/hat-matching Monte Carlo simulator, Bayes unit-square area explorer, Bin vs HGeom & Geom (110 vs 134) plotter, Binomial→Poisson convergence, Normal Φ(z) & Exponential memorylessness, MGF tangent slope, Bivariate Normal regression slice, Beta–Binomial Bayesian updater, Adam/Eve variance splitter, CLT & Poisson thinning timeline, and a 2-state Markov chain walker.
- **Dynamic infinite mastery quizzes**: parameterized generators produce fresh problem variants inspired by past UC Berkeley Stat 134 midterms and finals. Weak and missed subskills return automatically with new numbers until every subskill reaches mastery.
- **Safe math expression input**: enter decimals (`0.375`), fractions (`3/8`), or symbolic expressions like `1 - e^-2`, `choose(5, 2) / 2^5`, or `Phi(1.5) - Phi(-1)` with live preview.
- **Cumulative mock exams**: full 12-problem Final blueprint, Midterm 1 (Ch 1–4), Midterm 2 (Ch 5–8), and a Weak-Spot Repair Drill, with optional timer, per-module breakdown, worked solutions, and links to real archived exams ([TBP Stat 134 Archive](https://membrane.tbp.berkeley.edu/courses/stat_134), [stat134.org](https://stat134.org)).
- **Local persistence & backup**: progress auto-saves in `localStorage` with JSON export/import.

## Local development

```bash
npm install
npm run dev
```

## Checks & tests

```bash
npm run typecheck
npm test
npm run build
```

## Textbook & exam attribution

All lecture prose and interactive generators are original educational content written to complement — not reproduce — *Introduction to Probability* (Blitzstein & Hwang, 2nd Ed.) and *Probability* (Jim Pitman).
