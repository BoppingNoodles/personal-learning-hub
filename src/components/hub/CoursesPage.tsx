import React, { useState } from 'react';
import type { ProgressState } from '../../types';
import type { HubRoute, HubState } from '../../types/hub';
import { getOverallMastery } from '../../lib/mastery';
import { ProgressCell } from '../ProgressCell';

interface Props {
  stat134Progress: ProgressState;
  hubState: HubState;
  onUpdateHub: (next: HubState) => void;
  onNavigate: (r: HubRoute) => void;
}

export const CoursesPage: React.FC<Props> = ({
  stat134Progress,
  hubState,
  onUpdateHub,
  onNavigate,
}) => {
  const s134 = getOverallMastery(stat134Progress);
  const [adding, setAdding] = useState(false);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [term, setTerm] = useState('Fall 2027');

  const addCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    onUpdateHub({
      ...hubState,
      futureCourses: [
        ...hubState.futureCourses,
        { id: `course-${Date.now()}`, code: code.trim(), title: title.trim(), term: term.trim() || 'Upcoming' },
      ],
    });
    setCode('');
    setTitle('');
    setAdding(false);
  };

  const removeCourse = (id: string) => {
    onUpdateHub({
      ...hubState,
      futureCourses: hubState.futureCourses.filter((c) => c.id !== id),
    });
  };

  return (
    <div className="stage-inner">
      <div className="page-header">
        <h1 className="page-title">Courses</h1>
        <button type="button" className="text-link-btn" onClick={() => setAdding((v) => !v)}>
          {adding ? 'Cancel' : '+ Add upcoming course'}
        </button>
      </div>

      <div className="row-list">
        <div
          className="row-item row-item-clickable"
          onClick={() => onNavigate({ section: 'stat134', view: 'overview' })}
        >
          <div>
            <button
              type="button"
              className="row-name-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate({ section: 'stat134', view: 'overview' });
              }}
            >
              Stat 134: Probability
            </button>
            <div className="row-meta">Spring 2027</div>
          </div>
          <ProgressCell
            label={`${s134.mastered}/${s134.total} mastered`}
            done={s134.mastered}
            pct={s134.pct}
          />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate({ section: 'stat134', view: 'exams' })}
            >
              Exams
            </button>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => onNavigate({ section: 'stat134', view: 'reference' })}
            >
              Reference
            </button>
          </div>
        </div>

        {hubState.futureCourses.map((c) => (
          <div key={c.id} className="row-item">
            <div>
              <div style={{ fontWeight: 500, fontSize: 14 }}>{c.code}: {c.title}</div>
              <div className="row-meta">{c.term}</div>
            </div>
            <span className="muted" style={{ fontSize: 12.5 }}>Planned</span>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => removeCourse(c.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {adding && (
        <form onSubmit={addCourse} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          <input
            type="text"
            className="input"
            style={{ flex: '0 0 115px', minWidth: 100 }}
            placeholder="Stat 135"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Course code"
          />
          <input
            type="text"
            className="input"
            style={{ flex: '1 1 220px', maxWidth: 'none' }}
            placeholder="Course title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Course title"
          />
          <input
            type="text"
            className="input"
            style={{ flex: '0 0 115px', minWidth: 100 }}
            placeholder="Fall 2027"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            aria-label="Term"
          />
          <button type="submit" className="btn btn-primary btn-sm">Add</button>
        </form>
      )}
    </div>
  );
};
