import type { Difficulty, MultipleChoiceProblem, NumericProblem, Problem, QuizChoice } from '../types';
import type { Rng } from '../lib/math';

export interface GeneratorSpec {
  templateId: string;
  subskillId: string;
  moduleId: string;
  minDifficulty: Difficulty;
  maxDifficulty: Difficulty;
  generate: (rng: Rng, seed: number, difficulty: Difficulty) => Problem;
}

export function buildMcq(
  base: Omit<MultipleChoiceProblem, 'kind' | 'choices' | 'correctChoiceId'>,
  rng: Rng,
  correctText: string,
  distractors: string[]
): MultipleChoiceProblem {
  // Deduplicate distractor strings against correctText and each other
  const seen = new Set<string>([correctText.trim()]);
  const uniqueDistractors: string[] = [];
  for (const d of distractors) {
    const k = d.trim();
    if (!seen.has(k)) {
      seen.add(k);
      uniqueDistractors.push(d);
    }
  }
  const rawChoices = [
    { text: correctText, isCorrect: true },
    ...uniqueDistractors.slice(0, 3).map((text) => ({ text, isCorrect: false })),
  ];
  const shuffled = rng.shuffle(rawChoices);
  const labels = ['A', 'B', 'C', 'D'];
  const choices: QuizChoice[] = shuffled.map((c, idx) => ({ id: labels[idx], text: c.text }));
  const correctIdx = shuffled.findIndex((c) => c.isCorrect);
  return {
    ...base,
    kind: 'mcq',
    choices,
    correctChoiceId: labels[correctIdx >= 0 ? correctIdx : 0],
  };
}

export function buildNumeric(
  base: Omit<NumericProblem, 'kind'>
): NumericProblem {
  return {
    ...base,
    kind: 'numeric',
  };
}
