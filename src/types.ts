export type Difficulty = 1 | 2 | 3;

export type ExamTag =
  | 'Midterm 1 style'
  | 'Midterm 2 style'
  | 'Final Exam style'
  | 'Pitman classic'
  | 'Stat 110 core';

export interface TableData {
  rowLabel: string;
  colLabel: string;
  rows: string[];
  cols: string[];
  cells: string[][]; // row x col values (rendered via MathText)
}

export interface QuizChoice {
  id: string;
  text: string; // Supports $KaTeX$
}

export interface BaseProblem {
  id: string; // unique template + seed key
  moduleId: string;
  subskillId: string;
  templateId: string;
  difficulty: Difficulty;
  examTag: ExamTag;
  prompt: string; // Supports $KaTeX$, $$display$$, **bold**
  table?: TableData;
  hint: string;
  solutionSteps: string[];
  answerDisplay: string; // KaTeX-formatted canonical answer for feedback
}

export interface MultipleChoiceProblem extends BaseProblem {
  kind: 'mcq';
  choices: QuizChoice[];
  correctChoiceId: string;
}

export interface NumericProblem extends BaseProblem {
  kind: 'numeric';
  correctValue: number;
  tolerance: number; // absolute tolerance (or relative check when large)
  relativeTolerance?: number;
  placeholder?: string;
  formatNote?: string;
}

export type Problem = MultipleChoiceProblem | NumericProblem;

export interface SubskillMeta {
  id: string;
  title: string;
  description: string;
}

export interface ModuleMeta {
  id: string;
  number: number; // 1..10 core, 11 bonus
  title: string;
  shortTitle: string;
  dayStart: number; // 1-indexed offset from winter break start
  dayEnd: number;
  optional?: boolean;
  stat110Ref: string;
  stat110ChapterUrl: string;
  pitmanRef: string;
  summary: string;
  examWeight: number; // relative weight in cumulative final
  subskills: SubskillMeta[];
}

export interface SubskillProgress {
  score: number; // 0..100
  attempts: number;
  correct: number;
  streak: number;
  recentResults: boolean[]; // last up to 5
  lastDifficulty: Difficulty;
  lastSeenAt: number;
  recentTemplateIds: string[];
}

export interface StudySettings {
  startDate: string; // YYYY-MM-DD (default 2026-12-21)
  semesterStart: string; // YYYY-MM-DD (default 2027-01-19)
}

export interface ExamRecord {
  id: string;
  mode: ExamMode;
  dateIso: string;
  score: number;
  total: number;
  durationSec: number;
}

export interface ProgressState {
  version: 1;
  subskills: Record<string, SubskillProgress>;
  lecturesRead: Record<string, boolean>;
  settings: StudySettings;
  examHistory: ExamRecord[];
  totalAnswered: number;
  totalCorrect: number;
  lastActiveModuleId: string | null;
}

export type ExamMode = 'final' | 'midterm1' | 'midterm2' | 'weakspots';

export type LectureBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'math'; tex: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'callout'; variant: 'trap' | 'example' | 'theorem'; title: string; body: string[]; math?: string }
  | { type: 'check'; question: string; hint?: string; answer: string }
  | { type: 'details'; title: string; body: string[]; math?: string }
  | { type: 'table'; headers: string[]; rows: string[][] };

export interface ModuleLecture {
  moduleId: string;
  estimatedMinutes: number;
  keyTakeaways: string[];
  stat110LectureNote: string;
  blocks: LectureBlock[];
}
