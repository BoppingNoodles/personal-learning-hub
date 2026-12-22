import React, { useEffect, useMemo, useState } from 'react';
import type { DifficultyLevel, HubState, PythonCategory, RoleTag } from '../../types/hub';
import { PYTHON_PROBLEMS } from '../../data/python/problems';
import { gradePythonProblem, runPythonCode, type PythonRunReport } from '../../lib/pythonRunner';
import { MathText } from '../MathText';

interface Props {
  hubState: HubState;
  initialProblemId?: string;
  onUpdateHub: (next: HubState) => void;
}

export const PythonStudio: React.FC<Props> = ({ hubState, initialProblemId, onUpdateHub }) => {
  const [catFilter, setCatFilter] = useState<'All' | PythonCategory>('All');
  const [roleFilter, setRoleFilter] = useState<'All' | RoleTag>('All');
  const [diffFilter, setDiffFilter] = useState<'All' | DifficultyLevel>('All');
  const [selectedId, setSelectedId] = useState<string>(initialProblemId ?? PYTHON_PROBLEMS[0].id);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [running, setRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [stdoutOnly, setStdoutOnly] = useState<{ ok: boolean; stdout: string; error?: string } | null>(null);
  const [report, setReport] = useState<PythonRunReport | null>(null);

  useEffect(() => {
    if (initialProblemId && PYTHON_PROBLEMS.some((p) => p.id === initialProblemId)) {
      setSelectedId(initialProblemId);
    }
  }, [initialProblemId]);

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

  const problem = PYTHON_PROBLEMS.find((p) => p.id === selectedId) ?? PYTHON_PROBLEMS[0];
  const code = hubState.pythonDrafts[problem.id] ?? problem.starterCode;
  const solvedCount = PYTHON_PROBLEMS.filter((p) => hubState.pythonSolved[p.id]).length;

  const selectProblem = (id: string) => {
    setSelectedId(id);
    setShowHint(false);
    setShowSolution(false);
    setStdoutOnly(null);
    setReport(null);
  };

  const updateCode = (val: string) => {
    onUpdateHub({
      ...hubState,
      pythonDrafts: { ...hubState.pythonDrafts, [problem.id]: val },
    });
  };

  const handleRun = async () => {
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

  return (
    <div className="stage-inner">
      <div className="page-header">
        <h1 className="page-title">Python</h1>
        <span className="muted" style={{ fontSize: 13 }}>
          {solvedCount === 0 ? 'Not started' : `${solvedCount}/${PYTHON_PROBLEMS.length} solved`}
        </span>
      </div>

      <div className="studio-layout">
        <aside className="studio-list-panel" aria-label="Python problems">
          <div className="studio-filters">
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
            <div style={{ display: 'flex', gap: 6 }}>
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
          </div>

          <div className="studio-list">
            {filtered.map((p) => {
              const solved = !!hubState.pythonSolved[p.id];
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
                    <span>{p.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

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
    </div>
  );
};
