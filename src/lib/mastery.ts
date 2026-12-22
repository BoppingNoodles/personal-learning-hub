import type { Difficulty, ModuleMeta, ProgressState, SubskillProgress } from '../types';
import { CORE_MODULES, MODULES } from '../data/modules';

export const STORAGE_KEY = 'stat134_prep_state_v1';
export const MASTERY_SCORE_THRESHOLD = 85;
export const MASTERY_MIN_CORRECT = 3;

export function createEmptySubskill(): SubskillProgress {
  return {
    score: 0,
    attempts: 0,
    correct: 0,
    streak: 0,
    recentResults: [],
    lastDifficulty: 1,
    lastSeenAt: 0,
    recentTemplateIds: [],
  };
}

export function createInitialProgress(): ProgressState {
  return {
    version: 1,
    subskills: {},
    lecturesRead: {},
    settings: {
      startDate: '2026-12-21',
      semesterStart: '2027-01-19',
    },
    examHistory: [],
    totalAnswered: 0,
    totalCorrect: 0,
    lastActiveModuleId: null,
  };
}

export function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (!parsed || parsed.version !== 1) return createInitialProgress();
    return {
      ...createInitialProgress(),
      ...parsed,
      settings: {
        ...createInitialProgress().settings,
        ...(parsed.settings ?? {}),
      },
      subskills: parsed.subskills ?? {},
      lecturesRead: parsed.lecturesRead ?? {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getSubskillProgress(state: ProgressState, subskillId: string): SubskillProgress {
  return state.subskills[subskillId] ?? createEmptySubskill();
}

export function isSubskillMastered(p: SubskillProgress): boolean {
  const lastTwo = p.recentResults.slice(-2);
  return (
    p.score >= MASTERY_SCORE_THRESHOLD &&
    p.correct >= MASTERY_MIN_CORRECT &&
    lastTwo.length >= 2 &&
    lastTwo.every(Boolean)
  );
}

export function getModuleMastery(state: ProgressState, mod: ModuleMeta) {
  let masteredCount = 0;
  let scoreSum = 0;
  for (const s of mod.subskills) {
    const p = getSubskillProgress(state, s.id);
    if (isSubskillMastered(p)) masteredCount++;
    scoreSum += p.score;
  }
  const avgScore = mod.subskills.length ? Math.round(scoreSum / mod.subskills.length) : 0;
  return {
    masteredCount,
    totalCount: mod.subskills.length,
    avgScore,
    isMastered: masteredCount === mod.subskills.length && mod.subskills.length > 0,
  };
}

export function getOverallMastery(state: ProgressState) {
  const coreSubskills = CORE_MODULES.flatMap((m) => m.subskills);
  let mastered = 0;
  let scoreSum = 0;
  for (const s of coreSubskills) {
    const p = getSubskillProgress(state, s.id);
    if (isSubskillMastered(p)) mastered++;
    scoreSum += p.score;
  }
  return {
    mastered,
    total: coreSubskills.length,
    pct: coreSubskills.length ? Math.round(scoreSum / coreSubskills.length) : 0,
  };
}

export function recordSubskillAttempt(
  state: ProgressState,
  subskillId: string,
  templateId: string,
  isCorrect: boolean,
  usedHint: boolean
): ProgressState {
  const prev = getSubskillProgress(state, subskillId);
  const now = Date.now();
  let nextScore = prev.score;
  let nextStreak = prev.streak;
  let nextDiff: Difficulty = prev.lastDifficulty;

  if (isCorrect) {
    const baseGain = usedHint ? 18 : prev.lastDifficulty === 3 ? 34 : prev.lastDifficulty === 2 ? 32 : 30;
    const streakBonus = Math.min(8, prev.streak * 4);
    nextScore = Math.min(100, prev.score + baseGain + streakBonus);
    nextStreak = usedHint ? prev.streak : prev.streak + 1;
    if (!usedHint) {
      if (nextStreak >= 2) nextDiff = 3;
      else if (nextStreak === 1) nextDiff = 2;
    }
  } else {
    nextScore = Math.max(0, prev.score - 16);
    nextStreak = 0;
    nextDiff = prev.lastDifficulty > 1 ? ((prev.lastDifficulty - 1) as Difficulty) : 1;
  }

  const nextRecent = [...prev.recentResults, isCorrect && !usedHint].slice(-5);
  const nextTemplates = [...prev.recentTemplateIds, templateId].slice(-4);

  return {
    ...state,
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (isCorrect ? 1 : 0),
    subskills: {
      ...state.subskills,
      [subskillId]: {
        score: nextScore,
        attempts: prev.attempts + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        streak: nextStreak,
        recentResults: nextRecent,
        lastDifficulty: nextDiff,
        lastSeenAt: now,
        recentTemplateIds: nextTemplates,
      },
    },
  };
}

// Adaptive next-subskill selector:
// Keeps drilling unmastered subskills, prioritizes recent misses and lowest score,
// avoids repeating the exact same subskill back-to-back whenever possible.
export function pickNextSubskill(
  state: ProgressState,
  candidateSubskillIds: string[],
  lastSubskillId: string | null,
  randomValue = Math.random()
): { subskillId: string; targetDifficulty: Difficulty } {
  const pool =
    candidateSubskillIds.length > 1 && lastSubskillId
      ? candidateSubskillIds.filter((id) => id !== lastSubskillId)
      : candidateSubskillIds;

  const weighted = pool.map((id) => {
    const p = getSubskillProgress(state, id);
    const mastered = isSubskillMastered(p);
    let weight = mastered ? 0.12 : 1.0 + (100 - p.score) / 35;
    if (p.attempts === 0) weight += 1.4; // introduce unseen subskills early
    const lastResult = p.recentResults[p.recentResults.length - 1];
    if (p.attempts > 0 && lastResult === false) weight += 2.2; // bring back missed concepts quickly
    const targetDifficulty: Difficulty = mastered
      ? 3
      : p.streak >= 2
      ? 3
      : p.streak === 1 || p.score >= 55
      ? 2
      : 1;
    return { id, weight, targetDifficulty };
  });

  // If all are mastered, pick evenly at level 3 (endless exam drill mode!)
  const totalWeight = weighted.reduce((acc, w) => acc + w.weight, 0);
  let r = randomValue * totalWeight;
  for (const w of weighted) {
    r -= w.weight;
    if (r <= 0) return { subskillId: w.id, targetDifficulty: w.targetDifficulty };
  }
  const fallback = weighted[weighted.length - 1];
  return { subskillId: fallback.id, targetDifficulty: fallback.targetDifficulty };
}

export function getWeakestSubskills(state: ProgressState, limit = 8): string[] {
  const allCore = CORE_MODULES.flatMap((m) => m.subskills.map((s) => s.id));
  return allCore
    .slice()
    .sort((a, b) => {
      const pa = getSubskillProgress(state, a);
      const pb = getSubskillProgress(state, b);
      const ma = isSubskillMastered(pa) ? 1 : 0;
      const mb = isSubskillMastered(pb) ? 1 : 0;
      if (ma !== mb) return ma - mb;
      if (pa.score !== pb.score) return pa.score - pb.score;
      return pa.attempts - pb.attempts;
    })
    .slice(0, limit);
}

export function getRecommendedDateRange(startDateIso: string, dayStart: number, dayEnd: number): string {
  const base = new Date(`${startDateIso}T12:00:00`);
  if (Number.isNaN(base.getTime())) return `Days ${dayStart}–${dayEnd}`;
  const d1 = new Date(base.getTime() + (dayStart - 1) * 86400000);
  const d2 = new Date(base.getTime() + (dayEnd - 1) * 86400000);
  const fmtDate = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmtDate(d1)} – ${fmtDate(d2)}`;
}

export function getDaysUntil(targetIso: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const target = new Date(`${targetIso}T12:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.max(0, Math.round((target.getTime() - today.getTime()) / 86400000));
}

export function getCurrentStudyDay(startIso: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const start = new Date(`${startIso}T12:00:00`);
  if (Number.isNaN(start.getTime())) return 1;
  return Math.floor((today.getTime() - start.getTime()) / 86400000) + 1;
}

export function findRecommendedModule(state: ProgressState): ModuleMeta {
  for (const m of MODULES) {
    if (m.optional) continue;
    if (!getModuleMastery(state, m).isMastered) return m;
  }
  return MODULES[0];
}
