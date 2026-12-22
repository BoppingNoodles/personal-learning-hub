import React, { useRef, useState } from 'react';
import type { ProgressState } from '../types';
import type { HubRoute, HubState } from '../types/hub';
import { MODULES } from '../data/modules';
import { createInitialProgress } from '../lib/mastery';
import { createInitialHubState } from '../lib/hubStore';

interface Props {
  route: HubRoute;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate: (r: HubRoute) => void;
  stat134Progress: ProgressState;
  hubState: HubState;
  onUpdateStat134: (next: ProgressState) => void;
  onUpdateHub: (next: HubState) => void;
}

export const Sidebar: React.FC<Props> = ({
  route,
  theme,
  onToggleTheme,
  open,
  onClose,
  collapsed,
  onToggleCollapse,
  onNavigate,
  stat134Progress,
  hubState,
  onUpdateStat134,
  onUpdateHub,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [stat134Expanded, setStat134Expanded] = useState(route.section === 'stat134');
  const fileRef = useRef<HTMLInputElement>(null);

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
    setSettingsOpen(false);
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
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
        setSettingsOpen(false);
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
      {collapsed && (
        <div className="sidebar-rail">
          <button
            type="button"
            className="sidebar-rail-btn"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            »
          </button>
        </div>
      )}
      <aside className={`sidebar ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`} aria-label="Navigation">
        <div className="sidebar-head">
          <button type="button" className="brand-btn" onClick={() => go({ section: 'hub' })}>
            Learning Hub
          </button>
          <button
            type="button"
            className="nav-expand-toggle sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            «
          </button>
          <button
            type="button"
            className="nav-expand-toggle sidebar-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-item ${route.section === 'hub' ? 'active' : ''}`}
            onClick={() => go({ section: 'hub' })}
          >
            Home
          </button>

          <div className="nav-section-label">Courses</div>
          <button
            type="button"
            className={`nav-item ${route.section === 'courses' ? 'active' : ''}`}
            onClick={() => go({ section: 'courses' })}
          >
            All courses
          </button>

          <div className="nav-expand-row">
            <button
              type="button"
              className={`nav-item ${inStat134 && route.view === 'overview' ? 'active' : ''}`}
              style={{ flex: 1, minWidth: 0 }}
              onClick={() => go({ section: 'stat134', view: 'overview' })}
            >
              <span className="nav-truncate">Stat 134</span>
            </button>
            <button
              type="button"
              className="nav-expand-toggle"
              onClick={() => setStat134Expanded((e) => !e)}
              aria-label={stat134Expanded || inStat134 ? 'Collapse Stat 134' : 'Expand Stat 134'}
            >
              {stat134Expanded || inStat134 ? '−' : '+'}
            </button>
          </div>

          {(stat134Expanded || inStat134) && (
            <div className="nav-sub-list">
              <button
                type="button"
                className={`nav-item nav-sub-item ${inStat134 && route.view === 'exams' ? 'active' : ''}`}
                onClick={() => go({ section: 'stat134', view: 'exams' })}
              >
                Exams
              </button>
              <button
                type="button"
                className={`nav-item nav-sub-item ${inStat134 && route.view === 'reference' ? 'active' : ''}`}
                onClick={() => go({ section: 'stat134', view: 'reference' })}
              >
                Reference
              </button>
              {MODULES.map((m) => {
                const active = inStat134 && route.view === 'module' && route.moduleId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`nav-item nav-sub-item ${active ? 'active' : ''}`}
                    onClick={() =>
                      go({
                        section: 'stat134',
                        view: 'module',
                        moduleId: m.id,
                        tab: active ? route.tab : 'lecture',
                      })
                    }
                  >
                    <span className="nav-truncate">
                      {m.number}. {m.shortTitle}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="nav-section-label">Interview prep</div>
          <button
            type="button"
            className={`nav-item ${route.section === 'roadmap' ? 'active' : ''}`}
            onClick={() => go({ section: 'roadmap' })}
          >
            Roadmap
          </button>
          <button
            type="button"
            className={`nav-item ${route.section === 'sql' ? 'active' : ''}`}
            onClick={() => go({ section: 'sql' })}
          >
            SQL
          </button>
          <button
            type="button"
            className={`nav-item ${route.section === 'python' ? 'active' : ''}`}
            onClick={() => go({ section: 'python' })}
          >
            Python
          </button>
          <button
            type="button"
            className={`nav-item ${route.section === 'cases' ? 'active' : ''}`}
            onClick={() => go({ section: 'cases' })}
          >
            Case studies
          </button>
        </nav>

        <div className="sidebar-foot">
          {settingsOpen && (
            <div className="settings-menu" role="menu" aria-label="Settings">
              <button
                type="button"
                className="settings-action"
                onClick={() => {
                  onToggleTheme();
                }}
              >
                <span>Theme</span>
                <span className="muted">{theme === 'dark' ? 'Dark' : 'Light'}</span>
              </button>
              <button type="button" className="settings-action" onClick={exportJson}>
                Backup
              </button>
              <button
                type="button"
                className="settings-action"
                onClick={() => fileRef.current?.click()}
              >
                Restore
              </button>
              {!confirmReset ? (
                <button
                  type="button"
                  className="settings-action danger"
                  onClick={() => setConfirmReset(true)}
                >
                  Reset progress
                </button>
              ) : (
                <div className="settings-confirm">
                  <span>Clear all saved progress?</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        onUpdateStat134(createInitialProgress());
                        onUpdateHub(createInitialHubState());
                        setConfirmReset(false);
                        setSettingsOpen(false);
                      }}
                    >
                      Confirm reset
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={importJson}
          />

          <button
            type="button"
            className="nav-item"
            style={{ justifyContent: 'space-between' }}
            onClick={() => {
              setSettingsOpen((s) => !s);
              setConfirmReset(false);
            }}
            aria-expanded={settingsOpen}
          >
            <span>Settings</span>
            <span className="muted">{settingsOpen ? '−' : '+'}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
