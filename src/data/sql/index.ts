import type { SqlProblem } from '../../types/hub';
import { SQL_EASY_PROBLEMS } from './easy';
import { SQL_EASY_EXTRA } from './easyExtra';
import { SQL_MED_HARD_PROBLEMS } from './medHard';
import { SQL_MEDIUM_EXTRA } from './mediumExtra';
import { SQL_HARD_EXTRA } from './hardExtra';
import { SQL_EXTRA_HIDDEN_TESTS } from './extraTests';

const existingMedium = SQL_MED_HARD_PROBLEMS.filter((p) => p.difficulty === 'Medium');
const existingHard = SQL_MED_HARD_PROBLEMS.filter((p) => p.difficulty === 'Hard');

const RAW_SQL_PROBLEMS: SqlProblem[] = [
  ...SQL_EASY_PROBLEMS,
  ...SQL_EASY_EXTRA,
  ...existingMedium,
  ...SQL_MEDIUM_EXTRA,
  ...existingHard,
  ...SQL_HARD_EXTRA,
];

export const SQL_PROBLEMS: SqlProblem[] = RAW_SQL_PROBLEMS.map((p) => ({
  ...p,
  extraHiddenSeeds: SQL_EXTRA_HIDDEN_TESTS[p.id] ?? p.extraHiddenSeeds ?? [],
}));
