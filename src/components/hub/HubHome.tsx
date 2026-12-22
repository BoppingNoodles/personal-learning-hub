import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Code2,
  Database,
  GraduationCap,
  Map,
} from 'lucide-react';
import type { ProgressState } from '../../types';
import type { HubRoute, HubState } from '../../types/hub';
import { getOverallMastery } from '../../lib/mastery';
import { countSolved } from '../../lib/hubStore';
import { SQL_PROBLEMS } from '../../data/sql';
import { PYTHON_PROBLEMS } from '../../data/python/problems';
import { CASE_STUDIES } from '../../data/cases/cases';
import { ROADMAP_PHASES } from '../../data/roadmap';

interface Props {
  stat134Progress: ProgressState;
  hubState: HubState;
  onNavigate: (r: HubRoute) => void;
}

export const HubHome: React.FC<Props> = ({ stat134Progress, hubState, onNavigate }) => {
  const s134 = getOverallMastery(stat134Progress);
  const sqlDone = countSolved(hubState.sqlSolved, SQL_PROBLEMS.map((p) => p.id));
  const pyDone = countSolved(hubState.pythonSolved, PYTHON_PROBLEMS.map((p) => p.id));
  const casesDone = CASE_STUDIES.filter((c) => hubState.cases[c.id]?.completed).length;
  const allTaskIds = ROADMAP_PHASES.flatMap((p) => p.tasks.map((t) => t.id));
  const roadDone = countSolved(hubState.roadmapDone, allTaskIds);

  const readinessNumerator = s134.mastered + sqlDone + pyDone + casesDone + roadDone;
  const readinessTotal = s134.total + SQL_PROBLEMS.length + PYTHON_PROBLEMS.length + CASE_STUDIES.length + allTaskIds.length;
  const readinessPct = readinessTotal ? Math.round((readinessNumerator / readinessTotal) * 100) : 0;

  return (
    <div className="stage-inner">
      <section className="overview-hero">
        <div>
          <h1 className="display-title">Personal Learning Hub</h1>
          <p className="page-lead">
            One workspace for your UC Berkeley coursework and unified Data Analyst / Data Science internship prep — built to get you application-ready for Summer 2028 by July 2027.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
            <button className="btn btn-primary" onClick={() => onNavigate({ section: 'roadmap' })}>
              <Map size={16} /> Summer 2028 roadmap
            </button>
            <button className="btn" onClick={() => onNavigate({ section: 'stat134', view: 'overview' })}>
              <GraduationCap size={16} /> Open Stat 134
            </button>
          </div>
        </div>

        <aside className="hero-panel">
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-soft)', marginBottom: 12 }}>
            Overall readiness (saved automatically)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div className="stat-pair">
              <span className="stat-k">Stat 134 mastery</span>
              <span className="stat-v" style={{ color: 'var(--accent)' }}>{s134.mastered}/{s134.total}</span>
            </div>
            <div className="stat-pair">
              <span className="stat-k">SQL solved</span>
              <span className="stat-v">{sqlDone}/{SQL_PROBLEMS.length}</span>
            </div>
            <div className="stat-pair">
              <span className="stat-k">Python / Pandas</span>
              <span className="stat-v">{pyDone}/{PYTHON_PROBLEMS.length}</span>
            </div>
            <div className="stat-pair">
              <span className="stat-k">Case studies</span>
              <span className="stat-v">{casesDone}/{CASE_STUDIES.length}</span>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            <span>Combined progress</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{readinessPct}%</span>
          </div>
          <div className="mini-bar" style={{ marginTop: 5 }}>
            <span style={{ width: `${readinessPct}%` }} />
          </div>
        </aside>
      </section>

      <section style={{ marginBottom: 34 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', margin: 0 }}>UC Berkeley courses</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => onNavigate({ section: 'courses' })}>
            Manage courses <ArrowRight size={14} />
          </button>
        </div>
        <div className="hub-card-grid">
          <button
            type="button"
            className="hub-card"
            onClick={() => onNavigate({ section: 'stat134', view: 'overview' })}
          >
            <div className="hub-card-top">
              <span className="tag tag-accent">Spring 2027</span>
              <span className="hub-mono">{s134.mastered}/{s134.total} mastered</span>
            </div>
            <h3>Stat 134: Concepts of Probability</h3>
            <p>11 lectures bridged from Data 8 &amp; Data 100, interactive labs, dynamic mastery quizzes with side formula sheets, and mock exams.</p>
            <div className="mini-bar">
              <span style={{ width: `${s134.pct}%` }} />
            </div>
          </button>

          <button
            type="button"
            className="hub-card hub-card-dashed"
            onClick={() => onNavigate({ section: 'courses' })}
          >
            <div className="hub-card-top">
              <span className="tag">Ready slot</span>
            </div>
            <h3>+ Add upcoming course</h3>
            <p>
              {hubState.futureCourses.length === 0
                ? 'Track your next Berkeley courses (e.g., Stat 135, Data 101, CS 61B) as placeholders until you want to build them out.'
                : `${hubState.futureCourses.length} upcoming course${hubState.futureCourses.length === 1 ? '' : 's'} tracked in your planner.`}
            </p>
          </button>
        </div>
      </section>

      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', margin: 0 }}>
            Data Analyst / Data Science interview prep
          </h2>
          <span className="tag tag-gold">Target: July 2027</span>
        </div>

        <div className="hub-card-grid">
          <button type="button" className="hub-card" onClick={() => onNavigate({ section: 'roadmap' })}>
            <div className="hub-card-top">
              <span className="tag tag-gold"><Map size={12} /> 4 phases</span>
              <span className="hub-mono">{roadDone}/{allTaskIds.length} done</span>
            </div>
            <h3>Summer 2028 Roadmap</h3>
            <p>Month-by-month checklist from Winter Break through July 2027 applications, unified across DA and DS skills.</p>
            <div className="mini-bar">
              <span style={{ width: `${Math.round((roadDone / Math.max(1, allTaskIds.length)) * 100)}%`, background: 'var(--gold)' }} />
            </div>
          </button>

          <button type="button" className="hub-card" onClick={() => onNavigate({ section: 'sql' })}>
            <div className="hub-card-top">
              <span className="tag tag-accent"><Database size={12} /> SQLite WASM</span>
              <span className="hub-mono">{sqlDone}/{SQL_PROBLEMS.length} solved</span>
            </div>
            <h3>SQL Interview Studio</h3>
            <p>Real in-browser SQLite execution with auto-grading against visible and hidden edge-case databases.</p>
            <div className="mini-bar">
              <span style={{ width: `${Math.round((sqlDone / SQL_PROBLEMS.length) * 100)}%` }} />
            </div>
          </button>

          <button type="button" className="hub-card" onClick={() => onNavigate({ section: 'python' })}>
            <div className="hub-card-top">
              <span className="tag tag-accent"><Code2 size={12} /> Pyodide Python</span>
              <span className="hub-mono">{pyDone}/{PYTHON_PROBLEMS.length} solved</span>
            </div>
            <h3>Python &amp; Pandas Lab</h3>
            <p>Pure Python, Pandas wrangling, and DS/Stats coding drills with lazy-loaded browser execution and unit tests.</p>
            <div className="mini-bar">
              <span style={{ width: `${Math.round((pyDone / PYTHON_PROBLEMS.length) * 100)}%` }} />
            </div>
          </button>

          <button type="button" className="hub-card" onClick={() => onNavigate({ section: 'cases' })}>
            <div className="hub-card-top">
              <span className="tag"><Briefcase size={12} /> DA + DS cases</span>
              <span className="hub-mono">{casesDone}/{CASE_STUDIES.length} complete</span>
            </div>
            <h3>Case Studies &amp; A/B Tests</h3>
            <p>Metric drops, experiment design, Bayes fraud precision, Simpson’s paradox, SRM, and saved structured worksheets.</p>
            <div className="mini-bar">
              <span style={{ width: `${Math.round((casesDone / CASE_STUDIES.length) * 100)}%` }} />
            </div>
          </button>
        </div>
      </section>

      <div className="callout" style={{ marginTop: 28, display: 'flex', gap: 12, alignItems: 'center' }}>
        <BookOpen size={18} color="var(--accent)" style={{ flexShrink: 0 }} />
        <div style={{ fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
          DA and DS internship screens overlap heavily, so Interview Prep uses <strong>one unified track</strong> tagged with <code>Shared</code>, <code>DA Core</code>, and <code>DS Core</code>. Filter any studio or the roadmap anytime to focus on a role.
        </div>
      </div>
    </div>
  );
};
