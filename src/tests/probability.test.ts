import { describe, expect, it } from 'vitest';
import {
  betaPdf,
  binomialCdf,
  binomialPmf,
  birthdayMatchProb,
  choose,
  createRng,
  derangementProb,
  gammaPdf,
  hypergeomPmf,
  poissonPmf,
  stdNormalCdf,
} from '../lib/math';
import { evaluateExpression } from '../lib/expr';
import {
  ALL_GENERATORS,
  generateExam,
  generateProblemForSubskill,
  verifyCoverage,
} from '../generators';
import { CORE_MODULES, MODULES } from '../data/modules';
import { LECTURES } from '../data/lectures';
import { MODULE_FORMULAS } from '../data/formulas';
import {
  createInitialProgress,
  getModuleMastery,
  isSubskillMastered,
  pickNextSubskill,
  recordSubskillAttempt,
} from '../lib/mastery';

describe('math library invariants', () => {
  it('computes combinatorics accurately', () => {
    expect(choose(5, 2)).toBe(10);
    expect(choose(10, 0)).toBe(1);
    expect(choose(10, 10)).toBe(1);
    expect(choose(52, 5)).toBe(2598960);
  });

  it('normalizes Binomial, Hypergeometric, and Poisson PMFs to 1', () => {
    expect(binomialCdf(8, 8, 0.35)).toBeCloseTo(1, 10);
    let hgSum = 0;
    for (let k = 0; k <= 4; k++) hgSum += hypergeomPmf(k, 12, 5, 4);
    expect(hgSum).toBeCloseTo(1, 10);
    let pSum = 0;
    for (let k = 0; k <= 40; k++) pSum += poissonPmf(k, 3.5);
    expect(pSum).toBeCloseTo(1, 8);
  });

  it('matches known normal, birthday, and derangement values', () => {
    expect(stdNormalCdf(0)).toBeCloseTo(0.5, 6);
    expect(stdNormalCdf(1.96)).toBeCloseTo(0.975, 3);
    expect(stdNormalCdf(-1)).toBeCloseTo(1 - stdNormalCdf(1), 6);
    expect(birthdayMatchProb(23)).toBeGreaterThan(0.5);
    expect(birthdayMatchProb(22)).toBeLessThan(0.5);
    expect(derangementProb(10)).toBeCloseTo(1 / Math.E, 6);
    expect(binomialPmf(2, 5, 0.4)).toBeCloseTo(0.3456, 6);
    expect(gammaPdf(1, 1, 1)).toBeCloseTo(Math.exp(-1), 6);
    expect(betaPdf(0.5, 2, 2)).toBeCloseTo(1.5, 6);
  });
});

describe('safe math expression parser', () => {
  it('evaluates arithmetic, fractions, powers, factorials, and probability functions', () => {
    expect(evaluateExpression('3/8')).toEqual({ ok: true, value: 0.375 });
    const e1 = evaluateExpression('1 - e^-2');
    expect(e1.ok && e1.value).toBeCloseTo(1 - Math.exp(-2), 8);
    const phi = evaluateExpression('Phi(1) - Phi(-1)');
    expect(phi.ok && phi.value).toBeCloseTo(0.682689, 5);
    const ch = evaluateExpression('choose(5, 2) / 2^5');
    expect(ch.ok && ch.value).toBeCloseTo(10 / 32, 8);
    const f = evaluateExpression('5!');
    expect(f.ok && f.value).toBe(120);
    const imp = evaluateExpression('2pi');
    expect(imp.ok && imp.value).toBeCloseTo(2 * Math.PI, 8);
  });

  it('rejects malformed input cleanly without throwing', () => {
    expect(evaluateExpression('').ok).toBe(false);
    expect(evaluateExpression('1/0').ok).toBe(false);
    expect(evaluateExpression('alert(1)').ok).toBe(false);
    expect(evaluateExpression('2 + (3').ok).toBe(false);
  });
});

describe('dynamic generator suite and curriculum coverage', () => {
  it('covers every core subskill and ships a lecture for every module', () => {
    const cov = verifyCoverage();
    expect(cov.missing).toEqual([]);
    for (const mod of MODULES) {
      expect(LECTURES[mod.id], `missing lecture for ${mod.id}`).toBeDefined();
      expect(LECTURES[mod.id].blocks.length).toBeGreaterThan(2);
      expect(MODULE_FORMULAS[mod.id]?.length ?? 0, `missing formulas for ${mod.id}`).toBeGreaterThanOrEqual(4);
    }
    expect(CORE_MODULES.length).toBe(10);
  });

  it('generates valid problems across 50 seeds per template', () => {
    for (const spec of ALL_GENERATORS) {
      for (let seed = 1; seed <= 50; seed++) {
        const diff = ((seed % 3) + 1) as 1 | 2 | 3;
        const clamped = Math.min(spec.maxDifficulty, Math.max(spec.minDifficulty, diff)) as 1 | 2 | 3;
        const p = spec.generate(createRng(seed * 997 + spec.templateId.length), seed, clamped);
        expect(p.prompt.length).toBeGreaterThan(15);
        expect(p.solutionSteps.length).toBeGreaterThan(0);
        if (p.kind === 'numeric') {
          expect(Number.isFinite(p.correctValue), `${spec.templateId} seed ${seed} non-finite`).toBe(true);
        } else {
          expect(p.choices.length, `${spec.templateId} seed ${seed} wrong choice count`).toBe(4);
          const unique = new Set(p.choices.map((c) => c.text.trim()));
          expect(unique.size, `${spec.templateId} seed ${seed} duplicate choices`).toBe(4);
          expect(p.choices.some((c) => c.id === p.correctChoiceId)).toBe(true);
        }
      }
    }
  });

  it('produces full exam blueprints cleanly', () => {
    const state = createInitialProgress();
    for (const mode of ['final', 'midterm1', 'midterm2', 'weakspots'] as const) {
      const exam = generateExam(mode, state, 12345);
      expect(exam.length).toBeGreaterThanOrEqual(7);
      const ids = new Set(exam.map((e) => e.id));
      expect(ids.size).toBe(exam.length);
    }
  });
});

describe('adaptive mastery engine', () => {
  it('reaches mastery after 3 clean correct answers and drops on a miss', () => {
    let state = createInitialProgress();
    const sid = 'ch1-sampling';
    for (let i = 0; i < 3; i++) {
      state = recordSubskillAttempt(state, sid, `t${i}`, true, false);
    }
    expect(isSubskillMastered(state.subskills[sid])).toBe(true);

    // A miss drops streak and removes mastery until rebuilt
    state = recordSubskillAttempt(state, sid, 't3', false, false);
    expect(isSubskillMastered(state.subskills[sid])).toBe(false);
    expect(state.subskills[sid].streak).toBe(0);

    // Adaptive picker avoids repeating last subskill and prioritizes unmastered ones
    const mod = MODULES[0];
    const picked = pickNextSubskill(state, mod.subskills.map((s) => s.id), sid, 0.2);
    expect(picked.subskillId).not.toBe(sid);
    expect(getModuleMastery(state, mod).isMastered).toBe(false);

    // Can still generate a fresh problem for any subskill
    const prob = generateProblemForSubskill(picked.subskillId, picked.targetDifficulty, [], 999);
    expect(prob.subskillId).toBe(picked.subskillId);
  });
});
