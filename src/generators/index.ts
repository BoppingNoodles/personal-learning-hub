import type { Difficulty, ExamMode, Problem, ProgressState } from '../types';
import { createRng } from '../lib/math';
import { CORE_MODULES, getModuleById } from '../data/modules';
import { getWeakestSubskills } from '../lib/mastery';
import type { GeneratorSpec } from './helpers';
import { CH1_TO_5_GENERATORS } from './ch1to5';
import { CH6_TO_11_GENERATORS } from './ch6to11';

export const ALL_GENERATORS: GeneratorSpec[] = [
  ...CH1_TO_5_GENERATORS,
  ...CH6_TO_11_GENERATORS,
];

let nonceCounter = 1;

export function makeFreshSeed(): number {
  nonceCounter += 1;
  return (Date.now() ^ (nonceCounter * 2654435761) ^ Math.floor(Math.random() * 1e9)) >>> 0;
}

export function generateProblemForSubskill(
  subskillId: string,
  targetDifficulty: Difficulty,
  avoidTemplateIds: string[] = [],
  seed = makeFreshSeed()
): Problem {
  const rng = createRng(seed);
  const matching = ALL_GENERATORS.filter((g) => g.subskillId === subskillId);
  if (matching.length === 0) {
    throw new Error(`No generator found for subskill "${subskillId}"`);
  }
  const notAvoided = matching.filter((g) => !avoidTemplateIds.includes(g.templateId));
  const pool = notAvoided.length > 0 ? notAvoided : matching;
  const inDiff = pool.filter(
    (g) => targetDifficulty >= g.minDifficulty && targetDifficulty <= g.maxDifficulty
  );
  const spec = rng.pick(inDiff.length > 0 ? inDiff : pool);
  const clampedDiff = Math.min(spec.maxDifficulty, Math.max(spec.minDifficulty, targetDifficulty)) as Difficulty;
  return spec.generate(rng, seed, clampedDiff);
}

// Generate an exam blueprint inspired by UC Berkeley Stat 134 past midterms & finals.
export function generateExam(mode: ExamMode, state: ProgressState, baseSeed = makeFreshSeed()): Problem[] {
  const rng = createRng(baseSeed);
  let subskillList: string[];

  if (mode === 'midterm1') {
    // Chapters 1–4 (7 problems, 60 min style)
    subskillList = [
      'ch1-comb',
      'ch1-inclexcl',
      'ch2-ltp',
      'ch2-bayes',
      'ch3-binhyp',
      'ch4-indicators',
      'ch4-poisson',
    ];
  } else if (mode === 'midterm2') {
    // Chapters 5–8 (7 problems, 60 min style)
    subskillList = [
      'ch5-pdfcdf',
      'ch5-normal',
      'ch6-id',
      'ch7-table',
      'ch7-cont',
      'ch8-beta',
      'ch8-order',
    ];
  } else if (mode === 'weakspots') {
    subskillList = getWeakestSubskills(state, 8);
  } else {
    // Full Cumulative Final Exam (12 problems across all 10 core modules)
    const picked = [
      rng.pick(['ch1-sampling', 'ch1-comb', 'ch1-inclexcl']),
      'ch2-bayes',
      rng.pick(['ch3-binhyp', 'ch3-geonb']),
      'ch4-indicators',
      rng.pick(['ch4-poisson', 'ch4-lotus']),
      rng.pick(['ch5-unifexp', 'ch5-normal']),
      rng.pick(['ch6-deriv', 'ch6-sums']),
      rng.pick(['ch7-table', 'ch7-cont']),
      rng.pick(['ch7-bvn', 'ch8-gamma']),
      rng.pick(['ch8-beta', 'ch8-order']),
      rng.pick(['ch9-adam', 'ch9-eve', 'ch9-randomsum']),
      rng.pick(['ch10-clt', 'ch10-ppthin']),
    ];
    subskillList = picked;
  }

  return subskillList.map((sid, idx) => {
    const diff: Difficulty = mode === 'final' ? (idx % 3 === 0 ? 2 : 3) : 2;
    const s = (baseSeed + (idx + 1) * 7919) >>> 0;
    return generateProblemForSubskill(sid, diff, [], s);
  });
}

export function getExamMeta(mode: ExamMode) {
  switch (mode) {
    case 'midterm1':
      return {
        title: 'Midterm 1 Practice Exam',
        subtitle: 'Chapters 1–4: counting, Bayes, discrete RVs, indicators, and Poisson',
        minutes: 60,
        count: 7,
      };
    case 'midterm2':
      return {
        title: 'Midterm 2 Practice Exam',
        subtitle: 'Chapters 5–8: continuous RVs, MGFs, joint distributions, Gamma, and Beta',
        minutes: 60,
        count: 7,
      };
    case 'weakspots':
      return {
        title: 'Weak-Spot Repair Drill',
        subtitle: 'Pulls your 8 lowest-mastery subskills across the course',
        minutes: 45,
        count: 8,
      };
    case 'final':
      return {
        title: 'Cumulative Mock Final Exam',
        subtitle: '12 freshly generated problems spanning all 10 core Stat 134 modules',
        minutes: 120,
        count: 12,
      };
  }
}

export function verifyCoverage() {
  const missing: string[] = [];
  for (const mod of CORE_MODULES) {
    for (const s of mod.subskills) {
      if (!ALL_GENERATORS.some((g) => g.subskillId === s.id)) {
        missing.push(s.id);
      }
    }
  }
  return { missing, totalTemplates: ALL_GENERATORS.length, modCount: getModuleById('ch1-counting') ? CORE_MODULES.length : 0 };
}
