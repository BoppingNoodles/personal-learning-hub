import React from 'react';
import type { ProgressState } from '../types';
import { MODULES } from '../data/modules';
import { EXAM_ARCHIVE_LINKS } from '../data/distributions';
import { findRecommendedModule, getModuleMastery, getOverallMastery } from '../lib/mastery';
import { ProgressCell } from './ProgressCell';

interface Props {
  progress: ProgressState;
  onOpenModule: (moduleId: string, tab?: 'lecture' | 'lab' | 'quiz') => void;
  onOpenExams: () => void;
}

export const OverviewPage: React.FC<Props> = ({
  progress,
  onOpenModule,
  onOpenExams,
}) => {
  const overall = getOverallMastery(progress);
  const rec = findRecommendedModule(progress);

  return (
    <div className="stage-inner">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stat 134</h1>
          <p className="page-sub">Stat 110 ↔ Pitman</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="muted" style={{ fontSize: 13 }}>
            {overall.mastered === 0 && overall.pct === 0
              ? 'Not started'
              : `${overall.mastered}/${overall.total} mastered`}
          </span>
          <button type="button" className="btn btn-sm" onClick={onOpenExams}>
            Exams
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onOpenModule(rec.id, progress.lecturesRead[rec.id] ? 'quiz' : 'lecture')}
          >
            Continue: {rec.number}. {rec.shortTitle}
          </button>
        </div>
      </div>

      <div className="row-list">
        {MODULES.map((m) => {
          const mast = getModuleMastery(progress, m);
          return (
            <div
              key={m.id}
              className="row-item row-item-4col row-item-clickable"
              onClick={() => onOpenModule(m.id, 'lecture')}
            >
              <span className="muted" style={{ fontSize: 12.5 }}>
                {m.optional ? 'Bonus' : `Days ${m.dayStart}–${m.dayEnd}`}
              </span>
              <div>
                <button
                  type="button"
                  className="row-name-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenModule(m.id, 'lecture');
                  }}
                >
                  {m.number}. {m.title}
                </button>
                <div className="row-meta">
                  {m.stat110Ref} / {m.pitmanRef}
                </div>
              </div>
              <ProgressCell
                label={mast.isMastered ? 'Mastered' : `${mast.masteredCount}/${mast.totalCount}`}
                done={mast.masteredCount}
                pct={mast.avgScore}
              />
              <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                <button type="button" className="btn btn-sm" onClick={() => onOpenModule(m.id, 'lecture')}>
                  Lecture
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onOpenModule(m.id, 'quiz')}>
                  Quiz
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <section style={{ marginTop: 24 }}>
        <div className="section-head" style={{ marginTop: 0 }}>
          <h2 className="section-title">External links</h2>
        </div>
        <div className="row-list">
          {EXAM_ARCHIVE_LINKS.map((item) => (
            <div key={item.url} className="row-item row-item-2col">
              <a href={item.url} target="_blank" rel="noreferrer" style={{ fontSize: 13.5 }}>
                {item.title}
              </a>
              <span className="muted" style={{ fontSize: 12.5 }}>External</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
