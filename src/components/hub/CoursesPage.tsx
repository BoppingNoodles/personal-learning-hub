import React, { useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import type { ProgressState } from '../../types';
import type { HubRoute, HubState } from '../../types/hub';
import { getOverallMastery } from '../../lib/mastery';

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
  };

  const removeCourse = (id: string) => {
    onUpdateHub({
      ...hubState,
      futureCourses: hubState.futureCourses.filter((c) => c.id !== id),
    });
  };

  return (
    <div className="stage-inner">
      <h1 className="display-title">UC Berkeley courses</h1>
      <p className="page-lead">
        Your active probability course lives here alongside a clean placeholder shelf for upcoming courses you want to track or build out next.
      </p>

      <div className="hub-card-grid" style={{ marginTop: 24 }}>
        <div className="hub-card" style={{ cursor: 'default' }}>
          <div className="hub-card-top">
            <span className="tag tag-accent">Active · Spring 2027</span>
            <span className="hub-mono">{s134.mastered}/{s134.total} mastered</span>
          </div>
          <h3>Stat 134: Concepts of Probability</h3>
          <p>Mapped to Harvard Stat 110 (Blitzstein &amp; Hwang) and Pitman’s <em>Probability</em>, complete with interactive labs, dynamic quizzes, side formula sheets, and mock exams.</p>
          <div className="mini-bar" style={{ marginBottom: 14 }}>
            <span style={{ width: `${s134.pct}%` }} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate({ section: 'stat134', view: 'overview' })}>
              Open Stat 134 <ArrowRight size={14} />
            </button>
            <button className="btn btn-sm" onClick={() => onNavigate({ section: 'stat134', view: 'exams' })}>
              Mock exams
            </button>
            <button className="btn btn-sm" onClick={() => onNavigate({ section: 'stat134', view: 'reference' })}>
              Distributions ref
            </button>
          </div>
        </div>

        {hubState.futureCourses.map((c) => (
          <div key={c.id} className="hub-card hub-card-dashed" style={{ cursor: 'default' }}>
            <div className="hub-card-top">
              <span className="tag">{c.term}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: '2px 6px' }}
                onClick={() => removeCourse(c.id)}
                aria-label={`Remove ${c.code}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
            <h3>{c.code}: {c.title}</h3>
            <p>Placeholder slot saved locally. Ask anytime to expand this course into full lectures, labs, and quizzes like Stat 134.</p>
          </div>
        ))}
      </div>

      <section className="quiz-sheet" style={{ marginTop: 28, maxWidth: 780 }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', margin: '0 0 6px' }}>
          Add an upcoming course slot
        </h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', margin: '0 0 14px' }}>
          Saved automatically in your browser (for example: Stat 135, Data 101, Data 102, CS 61B, Math 110).
        </p>
        <form onSubmit={addCourse} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <input
            type="text"
            className="numeric-input"
            style={{ maxWidth: 120, minWidth: 100, flex: '0 0 115px' }}
            placeholder="Stat 135"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Course code"
          />
          <input
            type="text"
            className="numeric-input"
            style={{ minWidth: 230, flex: '1 1 250px', maxWidth: 'none' }}
            placeholder="Concepts of Statistics"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Course title"
          />
          <input
            type="text"
            className="numeric-input"
            style={{ maxWidth: 125, minWidth: 100, flex: '0 0 115px' }}
            placeholder="Fall 2027"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            aria-label="Term"
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={15} /> Add course
          </button>
        </form>
      </section>
    </div>
  );
};
