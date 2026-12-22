import type { SqlProblem } from '../../types/hub';
import { SQL_EASY_PROBLEMS } from './easy';
import { SQL_EASY_EXTRA } from './easyExtra';
import { SQL_MED_HARD_PROBLEMS } from './medHard';
import { SQL_MEDIUM_EXTRA } from './mediumExtra';
import { SQL_HARD_EXTRA } from './hardExtra';

const existingMedium = SQL_MED_HARD_PROBLEMS.filter((p) => p.difficulty === 'Medium');
const existingHard = SQL_MED_HARD_PROBLEMS.filter((p) => p.difficulty === 'Hard');

export const SQL_PROBLEMS: SqlProblem[] = [
  ...SQL_EASY_PROBLEMS,
  ...SQL_EASY_EXTRA,
  ...existingMedium,
  ...SQL_MEDIUM_EXTRA,
  ...existingHard,
  ...SQL_HARD_EXTRA,
];
