import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Lightbulb, Loader2, Play, RotateCcw, Send, XCircle } from 'lucide-react';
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
    setStatusMsg('Running Python...');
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
    setStatusMsg('Running unit tests...');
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
      void handleSubmit();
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
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 className="display-title">Python &amp; Pandas Lab</h1>
          <p className="page-lead" style={{ marginTop: 6 }}>
            Pure Python, Pandas wrangling, and DS/Stats functions graded with real Pyodide (WebAssembly Python) directly in your browser. Runtime downloads lazily on your first run (~10 MB, cached).
          </p>
        </div>
        <span className="tag tag-accent" style={{ fontFamily: 'var(--font-mono)' }}>
          {solvedCount}/{PYTHON_PROBLEMS.length} solved
        </span>
      </div>

      <div className="studio-layout">
        <aside className="studio-list-panel" aria-label="Python problem list">
          <div className="studio-filters">
            <select
              className="studio-filter-select"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'All' | PythonCategory)}
              aria-label="Filter by category"
            >
              <option value="All">All categories</option>
              <option value="Python">Pure Python</option>
              <option value="Pandas">Pandas</option>
              <option value="Stats / ML">Stats / ML</option>
            </select>
            <div style={{ display: 'flex', gap: 6 }}>
              <select
                className="studio-filter-select"
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value as 'All' | DifficultyLevel)}
                aria-label="Filter by difficulty"
              >
                <option value="All">All levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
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
                    {solved && <CheckCircle2 size={14} color="var(--ok)" style={{ flexShrink: 0 }} />}
                  </div>
                  <div className="studio-item-meta">
                    <span className={`diff-${p.difficulty.toLowerCase()}`}>{p.difficulty}</span>
                    <span>{p.category}</span>
                    <span>{p.role}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="quiz-sheet" style={{ padding: '22px 24px' }}>
          <div className="quiz-meta-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <span className="tag"><span className={`diff-${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span></span>
              <span className="tag tag-accent">{problem.category}</span>
              <span className="tag tag-gold">{problem.role}</span>
              {problem.needsPandas && <span className="tag">pandas</span>}
              {problem.needsNumpy && <span className="tag">numpy</span>}
            </div>
            {hubState.pythonSolved[problem.id] && (
              <span className="tag tag-ok"><CheckCircle2 size={13} /> Solved</span>
            )}
          </div>

          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', margin: '0 0 8px' }}>{problem.title}</h2>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.02rem', lineHeight: 1.6, margin: '0 0 14px' }}>
            <MathText text={problem.prompt} />
          </p>

          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}>
            Python 3 editor (Tab inserts 4 spaces · Ctrl+Enter submits tests)
          </label>
          <textarea
            className="code-editor"
            style={{ minHeight: 240 }}
            value={code}
            onChange={(e) => updateCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            aria-label="Python code editor"
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' }}>
            <button className="btn btn-sm" onClick={() => void handleRun()} disabled={running}>
              {running ? <Loader2 size={14} /> : <Play size={14} />} Run code
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => void handleSubmit()} disabled={running}>
              {running ? <Loader2 size={14} /> : <Send size={14} />} Run tests &amp; grade
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowHint((h) => !h)}>
              <Lightbulb size={14} /> {showHint ? 'Hide hint' : 'Hint'}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowSolution((s) => !s)}>
              {showSolution ? 'Hide solution' : 'Show solution'}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { updateCode(problem.starterCode); setStdoutOnly(null); setReport(null); }}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          {statusMsg && (
            <div style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
              {statusMsg}
            </div>
          )}

          {showHint && (
            <div className="hint-box">
              <MathText text={problem.hint} />
            </div>
          )}

          {showSolution && (
            <div className="callout" style={{ marginTop: 14 }}>
              <div className="callout-title">Reference Python solution</div>
              <pre className="code-pre">{problem.solutionCode}</pre>
              <p style={{ margin: '10px 0 0', fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
                <MathText text={problem.explanation} />
              </p>
            </div>
          )}

          {stdoutOnly && (
            <div className="callout" style={{ marginTop: 14, background: stdoutOnly.ok ? 'var(--surface-tint)' : 'var(--err-soft)', borderColor: stdoutOnly.ok ? 'var(--grid-strong)' : 'var(--err-border)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: stdoutOnly.ok ? 'var(--ink)' : 'var(--err)' }}>
                {stdoutOnly.ok ? 'Executed successfully' : 'Python error'}
              </div>
              {stdoutOnly.stdout && <pre className="code-pre">{stdoutOnly.stdout}</pre>}
              {stdoutOnly.error && <pre className="code-pre" style={{ color: 'var(--err)' }}>{stdoutOnly.error}</pre>}
              {stdoutOnly.ok && !stdoutOnly.stdout && (
                <div style={{ marginTop: 6, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  No printed output — click “Run tests &amp; grade” to test your function!
                </div>
              )}
            </div>
          )}

          {report && (
            <div className={`feedback-panel ${report.allPassed ? 'ok' : 'err'}`}>
              <div className="feedback-title" style={{ color: report.allPassed ? 'var(--ok)' : 'var(--err)' }}>
                {report.allPassed ? (
                  <><CheckCircle2 size={18} /> All {report.tests.length} test cases passed!</>
                ) : (
                  <><XCircle size={18} /> {report.error ? 'Error while running code' : 'Some tests failed'}</>
                )}
              </div>
              {report.error && <pre className="code-pre" style={{ color: 'var(--err)' }}>{report.error}</pre>}
              {report.stdout && <pre className="code-pre">{report.stdout}</pre>}
              {report.tests.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                  {report.tests.map((t, i) => (
                    <div key={i} style={{ fontSize: '0.86rem', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      {t.passed ? <CheckCircle2 size={16} color="var(--ok)" style={{ flexShrink: 0, marginTop: 2 }} /> : <XCircle size={16} color="var(--err)" style={{ flexShrink: 0, marginTop: 2 }} />}
                      <div>
                        <strong>{t.name}</strong>
                        {!t.passed && t.error && (
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--err)' }}>{t.error}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {report.allPassed && (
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
