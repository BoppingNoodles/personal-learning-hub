import React from 'react';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import type { ProgressState } from '../types';
import { CORE_MODULES, MODULES } from '../data/modules';
import { EXAM_ARCHIVE_LINKS } from '../data/distributions';
import {
  findRecommendedModule,
  getCurrentStudyDay,
  getDaysUntil,
  getModuleMastery,
  getOverallMastery,
  getRecommendedDateRange,
} from '../lib/mastery';
import { CountingLab } from './labs/LabsPart1';

interface Props {
  progress: ProgressState;
  onUpdateProgress: (next: ProgressState) => void;
  onOpenModule: (moduleId: string, tab?: 'lecture' | 'lab' | 'quiz') => void;
  onOpenExams: () => void;
}

export const OverviewPage: React.FC<Props> = ({
  progress,
  onUpdateProgress,
  onOpenModule,
  onOpenExams,
}) => {
  const overall = getOverallMastery(progress);
  const daysLeft = getDaysUntil(progress.settings.semesterStart);
  const studyDay = Math.max(1, getCurrentStudyDay(progress.settings.startDate));
  const rec = findRecommendedModule(progress);
  const accuracy =
    progress.totalAnswered > 0
      ? `${Math.round((progress.totalCorrect / progress.totalAnswered) * 100)}%`
      : '—';

  return (
    <div className="stage-inner">
      <section className="overview-hero">
        <div>
          <h1 className="display-title">
            Stat 134 foundations over winter break
          </h1>
          <p className="page-lead">
            A calm 2-days-per-chapter plan aligned to Harvard’s free Stat 110 textbook (Blitzstein &amp; Hwang) and translated directly into UC Berkeley Stat 134 (Pitman) notation and exam style. Quizzes generate fresh variations endlessly until every subskill clicks.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
            <button
              className="btn btn-primary"
              onClick={() => onOpenModule(rec.id, progress.lecturesRead[rec.id] ? 'quiz' : 'lecture')}
            >
              {progress.totalAnswered === 0
                ? 'Start Module 1: Counting'
                : `Continue Module ${rec.number}: ${rec.shortTitle}`}
            </button>
            <button className="btn" onClick={onOpenExams}>
              Cumulative mock exams
            </button>
          </div>
        </div>

        <aside className="hero-panel">
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 12 }}>
            Winter Break pacing
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div className="stat-pair">
              <span className="stat-k">Days to Spring 2027</span>
              <span className="stat-v">{daysLeft}</span>
            </div>
            <div className="stat-pair">
              <span className="stat-k">Subskills mastered</span>
              <span className="stat-v" style={{ color: 'var(--accent)' }}>
                {overall.mastered}/{overall.total}
              </span>
            </div>
            <div className="stat-pair">
              <span className="stat-k">Problems solved</span>
              <span className="stat-v">{progress.totalAnswered}</span>
            </div>
            <div className="stat-pair">
              <span className="stat-k">Accuracy</span>
              <span className="stat-v">{accuracy}</span>
            </div>
          </div>
          <div className="mini-bar">
            <span style={{ width: `${overall.pct}%` }} />
          </div>
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span>Plan start date</span>
              <input
                type="date"
                value={progress.settings.startDate}
                onChange={(e) =>
                  onUpdateProgress({
                    ...progress,
                    settings: { ...progress.settings, startDate: e.target.value },
                  })
                }
                style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', border: '1px solid var(--grid-strong)', borderRadius: 4, padding: '2px 6px', background: 'var(--paper)' }}
              />
            </label>
            <span>
              Core pace: {CORE_MODULES.length} modules x 2 days = 20 days, leaving 9 buffer days for mock exams before Jan 19.
            </span>
          </div>
        </aside>
      </section>

      <section style={{ marginBottom: 38 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: 0 }}>
            Two-day-per-chapter schedule
          </h2>
          <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            Currently Day {studyDay} of break · Day 1: lecture + lab · Day 2: Stat 110 reading + mastery quiz
          </span>
        </div>

        <div className="schedule-list">
          {MODULES.map((m) => {
            const mast = getModuleMastery(progress, m);
            const dateStr = getRecommendedDateRange(progress.settings.startDate, m.dayStart, m.dayEnd);
            const isToday = !m.optional && studyDay >= m.dayStart && studyDay <= m.dayEnd;
            return (
              <div key={m.id} className="schedule-row">
                <div className="schedule-dates">
                  {m.optional ? (
                    <span className="tag">Bonus</span>
                  ) : (
                    <>
                      <div style={{ fontWeight: 600, color: isToday ? 'var(--accent)' : 'var(--ink)' }}>
                        Days {m.dayStart}–{m.dayEnd}
                      </div>
                      <div>{dateStr}</div>
                    </>
                  )}
                </div>

                <div>
                  <h3 className="schedule-title">
                    {m.number}. {m.title}
                  </h3>
                  <div className="schedule-refs">
                    {m.stat110Ref} paired with {m.pitmanRef}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    <span>{mast.isMastered ? 'Mastered' : `${mast.masteredCount}/${mast.totalCount} subskills`}</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{mast.avgScore}%</span>
                  </div>
                  <div className="mini-bar" style={{ marginTop: 4 }}>
                    <span
                      style={{
                        width: `${mast.avgScore}%`,
                        background: mast.isMastered ? 'var(--ok)' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-sm" onClick={() => onOpenModule(m.id, 'lecture')}>
                    Lecture
                  </button>
                  <button
                    className={`btn btn-sm ${isToday && !mast.isMastered ? 'btn-primary' : ''}`}
                    onClick={() => onOpenModule(m.id, 'quiz')}
                  >
                    {mast.isMastered ? <><CheckCircle2 size={14} color="var(--ok)" /> Drill</> : 'Quiz'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ marginBottom: 38 }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', marginBottom: 4 }}>
          Try an interactive lab right away
        </h2>
        <p style={{ marginTop: 0, fontSize: '0.92rem', color: 'var(--ink-muted)' }}>
          Every module ships with its own live simulator — here is Module 1’s birthday and hat-matching lab.
        </p>
        <CountingLab />
      </section>

      <section>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', marginBottom: 8 }}>
          Free textbook &amp; UC Berkeley exam archive
        </h2>
        <div className="data-table-wrap">
          <table className="data-table">
            <tbody>
              {EXAM_ARCHIVE_LINKS.map((item) => (
                <tr key={item.url}>
                  <td style={{ fontWeight: 600 }}>
                    <a href={item.url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      {item.title} <ExternalLink size={13} />
                    </a>
                  </td>
                  <td style={{ color: 'var(--ink-soft)' }}>{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
