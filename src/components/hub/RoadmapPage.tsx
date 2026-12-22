import React, { useState } from 'react';
import { ArrowRight, CheckSquare, Square } from 'lucide-react';
import type { HubRoute, HubState, RoleTag } from '../../types/hub';
import { ROADMAP_PHASES } from '../../data/roadmap';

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
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <span className="tag tag-gold">Target: July 2027 applications</span>
        <span className="tag tag-accent">For Summer 2028 DA / DS internships</span>
      </div>
      <h1 className="display-title">Summer 2028 Internship Roadmap</h1>
      <p className="page-lead">
        A realistic 4-phase plan designed around your UC Berkeley schedule (Winter Break, Spring 2027 classes, May–June sprint, and July 2027 rolling applications). Progress saves automatically.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginTop: 20, marginBottom: 24 }}>
        <div style={{ minWidth: 240, flex: '1 1 260px', maxWidth: 400 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600 }}>
            <span>Overall roadmap</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{doneCount}/{allTasks.length} ({pct}%)</span>
          </div>
          <div className="mini-bar" style={{ height: 7, marginTop: 6 }}>
            <span style={{ width: `${pct}%`, background: pct === 100 ? 'var(--ok)' : 'var(--accent)' }} />
          </div>
        </div>

        <div className="seg-group">
          {(['All', 'Shared', 'DA Core', 'DS Core'] as const).map((r) => (
            <button key={r} className={`seg-btn ${roleFilter === r ? 'active' : ''}`} onClick={() => setRoleFilter(r)}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {ROADMAP_PHASES.map((phase) => {
          const visible = roleFilter === 'All' ? phase.tasks : phase.tasks.filter((t) => t.role === roleFilter || t.role === 'Shared');
          const pDone = phase.tasks.filter((t) => hubState.roadmapDone[t.id]).length;
          const pPct = Math.round((pDone / phase.tasks.length) * 100);
          return (
            <section key={phase.id} className="quiz-sheet" style={{ padding: '20px 22px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--gold)', fontWeight: 600 }}>
                    {phase.timeframe}
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', margin: '3px 0 6px' }}>
                    {phase.title}
                  </h2>
                </div>
                <span className="tag" style={{ fontFamily: 'var(--font-mono)' }}>{pDone}/{phase.tasks.length}</span>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: '0.9rem', color: 'var(--ink-soft)' }}>{phase.goal}</p>
              <div className="mini-bar" style={{ marginBottom: 14 }}>
                <span style={{ width: `${pPct}%`, background: pPct === 100 ? 'var(--ok)' : 'var(--accent)' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {visible.map((task) => {
                  const checked = !!hubState.roadmapDone[task.id];
                  return (
                    <div
                      key={task.id}
                      className={`roadmap-task ${checked ? 'done' : ''}`}
                    >
                      <button
                        type="button"
                        className="roadmap-check"
                        onClick={() => toggleTask(task.id)}
                        aria-pressed={checked}
                      >
                        {checked ? <CheckSquare size={18} color="var(--ok)" /> : <Square size={18} color="var(--ink-muted)" />}
                        <span className="roadmap-text">{task.text}</span>
                      </button>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                        <span className={`tag ${task.role === 'DS Core' ? 'tag-accent' : task.role === 'DA Core' ? 'tag-gold' : ''}`}>
                          {task.role}
                        </span>
                        {task.link && (
                          <button type="button" className="btn btn-sm" onClick={() => onNavigate(task.link!.route)}>
                            {task.link.label} <ArrowRight size={13} />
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
