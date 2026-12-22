import React, { useEffect, useMemo, useState } from 'react';
import type { SqlJsStatic } from 'sql.js';
import type { DifficultyLevel, HubState, RoleTag } from '../../types/hub';
import { SQL_PROBLEMS } from '../../data/sql';
import {
  execQueryOnSeed,
  getSqlEngine,
  gradeSqlProblem,
  previewTableRows,
  type QueryResultTable,
  type SqlGradeReport,
  type SqlRunResult,
} from '../../lib/sqlRunner';
import { MathText } from '../MathText';

interface Props {
  hubState: HubState;
  initialProblemId?: string;
  onUpdateHub: (next: HubState) => void;
}

const ResultTable: React.FC<{ table: QueryResultTable; emptyMsg?: string }> = ({ table, emptyMsg }) => {
  if (table.columns.length === 0) {
    return <div className="muted" style={{ fontSize: 12.5 }}>{emptyMsg ?? 'No columns returned.'}</div>;
  }
  return (
    <div className="data-table-wrap" style={{ margin: '6px 0 0' }}>
      <table className="data-table">
        <thead>
          <tr>
            {table.columns.map((c, i) => (
              <th key={i}><code>{c}</code></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.values.length === 0 ? (
            <tr>
              <td colSpan={table.columns.length} className="muted">0 rows</td>
            </tr>
          ) : (
            table.values.map((row, r) => (
              <tr key={r}>
                {row.map((val, c) => (
                  <td key={c}>
                    <code>{val === null ? 'NULL' : String(val)}</code>
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export const SqlStudio: React.FC<Props> = ({ hubState, initialProblemId, onUpdateHub }) => {
  const [sqlEngine, setSqlEngine] = useState<SqlJsStatic | null>(null);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [diffFilter, setDiffFilter] = useState<'All' | DifficultyLevel>('All');
  const [roleFilter, setRoleFilter] = useState<'All' | RoleTag>('All');
  const [selectedId, setSelectedId] = useState<string>(initialProblemId ?? SQL_PROBLEMS[0].id);
  const [showSchema, setShowSchema] = useState(true);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [runResult, setRunResult] = useState<SqlRunResult | null>(null);
  const [gradeReport, setGradeReport] = useState<SqlGradeReport | null>(null);

  useEffect(() => {
    let alive = true;
    getSqlEngine()
      .then((SQL) => {
        if (alive) setSqlEngine(SQL);
      })
      .catch((err) => {
        if (alive) setEngineError(err instanceof Error ? err.message : 'Failed to load SQL runtime.');
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (initialProblemId && SQL_PROBLEMS.some((p) => p.id === initialProblemId)) {
      setSelectedId(initialProblemId);
    }
  }, [initialProblemId]);

  const filtered = useMemo(
    () =>
      SQL_PROBLEMS.filter((p) => {
        if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
        if (roleFilter !== 'All' && p.role !== roleFilter && p.role !== 'Shared') return false;
        return true;
      }),
    [diffFilter, roleFilter]
  );

  const problem = SQL_PROBLEMS.find((p) => p.id === selectedId) ?? SQL_PROBLEMS[0];
  const code = hubState.sqlDrafts[problem.id] ?? problem.starterSql;
  const solvedCount = SQL_PROBLEMS.filter((p) => hubState.sqlSolved[p.id]).length;

  const previews = useMemo(() => {
    if (!sqlEngine) return {};
    const map: Record<string, QueryResultTable> = {};
    for (const t of problem.tables) {
      map[t.name] = previewTableRows(sqlEngine, problem.schemaSql, problem.seedSql, t.name, 8);
    }
    return map;
  }, [sqlEngine, problem]);

  const selectProblem = (id: string) => {
    setSelectedId(id);
    setShowHint(false);
    setShowSolution(false);
    setRunResult(null);
    setGradeReport(null);
  };

  const updateCode = (val: string) => {
    onUpdateHub({
      ...hubState,
      sqlDrafts: { ...hubState.sqlDrafts, [problem.id]: val },
    });
  };

  const handleRun = () => {
    if (!sqlEngine) return;
    setGradeReport(null);
    setRunResult(execQueryOnSeed(sqlEngine, problem.schemaSql, problem.seedSql, code));
  };

  const handleSubmit = () => {
    if (!sqlEngine) return;
    setRunResult(null);
    const report = gradeSqlProblem(sqlEngine, problem, code);
    setGradeReport(report);
    if (report.passed && !hubState.sqlSolved[problem.id]) {
      onUpdateHub({
        ...hubState,
        sqlSolved: { ...hubState.sqlSolved, [problem.id]: true },
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      updateCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="stage-inner">
      <div className="page-header">
        <h1 className="page-title">SQL</h1>
        <span className="muted" style={{ fontSize: 13 }}>
          {solvedCount === 0 ? 'Not started' : `${solvedCount}/${SQL_PROBLEMS.length} solved`}
        </span>
      </div>

      {engineError && (
        <div className="feedback-panel err" style={{ marginTop: 0, marginBottom: 14 }}>
          {engineError}
        </div>
      )}

      <div className="studio-layout">
        <aside className="studio-list-panel" aria-label="SQL problems">
          <div className="studio-filters">
            <div style={{ display: 'flex', gap: 6 }}>
              <select
                className="studio-filter-select"
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value as 'All' | DifficultyLevel)}
                aria-label="Difficulty"
              >
                <option value="All">All levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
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
          </div>
          <div className="studio-list">
            {filtered.map((p) => {
              const solved = !!hubState.sqlSolved[p.id];
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`studio-list-item ${p.id === problem.id ? 'active' : ''}`}
                  onClick={() => selectProblem(p.id)}
                >
                  <div className="studio-item-title">
                    <span>{p.title}</span>
                    {solved && <span className="solved-mark">Done</span>}
                  </div>
                  <div className="studio-item-meta">
                    <span>{p.difficulty}</span>
                    <span>{p.role}</span>
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="muted" style={{ padding: 12, fontSize: 12.5 }}>
                No matches.
              </div>
            )}
          </div>
        </aside>

        <section className="quiz-sheet">
          <div className="quiz-meta-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="label">{problem.difficulty}</span>
              <span className="label">{problem.role}</span>
              {problem.tags.map((t) => <span key={t} className="label">{t}</span>)}
            </div>
            {hubState.sqlSolved[problem.id] && <span className="label label-ok">Solved</span>}
          </div>

          <h2 style={{ fontSize: 17, fontWeight: 600, margin: '0 0 6px' }}>{problem.title}</h2>
          <p style={{ fontSize: 14, lineHeight: 1.55, margin: '0 0 12px' }}>
            <MathText text={problem.prompt} />
          </p>

          <div style={{ marginBottom: 12 }}>
            <button type="button" className="text-link-btn" onClick={() => setShowSchema((s) => !s)}>
              {showSchema ? 'Hide schema' : 'Show schema'}
            </button>
            {showSchema && (
              <div className="schema-grid" style={{ marginTop: 8 }}>
                {problem.tables.map((t) => (
                  <div key={t.name} className="schema-box">
                    <div style={{ fontSize: 12.5, marginBottom: 4 }}>
                      <code style={{ fontWeight: 500 }}>{t.name}</code>{' '}
                      <span className="muted">
                        ({t.columns.map((c) => `${c.name}: ${c.type}`).join(', ')})
                      </span>
                    </div>
                    {previews[t.name] && <ResultTable table={previews[t.name]} />}
                  </div>
                ))}
              </div>
            )}
          </div>

          <textarea
            className="code-editor"
            value={code}
            onChange={(e) => updateCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            aria-label="SQL query"
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            <button type="button" className="btn btn-sm" onClick={handleRun} disabled={!sqlEngine}>
              Run
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={!sqlEngine}>
              Submit
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowHint((h) => !h)}>
              {showHint ? 'Hide hint' : 'Hint'}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowSolution((s) => !s)}>
              {showSolution ? 'Hide solution' : 'Solution'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                updateCode(problem.starterSql);
                setRunResult(null);
                setGradeReport(null);
              }}
            >
              Reset
            </button>
          </div>

          {showHint && (
            <div className="hint-box">
              <MathText text={problem.hint} />
            </div>
          )}

          {showSolution && (
            <div className="callout" style={{ marginTop: 12 }}>
              <div className="callout-title">Solution</div>
              <pre className="code-pre">{problem.solutionSql}</pre>
              <p className="muted" style={{ margin: '8px 0 0', fontSize: 13 }}>
                <MathText text={problem.explanation} />
              </p>
            </div>
          )}

          {runResult && (
            <div className={runResult.ok ? 'callout' : 'feedback-panel err'} style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: runResult.ok ? 'var(--text)' : 'var(--err)' }}>
                {runResult.ok
                  ? `${runResult.table?.values.length ?? 0} row(s) · ${runResult.durationMs} ms`
                  : 'Error'}
              </div>
              {runResult.error ? (
                <pre className="code-pre" style={{ color: 'var(--err)' }}>{runResult.error}</pre>
              ) : (
                runResult.table && <ResultTable table={runResult.table} />
              )}
            </div>
          )}

          {gradeReport && (
            <div className={`feedback-panel ${gradeReport.passed ? 'ok' : 'err'}`}>
              <div className="feedback-title">
                {gradeReport.passed ? 'Passed' : 'Failed'}
              </div>
              <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div>Visible: {gradeReport.visible.match ? 'Passed' : gradeReport.visible.reason}</div>
                <div>Hidden: {gradeReport.hidden.match ? 'Passed' : gradeReport.hidden.reason}</div>
              </div>
              {gradeReport.visible.table && !gradeReport.visible.match && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Output</div>
                  <ResultTable table={gradeReport.visible.table} />
                </div>
              )}
              {gradeReport.visible.expected && !gradeReport.visible.match && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Expected</div>
                  <ResultTable table={gradeReport.visible.expected} />
                </div>
              )}
              {gradeReport.passed && (
                <p style={{ margin: '8px 0 0', fontSize: 13 }}>
                  <MathText text={problem.explanation} />
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
