import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, CheckSquare, Square } from 'lucide-react';
import type { HubRoute, HubState, RoleTag } from '../../types/hub';
import { AB_CHEAT_SHEET, CASE_STUDIES } from '../../data/cases/cases';
import { getCaseProgress } from '../../lib/hubStore';
import { MathText } from '../MathText';

interface Props {
  hubState: HubState;
  initialCaseId?: string;
  onUpdateHub: (next: HubState) => void;
  onNavigate: (r: HubRoute) => void;
}

export const CaseStudiesPage: React.FC<Props> = ({
  hubState,
  initialCaseId,
  onUpdateHub,
  onNavigate,
}) => {
  const [roleFilter, setRoleFilter] = useState<'All' | RoleTag>('All');
  const [selectedId, setSelectedId] = useState<string>(initialCaseId ?? CASE_STUDIES[0].id);
  const [showSample, setShowSample] = useState(false);

  useEffect(() => {
    if (initialCaseId && CASE_STUDIES.some((c) => c.id === initialCaseId)) {
      setSelectedId(initialCaseId);
    }
  }, [initialCaseId]);

  const filtered = useMemo(
    () =>
      CASE_STUDIES.filter((c) => {
        if (roleFilter !== 'All' && c.role !== roleFilter && c.role !== 'Shared') return false;
        return true;
      }),
    [roleFilter]
  );

  const study = CASE_STUDIES.find((c) => c.id === selectedId) ?? CASE_STUDIES[0];
  const cp = getCaseProgress(hubState, study.id);
  const doneCount = CASE_STUDIES.filter((c) => hubState.cases[c.id]?.completed).length;

  const updateNote = (secId: string, val: string) => {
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
    onUpdateHub({
      ...hubState,
      cases: {
        ...hubState.cases,
        [study.id]: { ...cp, completed: !cp.completed },
      },
    });
  };

  return (
    <div className="stage-inner">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 className="display-title">Case Studies &amp; A/B Tests</h1>
          <p className="page-lead" style={{ marginTop: 6 }}>
            Product sense, metric debugging, experiment design, and statistical pitfalls — draft your structured answers (saved automatically) and grade yourself with the rubric.
          </p>
        </div>
        <span className="tag tag-accent" style={{ fontFamily: 'var(--font-mono)' }}>
          {doneCount}/{CASE_STUDIES.length} complete
        </span>
      </div>

      <div className="studio-layout">
        <aside className="studio-list-panel" aria-label="Case study list">
          <div className="studio-filters">
            <select
              className="studio-filter-select"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'All' | RoleTag)}
              aria-label="Filter case studies by role"
            >
              <option value="All">All roles</option>
              <option value="Shared">Shared</option>
              <option value="DA Core">DA Core</option>
              <option value="DS Core">DS Core</option>
            </select>
          </div>
          <div className="studio-list">
            {filtered.map((c) => {
              const done = !!hubState.cases[c.id]?.completed;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`studio-list-item ${c.id === study.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedId(c.id);
                    setShowSample(false);
                  }}
                >
                  <div className="studio-item-title">
                    <span>{c.title}</span>
                    {done && <CheckCircle2 size={14} color="var(--ok)" style={{ flexShrink: 0 }} />}
                  </div>
                  <div className="studio-item-meta">
                    <span className={`diff-${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
                    <span>{c.role}</span>
                    <span>{c.estimatedMinutes}m</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="quiz-sheet" style={{ padding: '22px 24px' }}>
          <div className="quiz-meta-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <span className="tag"><span className={`diff-${study.difficulty.toLowerCase()}`}>{study.difficulty}</span></span>
              <span className="tag tag-accent">{study.role}</span>
              <span className="tag tag-gold">{study.category}</span>
              <span className="tag">~{study.estimatedMinutes} min</span>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${cp.completed ? '' : 'btn-primary'}`}
              onClick={toggleComplete}
            >
              <CheckCircle2 size={14} color={cp.completed ? 'var(--ok)' : 'currentColor'} />
              {cp.completed ? 'Completed' : 'Mark complete'}
            </button>
          </div>

          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.48rem', margin: '0 0 8px' }}>{study.title}</h2>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.04rem', lineHeight: 1.62, margin: '0 0 14px' }}>
            <MathText text={study.context} />
          </p>

          {study.dataSnapshot && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, padding: '12px 14px', background: 'var(--surface-tint)', border: '1px solid var(--grid)', borderRadius: 'var(--r-md)', marginBottom: 16 }}>
              {study.dataSnapshot.map((d) => (
                <div key={d.label} className="stat-pair" style={{ minWidth: 140 }}>
                  <span className="stat-k">{d.label}</span>
                  <span className="stat-v" style={{ fontSize: '0.96rem' }}>{d.value}</span>
                </div>
              ))}
            </div>
          )}

          {study.stat134Link && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ marginBottom: 12, color: 'var(--accent)' }}
              onClick={() => onNavigate({ section: 'stat134', view: 'module', moduleId: study.stat134Link!.moduleId, tab: 'lecture' })}
            >
              {study.stat134Link.label} <ArrowRight size={13} />
            </button>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 6 }}>
            {study.sections.map((sec) => (
              <div key={sec.id}>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, marginBottom: 6 }}>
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

          <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--grid)' }}>
            <h3 style={{ fontSize: '0.95rem', margin: '0 0 10px' }}>Self-check rubric ({cp.checkedRubric.length}/{study.rubric.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {study.rubric.map((item, idx) => {
                const checked = cp.checkedRubric.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`roadmap-task ${checked ? 'done' : ''}`}
                    style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => toggleRubric(idx)}
                  >
                    <span style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '0.88rem', color: 'var(--ink)' }}>
                      {checked ? <CheckSquare size={17} color="var(--ok)" style={{ flexShrink: 0, marginTop: 2 }} /> : <Square size={17} color="var(--ink-muted)" style={{ flexShrink: 0, marginTop: 2 }} />}
                      <span><MathText text={item} /></span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <button type="button" className="btn btn-sm" onClick={() => setShowSample((s) => !s)}>
              {showSample ? 'Hide sample strong answer' : 'Reveal sample strong answer'}
            </button>
            {showSample && (
              <div className="callout callout-example" style={{ marginTop: 12 }}>
                {study.sampleAnswer.map((sec) => (
                  <div key={sec.heading} style={{ marginBottom: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', marginBottom: 4 }}>{sec.heading}</div>
                    <ul style={{ margin: 0, paddingLeft: '1.25em', fontSize: '0.88rem' }}>
                      {sec.bullets.map((b, i) => (
                        <li key={i} style={{ marginBottom: 4 }}><MathText text={b} /></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <section style={{ marginTop: 32 }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: 8 }}>
          A/B testing &amp; case quick reference
        </h2>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Concept</th>
                <th>Key formula / interview takeaway</th>
              </tr>
            </thead>
            <tbody>
              {AB_CHEAT_SHEET.map((row) => (
                <tr key={row.term}>
                  <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{row.term}</td>
                  <td>{row.formula}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
