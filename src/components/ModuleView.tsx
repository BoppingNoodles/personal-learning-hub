import React, { useState } from 'react';
import { AlertTriangle, BookOpen, CheckCircle2, ExternalLink, FlaskConical, HelpCircle, Lightbulb, Target } from 'lucide-react';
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
      <div className="check-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <HelpCircle size={14} /> Quick check — try this in your head first
      </div>
      <p className="check-question">
        <MathText text={question} />
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-sm" onClick={() => setShowAnswer((v) => !v)}>
          {showAnswer ? 'Hide answer' : 'Show answer'}
        </button>
        {hint && !showAnswer && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowHint((v) => !v)}>
            <Lightbulb size={14} /> {showHint ? 'Hide hint' : 'Need a hint?'}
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
          <div className="callout-title">
            {block.variant === 'trap' && <AlertTriangle size={15} />}
            <span>{block.title}</span>
          </div>
          {block.body.map((line, i) => (
            <p key={i} style={{ margin: i === block.body.length - 1 && !block.math ? 0 : '0 0 8px' }}>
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
            <p key={i} style={{ margin: i === block.body.length - 1 && !block.math ? 0 : '0 0 8px' }}>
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
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 10 }}>
        <span className="tag">{module.optional ? 'Optional bonus' : `Days ${module.dayStart}–${module.dayEnd}`}</span>
        <span className="tag tag-accent">{module.stat110Ref}</span>
        <span className="tag">{module.pitmanRef}</span>
        {mastery.isMastered && (
          <span className="tag tag-ok">
            <CheckCircle2 size={13} /> Mastered
          </span>
        )}
      </div>

      <h1 className="display-title">
        {module.number}. {module.title}
      </h1>
      <p className="page-lead">{module.summary}</p>

      <div className="tab-bar" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'lecture'}
          className={`tab-btn ${tab === 'lecture' ? 'active' : ''}`}
          onClick={() => onTabChange('lecture')}
        >
          <BookOpen size={16} /> Lecture notes
        </button>
        <button
          role="tab"
          aria-selected={tab === 'lab'}
          className={`tab-btn ${tab === 'lab' ? 'active' : ''}`}
          onClick={() => onTabChange('lab')}
        >
          <FlaskConical size={16} /> Interactive lab
        </button>
        <button
          role="tab"
          aria-selected={tab === 'quiz'}
          className={`tab-btn ${tab === 'quiz' ? 'active' : ''}`}
          onClick={() => onTabChange('quiz')}
        >
          <Target size={16} /> Mastery quiz ({mastery.masteredCount}/{mastery.totalCount})
        </button>
      </div>

      {tab === 'lecture' && lecture && (
        <div>
          <div className="callout reading-col" style={{ marginTop: 0 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <strong style={{ fontSize: '0.88rem' }}>
                Key takeaways ({lecture.estimatedMinutes} min read)
              </strong>
              <a
                href={module.stat110ChapterUrl}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                Open free Stat 110 textbook <ExternalLink size={12} />
              </a>
            </div>
            <ul style={{ margin: '0 0 10px', paddingLeft: '1.25em', fontSize: '0.9rem' }}>
              {lecture.keyTakeaways.map((k, i) => (
                <li key={i} style={{ marginBottom: 4 }}>
                  <MathText text={k} />
                </li>
              ))}
            </ul>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              <MathText text={lecture.stat110LectureNote} />
            </div>
          </div>

          <article className="lecture-body">
            {lecture.blocks.map((block, idx) => renderBlock(block, idx, module.id))}
          </article>

          <div
            style={{
              maxWidth: 'var(--reading-w)',
              marginTop: 32,
              paddingTop: 20,
              borderTop: '1px solid var(--grid)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <button className={`btn ${read ? '' : 'btn-ghost'}`} onClick={toggleRead}>
              <CheckCircle2 size={16} color={read ? 'var(--ok)' : 'currentColor'} />
              {read ? 'Marked lecture read' : 'Mark lecture read'}
            </button>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn" onClick={() => onTabChange('lab')}>
                Open interactive lab
              </button>
              <button className="btn btn-primary" onClick={() => onTabChange('quiz')}>
                Start mastery quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'lab' && (
        <div>
          <ModuleLab moduleId={module.id} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
            <button className="btn btn-primary" onClick={() => onTabChange('quiz')}>
              Practice this in the mastery quiz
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
