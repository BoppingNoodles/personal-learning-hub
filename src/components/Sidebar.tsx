import React, { useRef, useState } from 'react';
import {
  BookMarked,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Code2,
  Database,
  Download,
  GraduationCap,
  Home,
  Map,
  Moon,
  RotateCcw,
  Sun,
  Upload,
} from 'lucide-react';
import type { ProgressState } from '../types';
import type { HubRoute, HubState } from '../types/hub';
import { MODULES } from '../data/modules';
import { SQL_PROBLEMS } from '../data/sql';
import { PYTHON_PROBLEMS } from '../data/python/problems';
import { CASE_STUDIES } from '../data/cases/cases';
import { ROADMAP_PHASES } from '../data/roadmap';
import {
  createInitialProgress,
  getModuleMastery,
  getOverallMastery,
} from '../lib/mastery';
import { countSolved, createInitialHubState } from '../lib/hubStore';

interface Props {
  route: HubRoute;
  stat134Progress: ProgressState;
  hubState: HubState;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  open: boolean;
  onClose: () => void;
  onNavigate: (r: HubRoute) => void;
  onUpdateStat134: (next: ProgressState) => void;
  onUpdateHub: (next: HubState) => void;
}

export const Sidebar: React.FC<Props> = ({
  route,
  stat134Progress,
  hubState,
  theme,
  onToggleTheme,
  open,
  onClose,
  onNavigate,
  onUpdateStat134,
  onUpdateHub,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [stat134Expanded, setStat134Expanded] = useState(route.section === 'stat134');
  const fileRef = useRef<HTMLInputElement>(null);

  const s134 = getOverallMastery(stat134Progress);
  const sqlDone = countSolved(hubState.sqlSolved, SQL_PROBLEMS.map((p) => p.id));
  const pyDone = countSolved(hubState.pythonSolved, PYTHON_PROBLEMS.map((p) => p.id));
  const casesDone = CASE_STUDIES.filter((c) => hubState.cases[c.id]?.completed).length;
  const roadIds = ROADMAP_PHASES.flatMap((p) => p.tasks.map((t) => t.id));
  const roadDone = countSolved(hubState.roadmapDone, roadIds);

  const inStat134 = route.section === 'stat134';

  const exportJson = () => {
    const bundle = {
      format: 'learning_hub_backup_v1',
      exportedAt: new Date().toISOString(),
      stat134Progress,
      hubState,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learning-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        // Support both unified hub backups and legacy Stat 134-only backups!
        if (parsed?.format === 'learning_hub_backup_v1') {
          if (parsed.stat134Progress?.version === 1) {
            onUpdateStat134({ ...createInitialProgress(), ...parsed.stat134Progress });
          }
          if (parsed.hubState?.version === 1) {
            onUpdateHub({ ...createInitialHubState(), ...parsed.hubState });
          }
        } else if (parsed?.version === 1 && parsed.subskills) {
          onUpdateStat134({ ...createInitialProgress(), ...parsed });
        }
      } catch {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const go = (r: HubRoute) => {
    if (r.section === 'stat134') setStat134Expanded(true);
    onNavigate(r);
    onClose();
  };

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Learning Hub navigation">
        <div className="sidebar-head">
          <button className="brand-btn" onClick={() => go({ section: 'hub' })}>
            <div className="brand-title">Learning Hub</div>
            <div className="brand-sub">UC Berkeley &amp; DA/DS Prep</div>
          </button>

          <div className="countdown-box">
            <div className="countdown-row">
              <span>Internship target</span>
              <span className="countdown-num">Jul 2027</span>
            </div>
            <div className="countdown-row" style={{ marginTop: 4 }}>
              <span>Stat 134 mastered</span>
              <span className="countdown-num">{s134.mastered}/{s134.total}</span>
            </div>
            <div className="countdown-row" style={{ marginTop: 4 }}>
              <span>SQL / Py / Cases</span>
              <span className="countdown-num">{sqlDone} / {pyDone} / {casesDone}</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${route.section === 'hub' ? 'active' : ''}`}
            onClick={() => go({ section: 'hub' })}
          >
            <Home size={16} />
            <span>Hub home</span>
          </button>

          <div className="nav-section-label">UC Berkeley courses</div>
          <button
            className={`nav-item ${route.section === 'courses' ? 'active' : ''}`}
            onClick={() => go({ section: 'courses' })}
          >
            <GraduationCap size={16} />
            <span>All courses</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              className={`nav-item ${inStat134 && route.view === 'overview' ? 'active' : ''}`}
              style={{ flex: 1, minWidth: 0 }}
              onClick={() => go({ section: 'stat134', view: 'overview' })}
            >
              <span className="nav-mod-row" style={{ display: 'block', width: '100%' }}>
                <span className="nav-mod-title" style={{ fontWeight: 600 }}>Stat 134: Probability</span>
                <span className="nav-mod-meta" style={{ width: '100%' }}>
                  <span className={`nav-mod-bar ${s134.mastered === s134.total ? 'mastered' : ''}`} style={{ minWidth: 60 }}>
                    <span style={{ width: `${s134.pct}%` }} />
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', flexShrink: 0 }}>{s134.pct}%</span>
                </span>
              </span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ padding: '4px 6px' }}
              onClick={() => setStat134Expanded((e) => !e)}
              aria-label="Toggle Stat 134 menu"
            >
              {stat134Expanded || inStat134 ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            </button>
          </div>

          {(stat134Expanded || inStat134) && (
            <div style={{ paddingLeft: 10, borderLeft: '1px solid var(--grid)', marginLeft: 16, marginTop: 2, marginBottom: 6 }}>
              <button
                className={`nav-item ${inStat134 && route.view === 'exams' ? 'active' : ''}`}
                onClick={() => go({ section: 'stat134', view: 'exams' })}
              >
                <ClipboardCheck size={14} />
                <span>Cumulative exams</span>
              </button>
              <button
                className={`nav-item ${inStat134 && route.view === 'reference' ? 'active' : ''}`}
                onClick={() => go({ section: 'stat134', view: 'reference' })}
              >
                <BookMarked size={14} />
                <span>Distributions &amp; traps</span>
              </button>
              {MODULES.map((m) => {
                const mast = getModuleMastery(stat134Progress, m);
                const active = inStat134 && route.view === 'module' && route.moduleId === m.id;
                return (
                  <button
                    key={m.id}
                    className={`nav-item ${active ? 'active' : ''}`}
                    style={{ padding: '6px 8px', fontSize: '0.82rem' }}
                    onClick={() =>
                      go({
                        section: 'stat134',
                        view: 'module',
                        moduleId: m.id,
                        tab: active ? route.tab : 'lecture',
                      })
                    }
                  >
                    <span className="nav-mod-num">
                      {mast.isMastered ? <CheckCircle2 size={13} color="var(--ok)" /> : String(m.number).padStart(2, '0')}
                    </span>
                    <span className="nav-mod-row">
                      <span className="nav-mod-title">{m.shortTitle}</span>
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--ink-muted)' }}>
                      {mast.masteredCount}/{mast.totalCount}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="nav-section-label">Interview prep (DA / DS)</div>
          <button
            className={`nav-item ${route.section === 'roadmap' ? 'active' : ''}`}
            onClick={() => go({ section: 'roadmap' })}
          >
            <Map size={16} />
            <span className="nav-mod-row">
              <span className="nav-mod-title">Summer 2028 roadmap</span>
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              {roadDone}/{roadIds.length}
            </span>
          </button>
          <button
            className={`nav-item ${route.section === 'sql' ? 'active' : ''}`}
            onClick={() => go({ section: 'sql' })}
          >
            <Database size={16} />
            <span className="nav-mod-row">
              <span className="nav-mod-title">SQL Studio</span>
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              {sqlDone}/{SQL_PROBLEMS.length}
            </span>
          </button>
          <button
            className={`nav-item ${route.section === 'python' ? 'active' : ''}`}
            onClick={() => go({ section: 'python' })}
          >
            <Code2 size={16} />
            <span className="nav-mod-row">
              <span className="nav-mod-title">Python &amp; Pandas</span>
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              {pyDone}/{PYTHON_PROBLEMS.length}
            </span>
          </button>
          <button
            className={`nav-item ${route.section === 'cases' ? 'active' : ''}`}
            onClick={() => go({ section: 'cases' })}
          >
            <Briefcase size={16} />
            <span className="nav-mod-row">
              <span className="nav-mod-title">Case studies</span>
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              {casesDone}/{CASE_STUDIES.length}
            </span>
          </button>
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
          <button className="btn btn-ghost btn-sm" onClick={exportJson} title="Export all progress JSON">
            <Download size={14} /> Backup
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()} title="Import progress JSON">
            <Upload size={14} /> Restore
          </button>
          <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={importJson} />
          {!confirmReset ? (
            <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)} title="Reset all saved progress">
              <RotateCcw size={14} />
            </button>
          ) : (
            <div style={{ width: '100%', display: 'flex', gap: 6, marginTop: 4 }}>
              <button
                className="btn btn-sm"
                style={{ color: 'var(--err)', borderColor: 'var(--err-border)' }}
                onClick={() => {
                  onUpdateStat134(createInitialProgress());
                  onUpdateHub(createInitialHubState());
                  setConfirmReset(false);
                }}
              >
                Confirm reset all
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
