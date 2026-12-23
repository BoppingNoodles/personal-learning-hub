import React, { useEffect, useMemo, useState } from 'react';
import type { DifficultyLevel, HubState, PythonCategory, RoleTag } from '../../types/hub';
import { PYTHON_PROBLEMS } from '../../data/python/problems';
import { getOrderedIdsForKind } from '../../data/curriculum';
import { gradePythonProblem, runPythonCode, type PythonRunReport } from '../../lib/pythonRunner';
import { MathText } from '../MathText';

interface Props {
  hubState: HubState;
  initialProblemId?: string;
  resetKey?: number;
  onUpdateHub: (next: HubState) => void;
}

export const PythonStudio: React.FC<Props> = ({ hubState, initialProblemId, resetKey, onUpdateHub }) => {
  const [catFilter, setCatFilter] = useState<'All' | PythonCategory>('All');
  const [roleFilter, setRoleFilter] = useState<'All' | RoleTag>('All');
  const [diffFilter, setDiffFilter] = useState<'All' | DifficultyLevel>('All');
  const [selectedId, setSelectedId] = useState<string | null>(
    initialProblemId && PYTHON_PROBLEMS.some((p) => p.id === initialProblemId) ? initialProblemId : null
  );
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [running, setRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [stdoutOnly, setStdoutOnly] = useState<{ ok: boolean; stdout: string; error?: string } | null>(null);
  const [report, setReport] = useState<PythonRunReport | null>(null);

  useEffect(() => {
    if (initialProblemId && PYTHON_PROBLEMS.some((p) => p.id === initialProblemId)) {
      setSelectedId(initialProblemId);
    } else {
      setSelectedId(null);
    }
    setShowHint(false);
    setShowSolution(false);
    setStdoutOnly(null);
    setReport(null);
  }, [initialProblemId, resetKey]);

  const filtered = useMemo(
    () =>
      PYTHON_PROBLEMS.filter((p) => {
        if (catFilter !== 'All' && p.category !== catFilter) return false;
        if (diffFilter !== 'All' && p.difficulty !== diffFilter) return false;
        if (roleFilter !== 'All' && p.role !== roleFilter && p.role !== 'Shared') return false;
        return true;
      }),
    [catFilter, roleFilter, diffFilter]
  );

  const problem = selectedId ? PYTHON_PROBLEMS.find((p) => p.id === selectedId) ?? null : null;
  const code = problem ? (hubState.pythonDrafts[problem.id] ?? problem.starterCode) : '';
  const solvedCount = PYTHON_PROBLEMS.filter((p) => hubState.pythonSolved[p.id]).length;

  const selectProblem = (id: string | null) => {
    setSelectedId(id);
    setShowHint(false);
    setShowSolution(false);
    setStdoutOnly(null);
    setReport(null);
    window.scrollTo({ top: 0 });
  };

  const updateCode = (val: string) => {
    if (!problem) return;
    onUpdateHub({
      ...hubState,
      pythonDrafts: { ...hubState.pythonDrafts, [problem.id]: val },
    });
  };

  const handleRun = async () => {
    if (!problem) return;
    setRunning(true);
    setReport(null);
    setStdoutOnly(null);
    setStatusMsg('Running...');
    const res = await runPythonCode(
      code,
      { pandas: problem.needsPandas, numpy: problem.needsNumpy },
      (m) => setStatusMsg(m)
    );
    setRunning(false);
    setStatusMsg(null);
    setStdoutOnly(res);
  };

  const handleSubmit = async () => {
    if (!problem) return;
    setRunning(true);
    setStdoutOnly(null);
    setReport(null);
    setStatusMsg('Testing...');
    const res = await gradePythonProblem(problem, code, (m) => setStatusMsg(m));
    setRunning(false);
    setStatusMsg(null);
    setReport(res);
    if (res.allPassed && !hubState.pythonSolved[problem.id]) {
      onUpdateHub({
        ...hubState,
        pythonSolved: { ...hubState.pythonSolved, [problem.id]: true },
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!running) void handleRun();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '    ' + code.slice(end);
      updateCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const groupedConcepts = useMemo(() => {
    const allowedIds = new Set(filtered.map((p) => p.id));
    const byId = new Map(PYTHON_PROBLEMS.map((p) => [p.id, p]));
    return getOrderedIdsForKind('python')
      .map(({ concept, ids }) => ({
        concept,
        problems: ids.filter((id) => allowedIds.has(id)).map((id) => byId.get(id)!),
      }))
      .filter((g) => g.problems.length > 0);
  }, [filtered]);

  const orderedFiltered = useMemo(
    () => groupedConcepts.flatMap((g) => g.problems),
    [groupedConcepts]
  );

  if (!problem) {
    return (
      <div className="stage-inner">
        <div className="page-header">
          <h1 className="page-title">Python</h1>
          <span className="muted" style={{ fontSize: 13 }}>
            {solvedCount === 0 ? 'Not started' : `${solvedCount}/${PYTHON_PROBLEMS.length} solved`}
          </span>
        </div>

        <div className="bank-filters" aria-label="Filters">
          <select
            className="studio-filter-select"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'All' | PythonCategory)}
            aria-label="Category"
          >
            <option value="All">All categories</option>
            <option value="Python">Python</option>
            <option value="Pandas">Pandas</option>
            <option value="Stats / ML">Stats / ML</option>
          </select>
          <select
            className="studio-filter-select"
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value as 'All' | DifficultyLevel)}
            aria-label="Level"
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

        <div className="concept-groups" aria-label="Python problems">
          {groupedConcepts.map(({ concept, problems }) => {
            const gDone = problems.filter((p) => hubState.pythonSolved[p.id]).length;
            return (
              <section key={concept.id} className="concept-group">
                <div className="concept-group-head">
                  <div>
                    <h2 className="concept-group-title">{concept.title}</h2>
                    <p className="concept-group-sub">{concept.whatToLearn}</p>
                  </div>
                  <span className="muted" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>
                    {gDone}/{problems.length}
                  </span>
                </div>
                <div className="bank-list" role="list">
                  {problems.map((p) => {
                    const solved = !!hubState.pythonSolved[p.id];
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className="bank-row"
                        onClick={() => selectProblem(p.id)}
                      >
                        <span className="bank-row-title">{p.title}</span>
                        <span className="bank-row-meta">{p.difficulty}</span>
                        <span className="bank-row-meta">{p.category}</span>
                        <span className="bank-row-status">
                          {solved ? <span className="solved-mark">Done</span> : null}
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
      </div>
    );
  }

  const navList = orderedFiltered.some((p) => p.id === problem.id) ? orderedFiltered : PYTHON_PROBLEMS;
  const currentIdx = navList.findIndex((p) => p.id === problem.id);
  const prevProblem = currentIdx > 0 ? navList[currentIdx - 1] : null;
  const nextProblem = currentIdx >= 0 && currentIdx < navList.length - 1 ? navList[currentIdx + 1] : null;

  return (
    <div className="stage-inner problem-stage">
      <div className="problem-topbar">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => selectProblem(null)}>
          ← Back to Python
        </button>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={!prevProblem}
            onClick={() => prevProblem && selectProblem(prevProblem.id)}
          >
            Prev
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={!nextProblem}
            onClick={() => nextProblem && selectProblem(nextProblem.id)}
          >
            Next
          </button>
        </div>
      </div>

      <section className="quiz-sheet">
          <div className="quiz-meta-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="label">{problem.difficulty}</span>
              <span className="label">{problem.category}</span>
              <span className="label">{problem.role}</span>
            </div>
            {hubState.pythonSolved[problem.id] && <span className="label label-ok">Solved</span>}
          </div>

          <h2 style={{ fontSize: 17, fontWeight: 600, margin: '0 0 6px' }}>{problem.title}</h2>
          <p style={{ fontSize: 14, lineHeight: 1.55, margin: '0 0 12px' }}>
            <MathText text={problem.prompt} />
          </p>

          <textarea
            className="code-editor"
            style={{ minHeight: 230 }}
            value={code}
            onChange={(e) => updateCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            aria-label="Python code"
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10, alignItems: 'center' }}>
            <button type="button" className="btn btn-sm" onClick={() => void handleRun()} disabled={running}>
              Run
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleSubmit()} disabled={running}>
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
                updateCode(problem.starterCode);
                setStdoutOnly(null);
                setReport(null);
              }}
            >
              Reset
            </button>
            {statusMsg && <span className="muted" style={{ fontSize: 12.5 }}>{statusMsg}</span>}
          </div>

          {showHint && (
            <div className="hint-box">
              <MathText text={problem.hint} />
            </div>
          )}

          {showSolution && (
            <div className="callout" style={{ marginTop: 12 }}>
              <div className="callout-title">Solution</div>
              <pre className="code-pre">{problem.solutionCode}</pre>
              <p className="muted" style={{ margin: '8px 0 0', fontSize: 13 }}>
                <MathText text={problem.explanation} />
              </p>
            </div>
          )}

          {stdoutOnly && (
            <div className={stdoutOnly.ok ? 'callout' : 'feedback-panel err'} style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: stdoutOnly.ok ? 'var(--text)' : 'var(--err)' }}>
                {stdoutOnly.ok ? 'Output' : 'Error'}
              </div>
              {stdoutOnly.stdout && <pre className="code-pre">{stdoutOnly.stdout}</pre>}
              {stdoutOnly.error && <pre className="code-pre" style={{ color: 'var(--err)' }}>{stdoutOnly.error}</pre>}
              {stdoutOnly.ok && !stdoutOnly.stdout && (
                <div className="muted" style={{ marginTop: 4, fontSize: 12.5 }}>No output</div>
              )}
            </div>
          )}

          {report && (
            <div className={`feedback-panel ${report.allPassed ? 'ok' : 'err'}`}>
              <div className="feedback-title">
                {report.allPassed ? 'Passed' : 'Failed'}
              </div>
              {report.error && <pre className="code-pre" style={{ color: 'var(--err)' }}>{report.error}</pre>}
              {report.stdout && <pre className="code-pre">{report.stdout}</pre>}
              {report.tests.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 6 }}>
                  {report.tests.map((t, i) => (
                    <div key={i} style={{ fontSize: 13 }}>
                      <span style={{ color: t.passed ? 'var(--ok)' : 'var(--err)', fontWeight: 600, marginRight: 6 }}>
                        {t.passed ? 'PASS' : 'FAIL'}
                      </span>
                      <span>{t.name}</span>
                      {!t.passed && t.error && (
                        <div className="muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                          {t.error}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {report.allPassed && (
                <p style={{ margin: '8px 0 0', fontSize: 13 }}>
                  <MathText text={problem.explanation} />
                </p>
              )}
            </div>
          )}
        </section>
    </div>
  );
};
