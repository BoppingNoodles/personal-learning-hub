import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { ModuleMeta, Problem, ProgressState } from '../types';
import { MODULE_FORMULAS } from '../data/formulas';
import {
  getModuleMastery,
  getSubskillProgress,
  isSubskillMastered,
  pickNextSubskill,
  recordSubskillAttempt,
} from '../lib/mastery';
import { generateProblemForSubskill } from '../generators';
import { evaluateExpression } from '../lib/expr';
import { fmt } from '../lib/math';
import { AnswerText, JointTableView, MathText } from './MathText';

interface Props {
  module: ModuleMeta;
  progress: ProgressState;
  onUpdateProgress: (next: ProgressState) => void;
  onGoNextModule?: () => void;
}

export function checkNumericAnswer(problem: Extract<Problem, { kind: 'numeric' }>, raw: string) {
  const parsed = evaluateExpression(raw);
  if (!parsed.ok) return { valid: false as const, error: parsed.error };
  const diff = Math.abs(parsed.value - problem.correctValue);
  const relTol = problem.relativeTolerance ?? 0.015;
  const threshold = Math.max(problem.tolerance, Math.abs(problem.correctValue) * relTol);
  return {
    valid: true as const,
    value: parsed.value,
    isCorrect: diff <= threshold,
    diff,
  };
}

const FORMULAS_OPEN_KEY = 'stat134_prep_formulas_open_v1';

