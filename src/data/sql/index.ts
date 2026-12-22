import type { SqlProblem } from '../../types/hub';
import { SQL_EASY_PROBLEMS } from './easy';
import { SQL_MED_HARD_PROBLEMS } from './medHard';

export const SQL_PROBLEMS: SqlProblem[] = [
  ...SQL_EASY_PROBLEMS,
  ...SQL_MED_HARD_PROBLEMS,
];
