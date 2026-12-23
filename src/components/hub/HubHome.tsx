import React, { useState } from 'react';
import type { ProgressState } from '../../types';
import type { HubRoute, HubState } from '../../types/hub';
import { CORE_MODULES } from '../../data/modules';
import { getModuleMastery, getOverallMastery } from '../../lib/mastery';
import { countSolved } from '../../lib/hubStore';
import { SQL_PROBLEMS } from '../../data/sql';
import { PYTHON_PROBLEMS } from '../../data/python/problems';
import { CASE_STUDIES } from '../../data/cases/cases';
import { ROADMAP_PHASES } from '../../data/roadmap';
import { getNextUnsolvedInCurriculum, getOrderedIdsForKind } from '../../data/curriculum';
import { ProgressCell } from '../ProgressCell';

interface Props {
  stat134Progress: ProgressState;
  hubState: HubState;
  onUpdateHub: (next: HubState) => void;
  onNavigate: (r: HubRoute) => void;
}

export const HubHome: React.FC<Props> = ({ stat134Progress, hubState, onUpdateHub, onNavigate }) => {
  const [addingCourse, setAddingCourse] = useState(false);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [term, setTerm] = useState('Fall 2027');

  const s134 = getOverallMastery(stat134Progress);
  const nextLecture =
    CORE_MODULES.find((m) => !stat134Progress.lecturesRead[m.id] && !getModuleMastery(stat134Progress, m).isMastered) ??
    CORE_MODULES.find((m) => !getModuleMastery(stat134Progress, m).isMastered) ??
    CORE_MODULES[0];

  const allTasks = ROADMAP_PHASES.flatMap((p) => p.tasks);
  const roadDone = countSolved(hubState.roadmapDone, allTasks.map((t) => t.id));
  const nextTask = allTasks.find((t) => !hubState.roadmapDone[t.id]);

  const sqlById = new Map(SQL_PROBLEMS.map((p) => [p.id, p]));
  const pyById = new Map(PYTHON_PROBLEMS.map((p) => [p.id, p]));
  const caseById = new Map(CASE_STUDIES.map((c) => [c.id, c]));

  const sqlDone = countSolved(hubState.sqlSolved, SQL_PROBLEMS.map((p) => p.id));
  const nextSqlId = getOrderedIdsForKind('sql')
    .flatMap((g) => g.ids)
    .find((id) => !hubState.sqlSolved[id]);
  const nextSql = nextSqlId ? sqlById.get(nextSqlId) : undefined;

  const pyDone = countSolved(hubState.pythonSolved, PYTHON_PROBLEMS.map((p) => p.id));
  const nextPyId = getOrderedIdsForKind('python')
    .flatMap((g) => g.ids)
    .find((id) => !hubState.pythonSolved[id]);
  const nextPy = nextPyId ? pyById.get(nextPyId) : undefined;

  const casesDone = CASE_STUDIES.filter((c) => hubState.cases[c.id]?.completed).length;
  const nextCaseId = getOrderedIdsForKind('case')
    .flatMap((g) => g.ids)
    .find((id) => !hubState.cases[id]?.completed);
  const nextCase = nextCaseId ? caseById.get(nextCaseId) : undefined;
  const nextPathItem = getNextUnsolvedInCurriculum(hubState);

  const submitCourse = (e: React.FormEvent) => {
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
    setAddingCourse(false);
  };

  return (
    <div className="stage-inner">
      <div className="page-header">
        <h1 className="page-title">Home</h1>
      </div>

      <section aria-label="Next up">
        <div className="section-head" style={{ marginTop: 0 }}>
          <h2 className="section-title">Next up</h2>
        </div>
        <div className="row-list">
          <div className="row-item row-item-2col">
            <div>
              <div className="row-meta" style={{ marginTop: 0 }}>Roadmap</div>
              <div>
                {nextTask ? (
                  <button
                    type="button"
                    className="row-name-btn"
                    onClick={() => onNavigate({ section: 'roadmap' })}
                  >
                    {nextTask.text}
                  </button>
                ) : (
                  <span className="muted">All roadmap items done</span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                onNavigate(nextTask?.link ? nextTask.link.route : { section: 'roadmap' })
              }
            >
              Open
            </button>
          </div>

          <div className="row-item row-item-2col">
            <div>
              <div className="row-meta" style={{ marginTop: 0 }}>Stat 134 lecture</div>
              <div>
                <button
                  type="button"
                  className="row-name-btn"
                  onClick={() =>
                    onNavigate({ section: 'stat134', view: 'module', moduleId: nextLecture.id, tab: 'lecture' })
                  }
                >
                  {nextLecture.number}. {nextLecture.title}
                </button>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                onNavigate({ section: 'stat134', view: 'module', moduleId: nextLecture.id, tab: 'lecture' })
              }
            >
              Read
            </button>
          </div>

          <div className="row-item row-item-2col">
            <div>
              <div className="row-meta" style={{ marginTop: 0 }}>
                {nextPathItem ? `Next in path · ${nextPathItem.concept.title}` : 'Next in path'}
              </div>
              <div>
                {nextPathItem ? (
                  <button
                    type="button"
                    className="row-name-btn"
                    onClick={() => onNavigate(nextPathItem.item.route)}
                  >
                    {nextPathItem.item.typeLabel}: {nextPathItem.item.title}
                  </button>
                ) : (
                  <span className="muted">All problems solved</span>
                )}
              </div>
            </div>
            {nextPathItem && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onNavigate(nextPathItem.item.route)}
              >
                Solve
              </button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Courses">
        <div className="section-head">
          <h2 className="section-title">Courses</h2>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => setAddingCourse((v) => !v)}
          >
            {addingCourse ? 'Cancel' : '+ Add upcoming course'}
          </button>
        </div>

        <div className="row-list">
          <div
            className="row-item row-item-clickable"
            onClick={() => onNavigate({ section: 'stat134', view: 'overview' })}
          >
            <button
              type="button"
              className="row-name-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate({ section: 'stat134', view: 'overview' });
              }}
            >
              Stat 134
            </button>
            <ProgressCell
              label={`${s134.mastered}/${s134.total} mastered`}
              done={s134.mastered}
              pct={s134.pct}
            />
            <div className="row-next" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() =>
                  onNavigate({ section: 'stat134', view: 'module', moduleId: nextLecture.id, tab: 'lecture' })
                }
              >
                {nextLecture.number}. {nextLecture.shortTitle}
              </button>
            </div>
          </div>

          {hubState.futureCourses.map((c) => (
            <div
              key={c.id}
              className="row-item row-item-clickable"
              onClick={() => onNavigate({ section: 'courses' })}
            >
              <button
                type="button"
                className="row-name-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate({ section: 'courses' });
                }}
              >
                {c.code}
              </button>
              <span className="muted" style={{ fontSize: 12.5 }}>{c.term}</span>
              <div className="row-next">{c.title}</div>
            </div>
          ))}
        </div>

        {addingCourse && (
          <form
            onSubmit={submitCourse}
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}
          >
            <input
              type="text"
              className="input"
              style={{ flex: '0 0 110px', minWidth: 96 }}
              placeholder="Stat 135"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              aria-label="Course code"
            />
            <input
              type="text"
              className="input"
              style={{ flex: '1 1 200px', maxWidth: 'none' }}
              placeholder="Course title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Course title"
            />
            <input
              type="text"
              className="input"
              style={{ flex: '0 0 110px', minWidth: 96 }}
              placeholder="Fall 2027"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              aria-label="Term"
            />
            <button type="submit" className="btn btn-sm">Add</button>
          </form>
        )}
      </section>

      <section aria-label="Interview prep">
        <div className="section-head">
          <h2 className="section-title">Interview prep</h2>
          <span className="muted" style={{ fontSize: 12 }}>Target: July 2027</span>
        </div>

        <div className="row-list">
          <div className="row-item row-item-clickable" onClick={() => onNavigate({ section: 'roadmap' })}>
            <button
              type="button"
              className="row-name-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate({ section: 'roadmap' });
              }}
            >
              Roadmap
            </button>
            <ProgressCell
              label={`${roadDone}/${allTasks.length}`}
              done={roadDone}
              pct={Math.round((roadDone / Math.max(1, allTasks.length)) * 100)}
            />
            <div className="row-next" onClick={(e) => e.stopPropagation()}>
              {nextTask ? (
                <button type="button" onClick={() => onNavigate({ section: 'roadmap' })}>
                  {nextTask.text}
                </button>
              ) : (
                'Done'
              )}
            </div>
          </div>

          <div className="row-item row-item-clickable" onClick={() => onNavigate({ section: 'sql' })}>
            <button
              type="button"
              className="row-name-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate({ section: 'sql' });
              }}
            >
              SQL
            </button>
            <ProgressCell
              label={`${sqlDone}/${SQL_PROBLEMS.length}`}
              done={sqlDone}
              pct={Math.round((sqlDone / SQL_PROBLEMS.length) * 100)}
            />
            <div className="row-next" onClick={(e) => e.stopPropagation()}>
              {nextSql ? (
                <button type="button" onClick={() => onNavigate({ section: 'sql', problemId: nextSql.id })}>
                  {nextSql.title}
                </button>
              ) : (
                'Done'
              )}
            </div>
          </div>

          <div className="row-item row-item-clickable" onClick={() => onNavigate({ section: 'python' })}>
            <button
              type="button"
              className="row-name-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate({ section: 'python' });
              }}
            >
              Python
            </button>
            <ProgressCell
              label={`${pyDone}/${PYTHON_PROBLEMS.length}`}
              done={pyDone}
              pct={Math.round((pyDone / PYTHON_PROBLEMS.length) * 100)}
            />
            <div className="row-next" onClick={(e) => e.stopPropagation()}>
              {nextPy ? (
                <button type="button" onClick={() => onNavigate({ section: 'python', problemId: nextPy.id })}>
                  {nextPy.title}
                </button>
              ) : (
                'Done'
              )}
            </div>
          </div>

          <div className="row-item row-item-clickable" onClick={() => onNavigate({ section: 'cases' })}>
            <button
              type="button"
              className="row-name-btn"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate({ section: 'cases' });
              }}
            >
              Case studies
            </button>
            <ProgressCell
              label={`${casesDone}/${CASE_STUDIES.length}`}
              done={casesDone}
              pct={Math.round((casesDone / CASE_STUDIES.length) * 100)}
            />
            <div className="row-next" onClick={(e) => e.stopPropagation()}>
              {nextCase ? (
                <button type="button" onClick={() => onNavigate({ section: 'cases', caseId: nextCase.id })}>
                  {nextCase.title}
                </button>
              ) : (
                'Done'
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
