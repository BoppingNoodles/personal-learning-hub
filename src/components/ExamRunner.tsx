import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, RefreshCw, XCircle } from 'lucide-react';
import type { ExamMode, Problem, ProgressState } from '../types';
import { generateExam, getExamMeta } from '../generators';
import { getModuleById } from '../data/modules';
import { EXAM_ARCHIVE_LINKS } from '../data/distributions';
import { recordSubskillAttempt } from '../lib/mastery';
import { checkNumericAnswer } from './MasteryQuiz';
import { AnswerText, JointTableView, MathText } from './MathText';
import { fmt } from '../lib/math';

interface Props {
  progress: ProgressState;
  onUpdateProgress: (next: ProgressState) => void;
  onOpenModule: (moduleId: string, tab?: 'lecture' | 'lab' | 'quiz') => void;
}

interface AnswerDraft {
  choiceId?: string;
  numeric?: string;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ExamRunner: React.FC<Props> = ({ progress, onUpdateProgress, onOpenModule }) => {
  const [activeMode, setActiveMode] = useState<ExamMode | null>(null);
  const [timed, setTimed] = useState(true);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [idx, setIdx] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, AnswerDraft>>({});
  const [elapsed, setElapsed] = useState(0);
  const [graded, setGraded] = useState<{
    score: number;
    results: Record<string, boolean>;
    byModule: Record<string, { ok: number; total: number }>;
  } | null>(null);

  useEffect(() => {
    if (!activeMode || graded || !timed) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [activeMode, graded, timed]);

  const startExam = (mode: ExamMode) => {
    const fresh = generateExam(mode, progress);
    setActiveMode(mode);
    setProblems(fresh);
    setIdx(0);
    setDrafts({});
    setElapsed(0);
    setGraded(null);
  };

  const gradeExam = () => {
    if (!activeMode) return;
    let score = 0;
    const results: Record<string, boolean> = {};
    const byModule: Record<string, { ok: number; total: number }> = {};
    let nextProgress = progress;

    for (const p of problems) {
      const draft = drafts[p.id] ?? {};
      let ok = false;
      if (p.kind === 'mcq') {
        ok = draft.choiceId === p.correctChoiceId;
      } else if (draft.numeric) {
        const check = checkNumericAnswer(p, draft.numeric);
        ok = check.valid && check.isCorrect;
      }
      results[p.id] = ok;
      if (ok) score++;
      byModule[p.moduleId] = byModule[p.moduleId] ?? { ok: 0, total: 0 };
      byModule[p.moduleId].total++;
      if (ok) byModule[p.moduleId].ok++;

      nextProgress = recordSubskillAttempt(nextProgress, p.subskillId, p.templateId, ok, false);
    }

    nextProgress = {
      ...nextProgress,
      examHistory: [
        {
          id: `exam-${Date.now()}`,
          mode: activeMode,
          dateIso: new Date().toISOString().slice(0, 10),
          score,
          total: problems.length,
          durationSec: elapsed,
        },
        ...nextProgress.examHistory,
      ].slice(0, 12),
    };
    onUpdateProgress(nextProgress);
    setGraded({ score, results, byModule });
  };

  if (!activeMode) {
    const modes: ExamMode[] = ['final', 'midterm1', 'midterm2', 'weakspots'];
    return (
      <div className="stage-inner">
        <h1 className="display-title">Cumulative exams</h1>
        <p className="page-lead">
          Freshly generated practice exams modeled on UC Berkeley Stat 134 past midterms and finals. Retake any blueprint as many times as you like — numbers and scenarios regenerate every run.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
            Track elapsed timer (optional)
          </label>
        </div>

        <div className="exam-grid">
          {modes.map((m) => {
            const meta = getExamMeta(m);
            return (
              <div key={m} className="exam-card">
                <div style={{ marginBottom: 8 }}>
                  <span className={`tag ${m === 'final' ? 'tag-accent' : m === 'weakspots' ? 'tag-gold' : ''}`}>
                    {meta.count} problems · ~{meta.minutes} min
                  </span>
                </div>
                <h3>{meta.title}</h3>
                <p>{meta.subtitle}</p>
                <button className={`btn ${m === 'final' ? 'btn-primary' : ''}`} onClick={() => startExam(m)}>
                  Start exam
                </button>
              </div>
            );
          })}
        </div>

        {progress.examHistory.length > 0 && (
          <section style={{ marginTop: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: 10 }}>Recent attempts</h2>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Exam</th>
                    <th>Score</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {progress.examHistory.map((rec) => (
                    <tr key={rec.id}>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{rec.dateIso}</td>
                      <td>{getExamMeta(rec.mode).title}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                        {rec.score}/{rec.total} ({Math.round((rec.score / rec.total) * 100)}%)
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{formatTimer(rec.durationSec)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section style={{ marginTop: 34 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', marginBottom: 8 }}>
            Real UC Berkeley past exams &amp; sources
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginTop: 0 }}>
            Once your cumulative mock score feels solid, test yourself on authentic PDF exams from past Berkeley semesters:
          </p>
          <div className="data-table-wrap">
            <table className="data-table">
              <tbody>
                {EXAM_ARCHIVE_LINKS.map((l) => (
                  <tr key={l.url}>
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      <a href={l.url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        {l.title} <ExternalLink size={13} />
                      </a>
                    </td>
                    <td style={{ color: 'var(--ink-soft)' }}>{l.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  const meta = getExamMeta(activeMode);
  const current = problems[idx];
  const draft = drafts[current.id] ?? {};
  const answeredCount = problems.filter((p) => {
    const d = drafts[p.id];
    return p.kind === 'mcq' ? !!d?.choiceId : !!d?.numeric?.trim();
  }).length;

  return (
    <div className="stage-inner">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', margin: 0 }}>{meta.title}</h1>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            {answeredCount}/{problems.length} answered {timed ? `· elapsed ${formatTimer(elapsed)}` : ''}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {timed && !graded && (
            <span className="tag" style={{ fontFamily: 'var(--font-mono)' }}>
              <Clock size={13} /> {formatTimer(elapsed)}
            </span>
          )}
          <button className="btn btn-ghost btn-sm" onClick={() => setActiveMode(null)}>
            Exit exam
          </button>
          {!graded ? (
            <button className="btn btn-primary btn-sm" onClick={gradeExam}>
              Grade exam
            </button>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => startExam(activeMode)}>
              <RefreshCw size={14} /> New version
            </button>
          )}
        </div>
      </div>

      {graded && (
        <div className="callout" style={{ background: 'var(--surface)', borderColor: 'var(--grid-strong)', marginBottom: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 700 }}>
                Score: {graded.score} / {problems.length} ({Math.round((graded.score / problems.length) * 100)}%)
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Results have updated your subskill mastery map automatically. Click any question below to inspect its worked solution.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {Object.entries(graded.byModule).map(([modId, stat]) => {
              const mod = getModuleById(modId);
              const allGood = stat.ok === stat.total;
              return (
                <button
                  key={modId}
                  className={`btn btn-sm`}
                  style={{
                    background: allGood ? 'var(--ok-soft)' : 'var(--err-soft)',
                    borderColor: allGood ? 'var(--ok-border)' : 'var(--err-border)',
                  }}
                  onClick={() => onOpenModule(modId, 'quiz')}
                >
                  {mod?.shortTitle ?? modId}: {stat.ok}/{stat.total}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="exam-nav-strip">
        {problems.map((p, i) => {
          const d = drafts[p.id];
          const answered = p.kind === 'mcq' ? !!d?.choiceId : !!d?.numeric?.trim();
          let cls = 'exam-dot';
          if (i === idx) cls += ' current';
          else if (graded) cls += graded.results[p.id] ? ' graded-ok' : ' graded-err';
          else if (answered) cls += ' answered';
          return (
            <button key={p.id} className={cls} onClick={() => setIdx(i)}>
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="quiz-sheet">
        <div className="quiz-meta-row">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="tag tag-accent">Problem {idx + 1} of {problems.length}</span>
            <span className="tag">{getModuleById(current.moduleId)?.shortTitle}</span>
            <span className="tag tag-gold">{current.examTag}</span>
          </div>
          {graded && (
            <span className={`tag ${graded.results[current.id] ? 'tag-ok' : ''}`} style={!graded.results[current.id] ? { background: 'var(--err-soft)', color: 'var(--err)', borderColor: 'var(--err-border)' } : undefined}>
              {graded.results[current.id] ? <><CheckCircle2 size={13} /> Correct</> : <><XCircle size={13} /> Missed</>}
            </span>
          )}
        </div>

        <div className="quiz-prompt">
          <MathText text={current.prompt} />
          {current.table && <JointTableView data={current.table} />}
        </div>

        {current.kind === 'mcq' ? (
          <div className="choices-list">
            {current.choices.map((c) => {
              const selected = draft.choiceId === c.id;
              let cls = 'choice-btn';
              if (graded) {
                if (c.id === current.correctChoiceId) cls += ' correct';
                else if (selected) cls += ' wrong';
              } else if (selected) {
                cls += ' selected';
              }
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={!!graded}
                  className={cls}
                  onClick={() => setDrafts((prev) => ({ ...prev, [current.id]: { choiceId: c.id } }))}
                >
                  <span className="choice-key">{c.id}</span>
                  <span><MathText text={c.text} /></span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="numeric-row">
            <input
              type="text"
              className="numeric-input"
              disabled={!!graded}
              value={draft.numeric ?? ''}
              placeholder="e.g. 3/8, 1 - e^-2, Phi(1.2)"
              onChange={(e) => setDrafts((prev) => ({ ...prev, [current.id]: { numeric: e.target.value } }))}
            />
            {current.formatNote && (
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{current.formatNote}</span>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18 }}>
          <button className="btn btn-sm" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>
            Previous
          </button>
          {idx < problems.length - 1 ? (
            <button className="btn btn-primary btn-sm" onClick={() => setIdx((i) => i + 1)}>
              Next problem
            </button>
          ) : !graded ? (
            <button className="btn btn-primary btn-sm" onClick={gradeExam}>
              Submit &amp; grade exam
            </button>
          ) : (
            <span />
          )}
        </div>

        {graded && (
          <div className={`feedback-panel ${graded.results[current.id] ? 'ok' : 'err'}`}>
            <div style={{ fontSize: '0.92rem', marginBottom: 8 }}>
              <strong>Answer:</strong> <AnswerText text={current.answerDisplay} />
              {current.kind === 'numeric' && (
                <span style={{ marginLeft: 10, fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  (exact: {fmt(current.correctValue, 4)})
                </span>
              )}
            </div>
            <ol className="solution-steps">
              {current.solutionSteps.map((s, i) => (
                <li key={i}><MathText text={s} /></li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
};
