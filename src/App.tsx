import React, { useCallback, useEffect, useState } from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import type { ProgressState } from './types';
import { MODULES, getModuleById } from './data/modules';
import { loadProgress, saveProgress } from './lib/mastery';
import { Sidebar, type ActiveRoute } from './components/Sidebar';
import { OverviewPage } from './components/OverviewPage';
import { ModuleView } from './components/ModuleView';
import { ExamRunner } from './components/ExamRunner';
import { ReferencePage } from './components/ReferencePage';

const THEME_KEY = 'stat134_prep_theme_v1';

function readInitialTheme(): 'dark' | 'light' {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export const App: React.FC = () => {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [theme, setTheme] = useState<'dark' | 'light'>(() => readInitialTheme());
  const [route, setRoute] = useState<ActiveRoute>({ view: 'overview' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const updateProgress = useCallback((next: ProgressState) => {
    setProgress(next);
    saveProgress(next);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route.view, route.view === 'module' ? route.moduleId : null]);

  const openModule = useCallback((moduleId: string, tab: 'lecture' | 'lab' | 'quiz' = 'lecture') => {
    setRoute({ view: 'module', moduleId, tab });
  }, []);

  const currentMod = route.view === 'module' ? getModuleById(route.moduleId) : undefined;
  const nextMod = currentMod ? MODULES.find((m) => m.number === currentMod.number + 1) : undefined;

  return (
    <div className="app-shell">
      <div className="mobile-topbar">
        <span className="mobile-brand">Stat 134 Prep</span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button className="btn btn-sm" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu">
            <Menu size={18} /> Menu
          </button>
        </div>
      </div>

      <Sidebar
        route={route}
        progress={progress}
        theme={theme}
        onToggleTheme={toggleTheme}
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onNavigate={setRoute}
        onUpdateProgress={updateProgress}
      />

      <main className="main-stage">
        {route.view === 'overview' && (
          <OverviewPage
            progress={progress}
            onUpdateProgress={updateProgress}
            onOpenModule={openModule}
            onOpenExams={() => setRoute({ view: 'exams' })}
          />
        )}

        {route.view === 'module' && currentMod && (
          <ModuleView
            module={currentMod}
            tab={route.tab}
            onTabChange={(tab) => setRoute({ view: 'module', moduleId: currentMod.id, tab })}
            progress={progress}
            onUpdateProgress={updateProgress}
            onGoNextModule={nextMod ? () => openModule(nextMod.id, 'lecture') : () => setRoute({ view: 'exams' })}
          />
        )}

        {route.view === 'exams' && (
          <ExamRunner
            progress={progress}
            onUpdateProgress={updateProgress}
            onOpenModule={openModule}
          />
        )}

        {route.view === 'reference' && <ReferencePage />}
      </main>
    </div>
  );
};
