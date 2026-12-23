import React, { useMemo, useState } from 'react';
import type { HubRoute, HubState, RoleTag } from '../../types/hub';
import { ROADMAP_PHASES } from '../../data/roadmap';
import {
  ALL_CONCEPTS,
  CURRICULUM_STAGES,
  resolveCurriculumItem,
} from '../../data/curriculum';
import { ProgressCell } from '../ProgressCell';

interface Props {
  hubState: HubState;
  onUpdateHub: (next: HubState) => void;
  onNavigate: (r: HubRoute) => void;
}

export const RoadmapPage: React.FC<Props> = ({ hubState, onUpdateHub, onNavigate }) => {
  const [view, setView] = useState<'path' | 'timeline'>('path');
  const [roleFilter, setRoleFilter] = useState<'All' | RoleTag>('All');

  const firstIncompleteId = useMemo(() => {
    for (const c of ALL_CONCEPTS) {
      const hasUnsolved = c.items.some((ref) => {
        const resolved = resolveCurriculumItem(ref, hubState);
        return resolved ? !resolved.solved : false;
      });
      if (hasUnsolved) return c.id;
    }
    return ALL_CONCEPTS[0]?.id ?? '';
  }, [hubState]);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    firstIncompleteId ? { [firstIncompleteId]: true } : {}
  );

  const toggleConcept = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTask = (id: string) => {
    onUpdateHub({
      ...hubState,
      roadmapDone: {
        ...hubState.roadmapDone,
        [id]: !hubState.roadmapDone[id],
      },
    });
  };

  const allItems = useMemo(
    () =>
      ALL_CONCEPTS.flatMap((c) =>
        c.items.map((ref) => resolveCurriculumItem(ref, hubState)).filter(Boolean)
      ) as NonNullable<ReturnType<typeof resolveCurriculumItem>>[],
    [hubState]
  );
  const solvedTotal = allItems.filter((i) => i.solved).length;
  const solvedPct = Math.round((solvedTotal / Math.max(1, allItems.length)) * 100);

  const allTasks = ROADMAP_PHASES.flatMap((p) => p.tasks);
  const doneCount = allTasks.filter((t) => hubState.roadmapDone[t.id]).length;
  const taskPct = Math.round((doneCount / Math.max(1, allTasks.length)) * 100);

  return (
    <div className="stage-inner">
      <div className="page-header">
        <div>
          <h1 className="page-title">Roadmap</h1>
          <p className="page-sub">
            {view === 'path' ? 'Step 0 to interview-ready' : 'Summer 2028 target · July 2027'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ minWidth: 110 }}>
            {view === 'path' ? (
              <ProgressCell label={`${solvedTotal}/${allItems.length}`} done={solvedTotal} pct={solvedPct} />
            ) : (
              <ProgressCell label={`${doneCount}/${allTasks.length}`} done={doneCount} pct={taskPct} />
            )}
          </div>
          <div className="seg-group">
            <button
              type="button"
              className={`seg-btn ${view === 'path' ? 'active' : ''}`}
              onClick={() => setView('path')}
            >
              Learning path
            </button>
            <button
              type="button"
              className={`seg-btn ${view === 'timeline' ? 'active' : ''}`}
              onClick={() => setView('timeline')}
            >
              Timeline
            </button>
          </div>
        </div>
      </div>

      <div className="bank-filters" style={{ marginBottom: 16 }}>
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

      {view === 'path' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {CURRICULUM_STAGES.map((stage) => {
            const visibleConcepts = stage.concepts.filter((c) => {
              if (roleFilter === 'All') return true;
              return c.role === roleFilter || c.role === 'Shared';
            });
            if (visibleConcepts.length === 0) return null;

            return (
              <section key={stage.id}>
                <div className="section-head" style={{ marginTop: 0, marginBottom: 4 }}>
                  <h2 className="section-title" style={{ color: 'var(--text)' }}>{stage.title}</h2>
                </div>
                <p className="muted" style={{ margin: '0 0 8px', fontSize: 12.5 }}>{stage.summary}</p>

                <div className="concept-list">
                  {visibleConcepts.map((concept) => {
                    const resolved = concept.items
                      .map((ref) => resolveCurriculumItem(ref, hubState))
                      .filter((x): x is NonNullable<typeof x> => x !== null);
                    const cDone = resolved.filter((i) => i.solved).length;
                    const isOpen = !!expanded[concept.id];

                    return (
                      <div key={concept.id} className="concept-block">
                        <button
                          type="button"
                          className="concept-row-toggle"
                          onClick={() => toggleConcept(concept.id)}
                          aria-expanded={isOpen}
                        >
                          <span className="concept-row-title">
                            <span className="muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, marginRight: 8 }}>
                              {String(concept.number).padStart(2, '0')}
                            </span>
                            {concept.title}
                          </span>
                          <span className="concept-row-right">
                            <span className="label">{concept.role}</span>
                            <span className={cDone === resolved.length ? 'solved-mark' : 'muted'} style={{ fontSize: 12.5, minWidth: 38, textAlign: 'right' }}>
                              {cDone === 0 ? '0/' + resolved.length : `${cDone}/${resolved.length}`}
                            </span>
                            <span className="muted" style={{ width: 12, textAlign: 'center' }}>{isOpen ? '−' : '+'}</span>
                          </span>
                        </button>

                        {isOpen && (
                          <div className="concept-body">
                            <p className="concept-learn">
                              <strong>Learn:</strong> {concept.whatToLearn}
                            </p>
                            <div className="concept-items">
                              {resolved.map((item) => (
                                <button
                                  key={`${item.kind}:${item.id}`}
                                  type="button"
                                  className="bank-row concept-item-row"
                                  onClick={() => onNavigate(item.route)}
                                >
                                  <span className="bank-row-title">{item.title}</span>
                                  <span className="bank-row-meta">{item.typeLabel}</span>
                                  <span className="bank-row-meta">{item.difficulty}</span>
                                  <span className="bank-row-status">
                                    {item.solved ? <span className="solved-mark">Done</span> : null}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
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
      )}
    </div>
  );
};
