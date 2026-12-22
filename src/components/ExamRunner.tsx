import React, { useEffect, useState } from 'react';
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
        <div className="page-header">
          <h1 className="page-title">Exams</h1>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
            <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
            Timer
          </label>
        </div>

        <div className="row-list">
          {modes.map((m) => {
            const meta = getExamMeta(m);
            return (
              <div key={m} className="row-item row-item-clickable" onClick={() => startExam(m)}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{meta.title}</div>
                  <div className="row-meta">{meta.subtitle}</div>
                </div>
                <span className="muted" style={{ fontSize: 12.5 }}>
                  {meta.count} problems · {meta.minutes} min
                </span>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${m === 'final' ? 'btn-primary' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      startExam(m);
                    }}
                  >
                    Start
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {progress.examHistory.length > 0 && (
          <section style={{ marginTop: 24 }}>
            <div className="section-head" style={{ marginTop: 0 }}>
              <h2 className="section-title">History</h2>
            </div>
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
                      <td>{rec.dateIso}</td>
                      <td>{getExamMeta(rec.mode).title}</td>
                      <td>{rec.score}/{rec.total} ({Math.round((rec.score / rec.total) * 100)}%)</td>
                      <td>{formatTimer(rec.durationSec)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section style={{ marginTop: 24 }}>
          <div className="section-head" style={{ marginTop: 0 }}>
            <h2 className="section-title">Past exam archives</h2>
          </div>
          <div className="row-list">
            {EXAM_ARCHIVE_LINKS.map((l) => (
              <div key={l.url} className="row-item row-item-2col">
                <a href={l.url} target="_blank" rel="noreferrer" style={{ fontSize: 13.5 }}>
                  {l.title}
                </a>
                <span className="muted" style={{ fontSize: 12.5 }}>External</span>
              </div>
            ))}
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
      <div className="page-header">
        <div>
          <h1 className="page-title">{meta.title}</h1>
          <p className="page-sub">{answeredCount}/{problems.length} answered</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {timed && !graded && (
            <span className="label" style={{ fontFamily: 'var(--font-mono)' }}>{formatTimer(elapsed)}</span>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActiveMode(null)}>
            Exit
          </button>
          {!graded ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={gradeExam}>
              Grade
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => startExam(activeMode)}>
              New exam
            </button>
          )}
        </div>
      </div>

      {graded && (
        <div className="panel" style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>
            Score: {graded.score}/{problems.length} ({Math.round((graded.score / problems.length) * 100)}%)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {Object.entries(graded.byModule).map(([modId, stat]) => {
              const mod = getModuleById(modId);
              const allGood = stat.ok === stat.total;
              return (
                <button
                  key={modId}
                  type="button"
                  className="btn btn-sm"
                  style={{
                    borderColor: allGood ? 'var(--ok-border)' : 'var(--err-border)',
                    color: allGood ? 'var(--ok)' : 'var(--err)',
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
            <button key={p.id} type="button" className={cls} onClick={() => setIdx(i)}>
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="quiz-sheet">
        <div className="quiz-meta-row">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className="label">{idx + 1}/{problems.length}</span>
            <span className="label">{getModuleById(current.moduleId)?.shortTitle}</span>
            <span className="label">{current.examTag}</span>
          </div>
          {graded && (
            <span className={`label ${graded.results[current.id] ? 'label-ok' : 'label-err'}`}>
              {graded.results[current.id] ? 'Correct' : 'Incorrect'}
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
              placeholder="3/8, 1-e^-2, Phi(1.2)"
              onChange={(e) => setDrafts((prev) => ({ ...prev, [current.id]: { numeric: e.target.value } }))}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
          <button type="button" className="btn btn-sm" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>
            Previous
          </button>
          {idx < problems.length - 1 ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setIdx((i) => i + 1)}>
              Next
            </button>
          ) : !graded ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={gradeExam}>
              Grade
            </button>
          ) : (
            <span />
          )}
        </div>

        {graded && (
          <div className={`feedback-panel ${graded.results[current.id] ? 'ok' : 'err'}`}>
            <div style={{ fontSize: 13.5, marginBottom: 6 }}>
              <strong>Answer:</strong> <AnswerText text={current.answerDisplay} />
              {current.kind === 'numeric' && (
                <span className="muted" style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                  ({fmt(current.correctValue, 4)})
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
