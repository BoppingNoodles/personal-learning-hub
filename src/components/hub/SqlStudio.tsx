import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, Lightbulb, Play, RotateCcw, Send, XCircle } from 'lucide-react';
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
    return <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>{emptyMsg ?? 'Query returned no columns.'}</div>;
  }
  return (
    <div className="data-table-wrap" style={{ margin: '8px 0 0' }}>
      <table className="data-table">
        <thead>
          <tr>
            {table.columns.map((c, i) => (
              <th key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.values.length === 0 ? (
            <tr>
              <td colSpan={table.columns.length} style={{ color: 'var(--ink-muted)', fontStyle: 'italic' }}>
                0 rows returned
              </td>
            </tr>
          ) : (
            table.values.map((row, r) => (
              <tr key={r}>
                {row.map((val, c) => (
                  <td key={c} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                    {val === null ? <span style={{ color: 'var(--ink-muted)' }}>NULL</span> : String(val)}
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
        if (alive) setEngineError(err instanceof Error ? err.message : 'Failed to load SQLite WASM runtime.');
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
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 className="display-title">SQL Interview Studio</h1>
          <p className="page-lead" style={{ marginTop: 6 }}>
            Real in-browser SQLite 3 execution with auto-grading against both visible and hidden edge-case databases. Press <code>Ctrl+Enter</code> to run.
          </p>
        </div>
        <span className="tag tag-accent" style={{ fontFamily: 'var(--font-mono)' }}>
          {solvedCount}/{SQL_PROBLEMS.length} solved
        </span>
      </div>

      {engineError && (
        <div className="callout" style={{ background: 'var(--err-soft)', borderColor: 'var(--err-border)' }}>
          <strong>SQLite runtime failed to load:</strong> {engineError}
        </div>
      )}

      <div className="studio-layout">
        <aside className="studio-list-panel" aria-label="SQL problem list">
          <div className="studio-filters">
            <div style={{ display: 'flex', gap: 6 }}>
              <select
                className="studio-filter-select"
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value as 'All' | DifficultyLevel)}
                aria-label="Filter by difficulty"
              >
                <option value="All">All difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
              <select
                className="studio-filter-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'All' | RoleTag)}
                aria-label="Filter by role"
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
                    {solved && <CheckCircle2 size={14} color="var(--ok)" style={{ flexShrink: 0 }} />}
                  </div>
                  <div className="studio-item-meta">
                    <span className={`diff-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                    <span>{p.role}</span>
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div style={{ padding: 14, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                No problems match those filters.
              </div>
            )}
          </div>
        </aside>

        <section className="quiz-sheet" style={{ padding: '22px 24px' }}>
          <div className="quiz-meta-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <span className={`tag`}><span className={`diff-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span></span>
              <span className="tag tag-accent">{problem.role}</span>
              <span className="tag tag-gold">{problem.sourceStyle}</span>
              {problem.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
            {hubState.sqlSolved[problem.id] && (
              <span className="tag tag-ok"><CheckCircle2 size={13} /> Solved</span>
            )}
          </div>

          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', margin: '0 0 8px' }}>{problem.title}</h2>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.02rem', lineHeight: 1.6, margin: '0 0 14px' }}>
            <MathText text={problem.prompt} />
          </p>

          <div style={{ marginBottom: 14 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowSchema((s) => !s)}>
              <Eye size={14} /> {showSchema ? 'Hide table schemas & sample rows' : 'Show table schemas & sample rows'}
            </button>
            {showSchema && (
              <div className="schema-grid" style={{ marginTop: 8 }}>
                {problem.tables.map((t) => (
                  <div key={t.name} style={{ background: 'var(--surface-tint)', border: '1px solid var(--grid)', borderRadius: 'var(--r-md)', padding: '10px 12px' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, marginBottom: 4 }}>
                      {t.name}{' '}
                      <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>
                        ({t.columns.map((c) => `${c.name}: ${c.type}`).join(', ')})
                      </span>
                    </div>
                    {previews[t.name] && <ResultTable table={previews[t.name]} />}
                  </div>
                ))}
              </div>
            )}
          </div>

          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}>
            SQLite query {!sqlEngine && !engineError ? '(loading WASM engine...)' : ''}
          </label>
          <textarea
            className="code-editor"
            value={code}
            onChange={(e) => updateCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            aria-label="SQL query editor"
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            <button className="btn btn-sm" onClick={handleRun} disabled={!sqlEngine}>
              <Play size={14} /> Run query
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={!sqlEngine}>
              <Send size={14} /> Submit &amp; grade
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowHint((h) => !h)}>
              <Lightbulb size={14} /> {showHint ? 'Hide hint' : 'Hint'}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowSolution((s) => !s)}>
              {showSolution ? 'Hide solution' : 'Show solution'}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { updateCode(problem.starterSql); setRunResult(null); setGradeReport(null); }}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          {showHint && (
            <div className="hint-box">
              <MathText text={problem.hint} />
            </div>
          )}

          {showSolution && (
            <div className="callout" style={{ marginTop: 14 }}>
              <div className="callout-title">Reference SQLite solution</div>
              <pre className="code-pre">{problem.solutionSql}</pre>
              <p style={{ margin: '10px 0 0', fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
                <MathText text={problem.explanation} />
              </p>
            </div>
          )}

          {runResult && (
            <div className="callout" style={{ marginTop: 14, background: runResult.ok ? 'var(--surface-tint)' : 'var(--err-soft)', borderColor: runResult.ok ? 'var(--grid-strong)' : 'var(--err-border)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: runResult.ok ? 'var(--ink)' : 'var(--err)' }}>
                {runResult.ok
                  ? `Ran in ${runResult.durationMs} ms · ${runResult.table?.values.length ?? 0} row(s)`
                  : 'SQL error'}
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
              <div className="feedback-title" style={{ color: gradeReport.passed ? 'var(--ok)' : 'var(--err)' }}>
                {gradeReport.passed ? (
                  <><CheckCircle2 size={18} /> All tests passed (visible + hidden edge cases!)</>
                ) : (
                  <><XCircle size={18} /> Not quite — check the test details below</>
                )}
              </div>
              <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div>
                  <strong>Visible dataset:</strong>{' '}
                  {gradeReport.visible.match ? 'Passed' : `Failed — ${gradeReport.visible.reason}`}
                </div>
                <div>
                  <strong>Hidden edge-case dataset:</strong>{' '}
                  {gradeReport.hidden.match ? 'Passed' : `Failed — ${gradeReport.hidden.reason}`}
                </div>
              </div>
              {gradeReport.visible.table && !gradeReport.visible.match && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Your output:</div>
                  <ResultTable table={gradeReport.visible.table} />
                </div>
              )}
              {gradeReport.visible.expected && !gradeReport.visible.match && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Expected output:</div>
                  <ResultTable table={gradeReport.visible.expected} />
                </div>
              )}
              {gradeReport.passed && (
                <p style={{ margin: '10px 0 0', fontSize: '0.88rem' }}>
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
