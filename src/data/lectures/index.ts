import type { ModuleLecture } from '../../types';
import { LECTURES_PART_1 } from './part1';
import { LECTURES_PART_2 } from './part2';

export const LECTURES: Record<string, ModuleLecture> = {
  ...LECTURES_PART_1,
  ...LECTURES_PART_2,
};
