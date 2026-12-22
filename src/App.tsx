import React, { useCallback, useEffect, useState } from 'react';
import type { ProgressState } from './types';
import type { HubRoute, HubState } from './types/hub';
import { MODULES, getModuleById } from './data/modules';
import { loadProgress, saveProgress } from './lib/mastery';
import { loadHubState, saveHubState } from './lib/hubStore';
import { Sidebar } from './components/Sidebar';
import { HubHome } from './components/hub/HubHome';
import { CoursesPage } from './components/hub/CoursesPage';
import { RoadmapPage } from './components/hub/RoadmapPage';
import { SqlStudio } from './components/hub/SqlStudio';
import { PythonStudio } from './components/hub/PythonStudio';
import { CaseStudiesPage } from './components/hub/CaseStudiesPage';
import { OverviewPage } from './components/OverviewPage';
import { ModuleView } from './components/ModuleView';
import { ExamRunner } from './components/ExamRunner';
import { ReferencePage } from './components/ReferencePage';

const THEME_KEY = 'stat134_prep_theme_v1';
const SIDEBAR_COLLAPSED_KEY = 'learning_hub_sidebar_collapsed_v1';

function readInitialTheme(): 'dark' | 'light' {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function readInitialSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

export const App: React.FC = () => {
  const [stat134Progress, setStat134Progress] = useState<ProgressState>(() => loadProgress());
  const [hubState, setHubState] = useState<HubState>(() => loadHubState());
  const [theme, setTheme] = useState<'dark' | 'light'>(() => readInitialTheme());
  const [route, setRoute] = useState<HubRoute>({ section: 'hub' });
  const [navTick, setNavTick] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => readInitialSidebarCollapsed());

  const navigate = useCallback((r: HubRoute) => {
    setRoute(r);
    setNavTick((t) => t + 1);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, sidebarCollapsed ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [sidebarCollapsed]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleSidebarCollapse = useCallback(() => {
    setSidebarCollapsed((c) => !c);
  }, []);

  const updateStat134 = useCallback((next: ProgressState) => {
    setStat134Progress(next);
    saveProgress(next);
  }, []);

  const updateHub = useCallback((next: HubState) => {
    setHubState(next);
    saveHubState(next);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route.section, route.section === 'stat134' && route.view === 'module' ? route.moduleId : null]);

  const openStat134Module = useCallback((moduleId: string, tab: 'lecture' | 'lab' | 'quiz' = 'lecture') => {
    setRoute({ section: 'stat134', view: 'module', moduleId, tab });
  }, []);

  const currentMod =
    route.section === 'stat134' && route.view === 'module'
      ? getModuleById(route.moduleId)
      : undefined;
  const nextMod = currentMod ? MODULES.find((m) => m.number === currentMod.number + 1) : undefined;

  return (
    <div className="app-shell">
      <div className="mobile-topbar">
        <button
          type="button"
          className="brand-btn"
          style={{ width: 'auto' }}
          onClick={() => setRoute({ section: 'hub' })}
        >
          Learning Hub
        </button>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            Menu
          </button>
        </div>
      </div>

      <Sidebar
        route={route}
        theme={theme}
        onToggleTheme={toggleTheme}
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapse}
        onNavigate={navigate}
        stat134Progress={stat134Progress}
        hubState={hubState}
        onUpdateStat134={updateStat134}
        onUpdateHub={updateHub}
      />

      <main className="main-stage">
        {route.section === 'hub' && (
          <HubHome
            stat134Progress={stat134Progress}
            hubState={hubState}
            onUpdateHub={updateHub}
            onNavigate={navigate}
          />
        )}

        {route.section === 'courses' && (
          <CoursesPage
            stat134Progress={stat134Progress}
            hubState={hubState}
            onUpdateHub={updateHub}
            onNavigate={navigate}
          />
        )}

        {route.section === 'roadmap' && (
          <RoadmapPage
            hubState={hubState}
            onUpdateHub={updateHub}
            onNavigate={navigate}
          />
        )}

        {route.section === 'sql' && (
          <SqlStudio
            hubState={hubState}
            initialProblemId={route.problemId}
            resetKey={navTick}
            onUpdateHub={updateHub}
          />
        )}

        {route.section === 'python' && (
          <PythonStudio
            hubState={hubState}
            initialProblemId={route.problemId}
            resetKey={navTick}
            onUpdateHub={updateHub}
          />
        )}

        {route.section === 'cases' && (
          <CaseStudiesPage
            hubState={hubState}
            initialCaseId={route.caseId}
            resetKey={navTick}
            onUpdateHub={updateHub}
            onNavigate={navigate}
          />
        )}

        {route.section === 'stat134' && route.view === 'overview' && (
          <OverviewPage
            progress={stat134Progress}
            onOpenModule={openStat134Module}
            onOpenExams={() => setRoute({ section: 'stat134', view: 'exams' })}
          />
        )}

        {route.section === 'stat134' && route.view === 'module' && currentMod && (
          <ModuleView
            module={currentMod}
            tab={route.tab}
            onTabChange={(tab) => setRoute({ section: 'stat134', view: 'module', moduleId: currentMod.id, tab })}
            progress={stat134Progress}
            onUpdateProgress={updateStat134}
            onGoNextModule={
              nextMod
                ? () => openStat134Module(nextMod.id, 'lecture')
                : () => setRoute({ section: 'stat134', view: 'exams' })
            }
          />
        )}

        {route.section === 'stat134' && route.view === 'exams' && (
          <ExamRunner
            progress={stat134Progress}
            onUpdateProgress={updateStat134}
            onOpenModule={openStat134Module}
          />
        )}

        {route.section === 'stat134' && route.view === 'reference' && <ReferencePage />}
      </main>
    </div>
  );
};
