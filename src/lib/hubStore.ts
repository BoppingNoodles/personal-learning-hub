import type { CaseProgress, HubState } from '../types/hub';

export const HUB_STORAGE_KEY = 'learning_hub_state_v1';

export function createInitialHubState(): HubState {
  return {
    version: 1,
    sqlSolved: {},
    sqlDrafts: {},
    pythonSolved: {},
    pythonDrafts: {},
    cases: {},
    roadmapDone: {},
    futureCourses: [],
  };
}

export function loadHubState(): HubState {
  try {
    const raw = window.localStorage.getItem(HUB_STORAGE_KEY);
    if (!raw) return createInitialHubState();
    const parsed = JSON.parse(raw) as Partial<HubState>;
    if (!parsed || parsed.version !== 1) return createInitialHubState();
    return {
      ...createInitialHubState(),
      ...parsed,
      sqlSolved: parsed.sqlSolved ?? {},
      sqlDrafts: parsed.sqlDrafts ?? {},
      pythonSolved: parsed.pythonSolved ?? {},
      pythonDrafts: parsed.pythonDrafts ?? {},
      cases: parsed.cases ?? {},
      roadmapDone: parsed.roadmapDone ?? {},
      futureCourses: Array.isArray(parsed.futureCourses) ? parsed.futureCourses : [],
    };
  } catch {
    return createInitialHubState();
  }
}

export function saveHubState(state: HubState): void {
  try {
    window.localStorage.setItem(HUB_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getCaseProgress(state: HubState, caseId: string): CaseProgress {
  return state.cases[caseId] ?? { completed: false, notes: {}, checkedRubric: [] };
}

export function countSolved(map: Record<string, boolean>, validIds: string[]): number {
  let n = 0;
  for (const id of validIds) {
    if (map[id]) n++;
  }
  return n;
}
