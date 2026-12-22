export type RoleTag = 'Shared' | 'DA Core' | 'DS Core';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type PythonCategory = 'Python' | 'Pandas' | 'Stats / ML';

export interface SqlTableSchema {
  name: string;
  columns: { name: string; type: string }[];
}

export interface SqlProblem {
  id: string;
  title: string;
  difficulty: DifficultyLevel;
  role: RoleTag;
  sourceStyle: string; // e.g. "DataLemur style", "LeetCode SQL style", "Original"
  tags: string[];
  prompt: string; // Supports $KaTeX$ and **bold** and `code`
  schemaSql: string;
  seedSql: string;
  hiddenSeedSql: string;
  extraHiddenSeeds?: { label: string; seedSql: string }[];
  tables: SqlTableSchema[];
  orderSensitive: boolean;
  starterSql: string;
  solutionSql: string;
  hint: string;
  explanation: string;
}

export interface PythonTestCase {
  name: string;
  code: string; // Executed after student code; should raise AssertionError on mismatch
}

export interface PythonProblem {
  id: string;
  title: string;
  difficulty: DifficultyLevel;
  role: RoleTag;
  category: PythonCategory;
  sourceStyle: string;
  tags: string[];
  needsPandas?: boolean;
  needsNumpy?: boolean;
  prompt: string;
  starterCode: string;
  solutionCode: string;
  hint: string;
  explanation: string;
  tests: PythonTestCase[];
}

export interface CaseSection {
  id: string;
  prompt: string;
  placeholder: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  role: RoleTag;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  category: string;
  context: string;
  dataSnapshot?: { label: string; value: string }[];
  sections: CaseSection[];
  rubric: string[];
  sampleAnswer: { heading: string; bullets: string[] }[];
  stat134Link?: { moduleId: string; label: string };
}

export interface RoadmapTask {
  id: string;
  text: string;
  role: RoleTag;
  link?: { label: string; route: HubRoute };
}

export interface RoadmapPhase {
  id: string;
  title: string;
  timeframe: string;
  goal: string;
  tasks: RoadmapTask[];
}

export interface CaseProgress {
  completed: boolean;
  notes: Record<string, string>;
  checkedRubric: number[];
}

export interface HubState {
  version: 1;
  sqlSolved: Record<string, boolean>;
  sqlDrafts: Record<string, string>;
  pythonSolved: Record<string, boolean>;
  pythonDrafts: Record<string, string>;
  cases: Record<string, CaseProgress>;
  roadmapDone: Record<string, boolean>;
  futureCourses: { id: string; code: string; title: string; term: string }[];
}

export type HubRoute =
  | { section: 'hub' }
  | { section: 'courses' }
  | { section: 'stat134'; view: 'overview' | 'exams' | 'reference' }
  | { section: 'stat134'; view: 'module'; moduleId: string; tab: 'lecture' | 'lab' | 'quiz' }
  | { section: 'roadmap' }
  | { section: 'sql'; problemId?: string }
  | { section: 'python'; problemId?: string }
  | { section: 'cases'; caseId?: string };
