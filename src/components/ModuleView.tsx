import React, { useState } from 'react';
import type { LectureBlock, ModuleMeta, ProgressState } from '../types';
import { LECTURES } from '../data/lectures';
import { getModuleMastery } from '../lib/mastery';
import { MathBlock, MathText } from './MathText';
import { ModuleLab } from './labs/ModuleLab';
import { MasteryQuiz } from './MasteryQuiz';

interface Props {
  module: ModuleMeta;
  tab: 'lecture' | 'lab' | 'quiz';
  onTabChange: (tab: 'lecture' | 'lab' | 'quiz') => void;
  progress: ProgressState;
  onUpdateProgress: (next: ProgressState) => void;
  onGoNextModule?: () => void;
}

const PauseAndCheck: React.FC<{ question: string; hint?: string; answer: string }> = ({
  question,
  hint,
  answer,
}) => {
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  return (
    <div className="check-card">
      <div className="check-label">Quick check</div>
      <p className="check-question">
        <MathText text={question} />
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-sm" onClick={() => setShowAnswer((v) => !v)}>
          {showAnswer ? 'Hide answer' : 'Show answer'}
        </button>
        {hint && !showAnswer && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowHint((v) => !v)}>
            {showHint ? 'Hide hint' : 'Hint'}
          </button>
        )}
      </div>
      {hint && showHint && !showAnswer && (
        <div className="check-hint">
          <MathText text={hint} />
        </div>
      )}
      {showAnswer && (
        <div className="check-reveal">
          <MathText text={answer} />
        </div>
      )}
    </div>
  );
};

const renderBlock = (block: LectureBlock, idx: number, moduleKey: string) => {
  const key = `${moduleKey}-${idx}`;
  switch (block.type) {
    case 'h2':
      return (
        <h2 key={key}>
          <MathText text={block.text} />
        </h2>
      );
    case 'h3':
      return (
        <h3 key={key}>
          <MathText text={block.text} />
        </h3>
      );
    case 'p':
      return (
        <p key={key}>
          <MathText text={block.text} />
        </p>
      );
    case 'math':
      return <MathBlock key={key} tex={block.tex} />;
    case 'ul':
      return (
        <ul key={key}>
          {block.items.map((it, i) => (
            <li key={i}>
              <MathText text={it} />
            </li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol key={key}>
          {block.items.map((it, i) => (
            <li key={i}>
              <MathText text={it} />
            </li>
          ))}
        </ol>
      );
    case 'table':
      return (
        <div key={key} className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {block.headers.map((h, i) => (
                  <th key={i}>
                    <MathText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>
                      <MathText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'callout':
      return (
        <div key={key} className={`callout callout-${block.variant}`}>
          <div className="callout-title">{block.title}</div>
          {block.body.map((line, i) => (
            <p key={i} style={{ margin: i === block.body.length - 1 && !block.math ? 0 : '0 0 6px' }}>
              <MathText text={line} />
            </p>
          ))}
          {block.math && <MathBlock tex={block.math} />}
        </div>
      );
    case 'check':
      return <PauseAndCheck key={key} question={block.question} hint={block.hint} answer={block.answer} />;
    case 'details':
      return (
        <details key={key} className="details-box">
          <summary>{block.title}</summary>
          {block.body.map((line, i) => (
            <p key={i} style={{ margin: i === block.body.length - 1 && !block.math ? 0 : '0 0 6px' }}>
              <MathText text={line} />
            </p>
          ))}
          {block.math && <MathBlock tex={block.math} />}
        </details>
      );
  }
};

export const ModuleView: React.FC<Props> = ({
  module,
  tab,
  onTabChange,
  progress,
  onUpdateProgress,
  onGoNextModule,
}) => {
  const lecture = LECTURES[module.id];
  const mastery = getModuleMastery(progress, module);
  const read = !!progress.lecturesRead[module.id];

  const toggleRead = () => {
    onUpdateProgress({
      ...progress,
      lecturesRead: { ...progress.lecturesRead, [module.id]: !read },
      lastActiveModuleId: module.id,
    });
  };

  return (
    <div className="stage-inner">
      <div className="page-header" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: 4 }}>
        <div>
          <h1 className="page-title">
            {module.number}. {module.title}
          </h1>
          <p className="page-sub">
            {module.optional ? 'Bonus' : `Days ${module.dayStart}–${module.dayEnd}`} · {module.stat110Ref} · {module.pitmanRef}
          </p>
        </div>
        {mastery.isMastered && <span className="label label-ok">Mastered</span>}
      </div>

      <div className="tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'lecture'}
          className={`tab-btn ${tab === 'lecture' ? 'active' : ''}`}
          onClick={() => onTabChange('lecture')}
        >
          Lecture
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'lab'}
          className={`tab-btn ${tab === 'lab' ? 'active' : ''}`}
          onClick={() => onTabChange('lab')}
        >
          Lab
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'quiz'}
          className={`tab-btn ${tab === 'quiz' ? 'active' : ''}`}
          onClick={() => onTabChange('quiz')}
        >
          Quiz ({mastery.masteredCount}/{mastery.totalCount})
        </button>
      </div>

      {tab === 'lecture' && lecture && (
        <div>
          <div className="callout reading-col" style={{ marginTop: 0 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <strong style={{ fontSize: 13 }}>Key points ({lecture.estimatedMinutes} min)</strong>
              <a href={module.stat110ChapterUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12.5 }}>
                Stat 110 textbook
              </a>
            </div>
            <ul style={{ margin: 0, paddingLeft: '1.25em', fontSize: 13.5 }}>
              {lecture.keyTakeaways.map((k, i) => (
                <li key={i} style={{ marginBottom: 3 }}>
                  <MathText text={k} />
                </li>
              ))}
            </ul>
          </div>

          <article className="lecture-body">
            {lecture.blocks.map((block, idx) => renderBlock(block, idx, module.id))}
          </article>

          <div
            style={{
              maxWidth: 'var(--reading-w)',
              marginTop: 24,
              paddingTop: 14,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <button type="button" className="btn btn-sm" onClick={toggleRead}>
              {read ? 'Read' : 'Mark read'}
            </button>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-sm" onClick={() => onTabChange('lab')}>
                Open lab
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onTabChange('quiz')}>
                Start quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'lab' && (
        <div>
          <ModuleLab moduleId={module.id} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onTabChange('quiz')}>
              Open quiz
            </button>
          </div>
        </div>
      )}

      {tab === 'quiz' && (
        <MasteryQuiz
          module={module}
          progress={progress}
          onUpdateProgress={onUpdateProgress}
          onGoNextModule={onGoNextModule}
        />
      )}
    </div>
  );
};
