import React, { useState } from 'react';
import type { HubRoute, HubState, RoleTag } from '../../types/hub';
import { ROADMAP_PHASES } from '../../data/roadmap';
import { ProgressCell } from '../ProgressCell';

interface Props {
  hubState: HubState;
  onUpdateHub: (next: HubState) => void;
  onNavigate: (r: HubRoute) => void;
}

export const RoadmapPage: React.FC<Props> = ({ hubState, onUpdateHub, onNavigate }) => {
  const [roleFilter, setRoleFilter] = useState<'All' | RoleTag>('All');

  const toggleTask = (id: string) => {
    onUpdateHub({
      ...hubState,
      roadmapDone: {
        ...hubState.roadmapDone,
        [id]: !hubState.roadmapDone[id],
      },
    });
  };

  const allTasks = ROADMAP_PHASES.flatMap((p) => p.tasks);
  const doneCount = allTasks.filter((t) => hubState.roadmapDone[t.id]).length;
  const pct = Math.round((doneCount / Math.max(1, allTasks.length)) * 100);

  return (
    <div className="stage-inner">
      <div className="page-header">
        <div>
          <h1 className="page-title">Roadmap</h1>
          <p className="page-sub">Summer 2028 target · July 2027</p>
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ minWidth: 110 }}>
            <ProgressCell label={`${doneCount}/${allTasks.length}`} done={doneCount} pct={pct} />
          </div>
          <div className="seg-group">
            {(['All', 'Shared', 'DA Core', 'DS Core'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`seg-btn ${roleFilter === r ? 'active' : ''}`}
                onClick={() => setRoleFilter(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {ROADMAP_PHASES.map((phase) => {
          const visible =
            roleFilter === 'All'
              ? phase.tasks
              : phase.tasks.filter((t) => t.role === roleFilter || t.role === 'Shared');
          return (
            <section key={phase.id}>
              <div className="section-head" style={{ marginTop: 0 }}>
                <h2 className="section-title" style={{ color: 'var(--text)' }}>{phase.title}</h2>
                <span className="muted" style={{ fontSize: 12 }}>{phase.timeframe}</span>
              </div>
              <div className="row-list">
                {visible.map((task) => {
                  const checked = !!hubState.roadmapDone[task.id];
                  return (
                    <div key={task.id} className={`roadmap-task ${checked ? 'done' : ''}`}>
                      <label className="roadmap-check">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTask(task.id)}
                          style={{ marginTop: 3 }}
                        />
                        <span className="roadmap-text">{task.text}</span>
                      </label>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
                        <span className="label">{task.role}</span>
                        {task.link && (
                          <button
                            type="button"
                            className="text-link-btn"
                            onClick={() => onNavigate(task.link!.route)}
                          >
                            {task.link.label.replace(/^Open\s+/i, '')}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
