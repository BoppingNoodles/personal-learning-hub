import type { ModuleLecture } from '../../types';
import { LECTURES_CH1_TO_3 } from './ch1to3';
import { LECTURES_CH4_TO_6 } from './ch4to6';
import { LECTURES_CH7_TO_9 } from './ch7to9';
import { LECTURES_CH10_TO_11 } from './ch10to11';

export const LECTURES: Record<string, ModuleLecture> = {
  ...LECTURES_CH1_TO_3,
  ...LECTURES_CH4_TO_6,
  ...LECTURES_CH7_TO_9,
  ...LECTURES_CH10_TO_11,
};