export const MasteryQuiz: React.FC<Props> = ({
  module,
  progress,
  onUpdateProgress,
  onGoNextModule,
}) => {
  const [showFormulas, setShowFormulas] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(FORMULAS_OPEN_KEY) !== 'false';
    } catch {
      return true;
    }
  });
  const toggleFormulas = useCallback(() => {
    setShowFormulas((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(FORMULAS_OPEN_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);
  const formulas = MODULE_FORMULAS[module.id] ?? [];

  const [lockedSubskillId, setLockedSubskillId] = useState<string | null>(null);
  const [problem, setProblem] = useState<Problem>(() => {
    const pick = pickNextSubskill(progress, module.subskills.map((s) => s.id), null);
    const p = getSubskillProgress(progress, pick.subskillId);
    return generateProblemForSubskill(pick.subskillId, pick.targetDifficulty, p.recentTemplateIds);
  });

  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [numericInput, setNumericInput] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    isCorrect: boolean;
    enteredValue?: number;
    chosenId?: string;
    wasHinted: boolean;
  } | null>(null);
  const [sessionCount, setSessionCount] = useState(0);

  const moduleMastery = useMemo(() => getModuleMastery(progress, module), [progress, module]);

  useEffect(() => {
    setLockedSubskillId(null);
    const pick = pickNextSubskill(progress, module.subskills.map((s) => s.id), null);
    const p = getSubskillProgress(progress, pick.subskillId);
    setProblem(generateProblemForSubskill(pick.subskillId, pick.targetDifficulty, p.recentTemplateIds));
    setSelectedChoice(null);
    setNumericInput('');
    setHintOpen(false);
    setParseError(null);
    setSubmitted(null);
    setSessionCount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module.id]);

  const livePreview = useMemo(() => {
    if (problem.kind !== 'numeric' || !numericInput.trim()) return null;
    const res = evaluateExpression(numericInput);
    return res.ok ? res.value : null;
  }, [problem.kind, numericInput]);

  const loadNext = useCallback(
    (latestProgress: ProgressState, forceSubskill?: string | null) => {
      const targetLock = forceSubskill === undefined ? lockedSubskillId : forceSubskill;
      let nextSubId: string;
      let nextDiff: 1 | 2 | 3;
      if (targetLock) {
        const sp = getSubskillProgress(latestProgress, targetLock);
        nextSubId = targetLock;
        nextDiff = sp.streak >= 2 ? 3 : sp.streak === 1 || sp.score >= 55 ? 2 : 1;
      } else {
        const pick = pickNextSubskill(
          latestProgress,
          module.subskills.map((s) => s.id),
          problem.subskillId
        );
        nextSubId = pick.subskillId;
        nextDiff = pick.targetDifficulty;
      }
      const sp = getSubskillProgress(latestProgress, nextSubId);
      setProblem(generateProblemForSubskill(nextSubId, nextDiff, sp.recentTemplateIds));
      setSelectedChoice(null);
      setNumericInput('');
      setHintOpen(false);
      setParseError(null);
      setSubmitted(null);
    },
    [lockedSubskillId, module.subskills, problem.subskillId]
  );

  const handleCheck = useCallback(() => {
    if (submitted) {
      loadNext(progress);
      return;
    }
    let isCorrect = false;
    let enteredValue: number | undefined;
    let chosenId: string | undefined;

    if (problem.kind === 'mcq') {
      if (!selectedChoice) return;
      chosenId = selectedChoice;
      isCorrect = selectedChoice === problem.correctChoiceId;
    } else {
      const checked = checkNumericAnswer(problem, numericInput);
      if (!checked.valid) {
        setParseError(checked.error);
        return;
      }
      setParseError(null);
      enteredValue = checked.value;
      isCorrect = checked.isCorrect;
    }

    const updated = recordSubskillAttempt(progress, problem.subskillId, problem.templateId, isCorrect, hintOpen);
    updated.lastActiveModuleId = module.id;
    onUpdateProgress(updated);
    setSessionCount((c) => c + 1);
    setSubmitted({ isCorrect, enteredValue, chosenId, wasHinted: hintOpen });
  }, [submitted, loadNext, progress, problem, selectedChoice, numericInput, hintOpen, module.id, onUpdateProgress]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleCheck();
        }
        return;
      }
      if (problem.kind === 'mcq' && !submitted) {
        const key = e.key.toUpperCase();
        if (['A', 'B', 'C', 'D'].includes(key) && problem.choices.some((c) => c.id === key)) {
          setSelectedChoice(key);
        }
      }
      if (e.key === 'Enter' && submitted) {
        e.preventDefault();
        loadNext(progress);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleCheck, loadNext, problem, progress, submitted]);

  const currentSubMeta = module.subskills.find((s) => s.id === problem.subskillId);
  const diffLabel =
    problem.difficulty === 1 ? 'Foundation' : problem.difficulty === 2 ? 'Midterm' : 'Final';

  return (
    <div>
      {moduleMastery.isMastered && (
        <div
          className="feedback-panel ok"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            marginTop: 0,
            marginBottom: 12,
          }}
        >
          <span>Module mastered.</span>
          {onGoNextModule && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onGoNextModule}>
              Next module
            </button>
          )}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        <span className="muted" style={{ fontSize: 12.5 }}>Subskills (click to focus)</span>
        <div style={{ display: 'flex', gap: 8 }}>
          {lockedSubskillId && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setLockedSubskillId(null);
                loadNext(progress, null);
              }}
            >
              All subskills
            </button>
          )}
          <button type="button" className="btn btn-sm" onClick={toggleFormulas}>
            {showFormulas ? 'Hide formulas' : 'Formulas'}
          </button>
        </div>
      </div>

      <div className="subskill-grid">
        {module.subskills.map((s) => {
          const sp = getSubskillProgress(progress, s.id);
          const mastered = isSubskillMastered(sp);
          const isCurrent = problem.subskillId === s.id;
          const isLocked = lockedSubskillId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                const nextLock = isLocked ? null : s.id;
                setLockedSubskillId(nextLock);
                loadNext(progress, nextLock);
              }}
              className={`subskill-item ${mastered ? 'mastered' : ''} ${isCurrent ? 'current' : ''}`}
            >
              <div className="subskill-top">
                <span>{s.title}</span>
                {mastered && <span className="solved-mark">Mastered</span>}
              </div>
              {sp.attempts === 0 ? (
                <div className="subskill-meta">Not started</div>
              ) : (
                <>
                  <div className="prog-track" style={{ marginTop: 5 }}>
                    <span
                      style={{
                        width: `${sp.score}%`,
                        background: mastered ? 'var(--ok)' : 'var(--accent)',
                      }}
                    />
                  </div>
                  <div className="subskill-meta">
                    {sp.score}% · {sp.correct}/{sp.attempts} · streak {sp.streak}
                  </div>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className={`quiz-with-formulas ${showFormulas ? '' : 'no-rail'}`}>
        <div className="quiz-sheet">
          <div className="quiz-meta-row">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span className="label">{currentSubMeta?.title ?? 'Practice'}</span>
              <span className="label">{diffLabel}</span>
              <span className="label">{problem.examTag}</span>
            </div>
            <span className="muted" style={{ fontSize: 12 }}>
              #{sessionCount + (submitted ? 0 : 1)}
            </span>
          </div>

          <div className="quiz-prompt">
            <MathText text={problem.prompt} />
            {problem.table && <JointTableView data={problem.table} />}
          </div>

          {problem.kind === 'mcq' ? (
            <div className="choices-list">
              {problem.choices.map((c) => {
                const isSelected = selectedChoice === c.id;
                let cls = 'choice-btn';
                if (submitted) {
                  if (c.id === problem.correctChoiceId) cls += ' correct';
                  else if (isSelected && !submitted.isCorrect) cls += ' wrong';
                } else if (isSelected) {
                  cls += ' selected';
                }
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={cls}
                    disabled={!!submitted}
                    onClick={() => setSelectedChoice(c.id)}
                  >
                    <span className="choice-key">{c.id}</span>
                    <span>
                      <MathText text={c.text} />
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div>
              <div className="numeric-row">
                <input
                  type="text"
                  className="numeric-input"
                  placeholder={problem.placeholder ?? '3/8, 1-e^-2, Phi(1.5)'}
                  value={numericInput}
                  disabled={!!submitted}
                  onChange={(e) => {
                    setNumericInput(e.target.value);
                    if (parseError) setParseError(null);
                  }}
                  aria-label="Answer"
                />
                {livePreview !== null && (
                  <span className="numeric-preview">= {fmt(livePreview, 5)}</span>
                )}
              </div>
              {problem.formatNote && (
                <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
                  {problem.formatNote}
                </div>
              )}
              {parseError && (
                <div style={{ fontSize: 12.5, color: 'var(--err)', marginBottom: 8 }}>
                  {parseError}
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 12 }}>
            {!submitted ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleCheck}
                  disabled={problem.kind === 'mcq' ? !selectedChoice : !numericInput.trim()}
                >
                  Check
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setHintOpen((h) => !h)}>
                  {hintOpen ? 'Hide hint' : 'Hint'}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => loadNext(progress)}>
                  Skip
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => loadNext(progress)}>
                Next
              </button>
            )}
          </div>

          {hintOpen && !submitted && (
            <div className="hint-box">
              <MathText text={problem.hint} />
            </div>
          )}

          {submitted && (
            <div className={`feedback-panel ${submitted.isCorrect ? 'ok' : 'err'}`}>
              <div className="feedback-title">
                {submitted.isCorrect ? (submitted.wasHinted ? 'Correct (hint used)' : 'Correct') : 'Incorrect'}
              </div>
              <div style={{ fontSize: 13.5, marginBottom: 8 }}>
                <strong>Answer:</strong> <AnswerText text={problem.answerDisplay} />
                {problem.kind === 'numeric' && submitted.enteredValue !== undefined && !submitted.isCorrect && (
                  <span className="muted" style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                    ({fmt(submitted.enteredValue, 4)} vs {fmt(problem.correctValue, 4)})
                  </span>
                )}
              </div>
              <ol className="solution-steps">
                {problem.solutionSteps.map((step, i) => (
                  <li key={i}>
                    <MathText text={step} />
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {showFormulas && (
          <aside className="formula-rail" aria-label="Formulas">
            <div className="formula-rail-head">
              <span>Formulas</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: '2px 6px' }}
                onClick={toggleFormulas}
              >
                Hide
              </button>
            </div>
            <div className="formula-rail-list">
              {formulas.map((f, i) => (
                <div key={i} className={`formula-item ${f.isTrap ? 'trap' : ''}`}>
                  <div className="formula-label">{f.label}</div>
                  <div className="formula-tex">
                    <MathText text={`$${f.tex}$`} />
                  </div>
                  {f.note && (
                    <div className="formula-note">
                      <MathText text={f.note} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
