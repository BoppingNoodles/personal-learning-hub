import React, { useEffect, useMemo, useState } from 'react';
import type { HubRoute, HubState, RoleTag } from '../../types/hub';
import { AB_CHEAT_SHEET, CASE_STUDIES } from '../../data/cases/cases';
import { getOrderedIdsForKind } from '../../data/curriculum';
import { getCaseProgress } from '../../lib/hubStore';
import { MathText } from '../MathText';

interface Props {
  hubState: HubState;
  initialCaseId?: string;
  resetKey?: number;
  onUpdateHub: (next: HubState) => void;
  onNavigate: (r: HubRoute) => void;
}

export const CaseStudiesPage: React.FC<Props> = ({
  hubState,
  initialCaseId,
  resetKey,
  onUpdateHub,
  onNavigate,
}) => {
  const [roleFilter, setRoleFilter] = useState<'All' | RoleTag>('All');
  const [selectedId, setSelectedId] = useState<string | null>(
    initialCaseId && CASE_STUDIES.some((c) => c.id === initialCaseId) ? initialCaseId : null
  );
  const [showSample, setShowSample] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (initialCaseId && CASE_STUDIES.some((c) => c.id === initialCaseId)) {
      setSelectedId(initialCaseId);
    } else {
      setSelectedId(null);
    }
    setShowSample(false);
    setConfirmReset(false);
  }, [initialCaseId, resetKey]);

  const filtered = useMemo(
    () =>
      CASE_STUDIES.filter((c) => {
        if (roleFilter !== 'All' && c.role !== roleFilter && c.role !== 'Shared') return false;
        return true;
      }),
    [roleFilter]
  );

  const study = selectedId ? CASE_STUDIES.find((c) => c.id === selectedId) ?? null : null;
  const cp = study ? getCaseProgress(hubState, study.id) : { completed: false, notes: {}, checkedRubric: [] };
  const doneCount = CASE_STUDIES.filter((c) => hubState.cases[c.id]?.completed).length;
  const hasEntries =
    Object.values(cp.notes).some((v) => v.length > 0) || cp.checkedRubric.length > 0;

  const selectStudy = (id: string | null) => {
    setSelectedId(id);
    setShowSample(false);
    setConfirmReset(false);
    window.scrollTo({ top: 0 });
  };

  const updateNote = (secId: string, val: string) => {
    if (!study) return;
    onUpdateHub({
      ...hubState,
      cases: {
        ...hubState.cases,
        [study.id]: {
          ...cp,
          notes: { ...cp.notes, [secId]: val },
        },
      },
    });
  };

  const toggleRubric = (idx: number) => {
    if (!study) return;
    const next = cp.checkedRubric.includes(idx)
      ? cp.checkedRubric.filter((x) => x !== idx)
      : [...cp.checkedRubric, idx];
    onUpdateHub({
      ...hubState,
      cases: {
        ...hubState.cases,
        [study.id]: { ...cp, checkedRubric: next },
      },
    });
  };

  const toggleComplete = () => {
    if (!study) return;
    onUpdateHub({
      ...hubState,
      cases: {
        ...hubState.cases,
        [study.id]: { ...cp, completed: !cp.completed },
      },
    });
  };

  const resetCase = () => {
    if (!study) return;
    onUpdateHub({
      ...hubState,
      cases: {
        ...hubState.cases,
        [study.id]: { ...cp, notes: {}, checkedRubric: [] },
      },
    });
    setConfirmReset(false);
    setShowSample(false);
  };

  const groupedConcepts = useMemo(() => {
    const allowedIds = new Set(filtered.map((c) => c.id));
    const byId = new Map(CASE_STUDIES.map((c) => [c.id, c]));
    return getOrderedIdsForKind('case')
      .map(({ concept, ids }) => ({
        concept,
        studies: ids.filter((id) => allowedIds.has(id)).map((id) => byId.get(id)!),
      }))
      .filter((g) => g.studies.length > 0);
  }, [filtered]);

  const orderedFiltered = useMemo(
    () => groupedConcepts.flatMap((g) => g.studies),
    [groupedConcepts]
  );

  if (!study) {
    return (
      <div className="stage-inner">
        <div className="page-header">
          <h1 className="page-title">Case studies</h1>
          <span className="muted" style={{ fontSize: 13 }}>
            {doneCount === 0 ? 'Not started' : `${doneCount}/${CASE_STUDIES.length} complete`}
          </span>
        </div>

        <div className="bank-filters" aria-label="Filters">
          <select
            className="studio-filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'All' | RoleTag)}
            aria-label="Role"
          >
            <option value="All">All roles</option>
            <option value="Shared">Shared</option>
            <option value="DA Core">DA Core</option>
            <option value="DS Core">DS Core</option>
          </select>
        </div>

        <div className="concept-groups" aria-label="Case studies">
          {groupedConcepts.map(({ concept, studies }) => {
            const gDone = studies.filter((c) => hubState.cases[c.id]?.completed).length;
            return (
              <section key={concept.id} className="concept-group">
                <div className="concept-group-head">
                  <div>
                    <h2 className="concept-group-title">{concept.title.replace(/^Case Studies:\s*/, '')}</h2>
                    <p className="concept-group-sub">{concept.whatToLearn}</p>
                  </div>
                  <span className="muted" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>
                    {gDone}/{studies.length}
                  </span>
                </div>
                <div className="bank-list" role="list">
                  {studies.map((c) => {
                    const done = !!hubState.cases[c.id]?.completed;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className="bank-row"
                        onClick={() => selectStudy(c.id)}
                      >
                        <span className="bank-row-title">{c.title}</span>
                        <span className="bank-row-meta">{c.difficulty}</span>
                        <span className="bank-row-meta">{c.role} · {c.estimatedMinutes}m</span>
                        <span className="bank-row-status">
                          {done ? <span className="solved-mark">Done</span> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
          {groupedConcepts.length === 0 && (
            <div className="muted" style={{ padding: '14px 8px', fontSize: 13 }}>
              No matches.
            </div>
          )}
        </div>

        <section style={{ marginTop: 24 }}>
          <div className="section-head" style={{ marginTop: 0 }}>
            <h2 className="section-title">A/B testing reference</h2>
          </div>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Term</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {AB_CHEAT_SHEET.map((row) => (
                  <tr key={row.term}>
                    <td style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{row.term}</td>
                    <td>{row.formula}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  const navList = orderedFiltered.some((c) => c.id === study.id) ? orderedFiltered : CASE_STUDIES;
  const currentIdx = navList.findIndex((c) => c.id === study.id);
  const prevStudy = currentIdx > 0 ? navList[currentIdx - 1] : null;
  const nextStudy = currentIdx >= 0 && currentIdx < navList.length - 1 ? navList[currentIdx + 1] : null;

  return (
    <div className="stage-inner problem-stage">
      <div className="problem-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => selectStudy(null)}>
          ← Back to Case studies
        </button>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={!prevStudy}
            onClick={() => prevStudy && selectStudy(prevStudy.id)}
          >
            Prev
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={!nextStudy}
            onClick={() => nextStudy && selectStudy(nextStudy.id)}
          >
            Next
          </button>
        </div>
      </div>

      <section className="quiz-sheet">
          <div className="quiz-meta-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="label">{study.difficulty}</span>
              <span className="label">{study.role}</span>
              <span className="label">{study.category}</span>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${cp.completed ? '' : 'btn-primary'}`}
              onClick={toggleComplete}
            >
              {cp.completed ? 'Completed' : 'Mark complete'}
            </button>
          </div>

          <h2 style={{ fontSize: 17, fontWeight: 600, margin: '0 0 6px' }}>{study.title}</h2>
          <p style={{ fontSize: 14, lineHeight: 1.58, margin: '0 0 12px' }}>
            <MathText text={study.context} />
          </p>

          {study.dataSnapshot && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: '8px 12px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', marginBottom: 12 }}>
              {study.dataSnapshot.map((d) => (
                <div key={d.label} className="stat-pair">
                  <span className="stat-k">{d.label}</span>
                  <span className="stat-v" style={{ fontSize: 13 }}>{d.value}</span>
                </div>
              ))}
            </div>
          )}

          {study.stat134Link && (
            <button
              type="button"
              className="text-link-btn"
              style={{ marginBottom: 10 }}
              onClick={() => onNavigate({ section: 'stat134', view: 'module', moduleId: study.stat134Link!.moduleId, tab: 'lecture' })}
            >
              {study.stat134Link.label}
            </button>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 4 }}>
            {study.sections.map((sec) => (
              <div key={sec.id}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 4 }}>
                  {sec.prompt}
                </label>
                <textarea
                  className="case-textarea"
                  value={cp.notes[sec.id] ?? ''}
                  placeholder={sec.placeholder}
                  onChange={(e) => updateNote(sec.id, e.target.value)}
                />
              </div>
            ))}
          </div>

          <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Rubric ({cp.checkedRubric.length}/{study.rubric.length})
            </div>
            <div className="row-list">
              {study.rubric.map((item, idx) => {
                const checked = cp.checkedRubric.includes(idx);
                return (
                  <label
                    key={idx}
                    className={`rubric-item ${checked ? 'done' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRubric(idx)}
                      style={{ marginTop: 3, flexShrink: 0 }}
                    />
                    <span className="roadmap-text" style={{ minWidth: 0 }}>
                      <MathText text={item} />
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <button type="button" className="btn btn-sm" onClick={() => setShowSample((s) => !s)}>
                {showSample ? 'Hide sample answer' : 'Sample answer'}
              </button>
              {!confirmReset ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={!hasEntries}
                  onClick={() => setConfirmReset(true)}
                >
                  Reset
                </button>
              ) : (
                <span style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                  <span className="muted">Clear notes and rubric checks?</span>
                  <button type="button" className="btn btn-sm" onClick={resetCase}>
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                </span>
              )}
            </div>
            {showSample && (
              <div className="callout" style={{ marginTop: 10 }}>
                {study.sampleAnswer.map((sec) => (
                  <div key={sec.heading} style={{ marginBottom: 8 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 3 }}>{sec.heading}</div>
                    <ul style={{ margin: 0, paddingLeft: '1.25em', fontSize: 13 }}>
                      {sec.bullets.map((b, i) => (
                        <li key={i} style={{ marginBottom: 3 }}><MathText text={b} /></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
      </section>
    </div>
  );
};
