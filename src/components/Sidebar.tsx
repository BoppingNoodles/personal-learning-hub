import React, { useRef, useState } from 'react';
import { BookMarked, CheckCircle2, ClipboardCheck, Download, Home, Moon, RotateCcw, Sun, Upload } from 'lucide-react';
import type { ProgressState } from '../types';
import { MODULES } from '../data/modules';
import {
  createInitialProgress,
  getDaysUntil,
  getModuleMastery,
  getOverallMastery,
} from '../lib/mastery';

export type ActiveRoute =
  | { view: 'overview' }
  | { view: 'module'; moduleId: string; tab: 'lecture' | 'lab' | 'quiz' }
  | { view: 'exams' }
  | { view: 'reference' };

interface Props {
  route: ActiveRoute;
  progress: ProgressState;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  open: boolean;
  onClose: () => void;
  onNavigate: (r: ActiveRoute) => void;
  onUpdateProgress: (next: ProgressState) => void;
}

export const Sidebar: React.FC<Props> = ({
  route,
  progress,
  theme,
  onToggleTheme,
  open,
  onClose,
  onNavigate,
  onUpdateProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const overall = getOverallMastery(progress);
  const daysLeft = getDaysUntil(progress.settings.semesterStart);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stat134-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ProgressState;
        if (parsed && parsed.version === 1) {
          onUpdateProgress({ ...createInitialProgress(), ...parsed });
        }
      } catch {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const go = (r: ActiveRoute) => {
    onNavigate(r);
    onClose();
  };

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Course navigation">
        <div className="sidebar-head">
          <button className="brand-btn" onClick={() => go({ view: 'overview' })}>
            <div className="brand-title">Stat 134 Prep</div>
            <div className="brand-sub">UC Berkeley via Harvard Stat 110</div>
          </button>

          <div className="countdown-box">
            <div className="countdown-row">
              <span>Spring 2027 starts in</span>
              <span className="countdown-num">{daysLeft}d</span>
            </div>
            <div className="countdown-row" style={{ marginTop: 4 }}>
              <span>Mastered (avg {overall.pct}%)</span>
              <span className="countdown-num">
                {overall.mastered}/{overall.total}
              </span>
            </div>
            <div className="mini-bar">
              <span style={{ width: `${overall.pct}%` }} />
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${route.view === 'overview' ? 'active' : ''}`}
            onClick={() => go({ view: 'overview' })}
          >
            <Home size={16} />
            <span>Study plan &amp; home</span>
          </button>
          <button
            className={`nav-item ${route.view === 'exams' ? 'active' : ''}`}
            onClick={() => go({ view: 'exams' })}
          >
            <ClipboardCheck size={16} />
            <span>Cumulative exams</span>
          </button>
          <button
            className={`nav-item ${route.view === 'reference' ? 'active' : ''}`}
            onClick={() => go({ view: 'reference' })}
          >
            <BookMarked size={16} />
            <span>Distributions &amp; traps</span>
          </button>

          <div className="nav-section-label">Modules (2 days each)</div>
          {MODULES.map((m) => {
            const mast = getModuleMastery(progress, m);
            const active = route.view === 'module' && route.moduleId === m.id;
            return (
              <button
                key={m.id}
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => go({ view: 'module', moduleId: m.id, tab: route.view === 'module' && active ? route.tab : 'lecture' })}
              >
                <span className="nav-mod-num">
                  {mast.isMastered ? <CheckCircle2 size={14} color="var(--ok)" /> : String(m.number).padStart(2, '0')}
                </span>
                <span className="nav-mod-row">
                  <span className="nav-mod-title">{m.shortTitle}</span>
                  <span className="nav-mod-meta">
                    <span className={`nav-mod-bar ${mast.isMastered ? 'mastered' : ''}`}>
                      <span style={{ width: `${mast.avgScore}%` }} />
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{mast.masteredCount}/{mast.totalCount}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-foot" style={{ flexWrap: 'wrap' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={exportJson} title="Export progress JSON">
            <Download size={14} /> Backup
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()} title="Import progress JSON">
            <Upload size={14} /> Restore
          </button>
          <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={importJson} />
          {!confirmReset ? (
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)} title="Reset saved progress">
              <RotateCcw size={14} />
            </button>
          ) : (
            <div style={{ width: '100%', display: 'flex', gap: 6, marginTop: 4 }}>
              <button
                className="btn btn-sm"
                style={{ color: 'var(--err)', borderColor: 'var(--err-border)' }}
                onClick={() => {
                  onUpdateProgress(createInitialProgress());
                  setConfirmReset(false);
                }}
              >
                Confirm reset
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
