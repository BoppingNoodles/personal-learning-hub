import React, { useState } from 'react';
import { DISTRIBUTIONS, NOTATION_TRAPS } from '../data/distributions';
import { MathText } from './MathText';

export const ReferencePage: React.FC = () => {
  const [filter, setFilter] = useState<'All' | 'Discrete' | 'Continuous'>('All');
  const rows = filter === 'All' ? DISTRIBUTIONS : DISTRIBUTIONS.filter((d) => d.kind === filter);

  return (
    <div className="stage-inner">
      <h1 className="display-title">Distributions &amp; Stat 110 ↔ 134 cheat sheet</h1>
      <p className="page-lead">
        Keep this page open while drilling. Because you are studying from Harvard Stat 110 (Blitzstein &amp; Hwang) and entering UC Berkeley Stat 134 (Pitman), the notation table below flags the exact spots where textbooks differ.
      </p>

      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', marginTop: 28, marginBottom: 8 }}>
        Stat 110 vs Pitman (Stat 134) translation guide
      </h2>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Topic</th>
              <th>Harvard Stat 110 (Blitzstein &amp; Hwang)</th>
              <th>UC Berkeley Stat 134 (Pitman)</th>
            </tr>
          </thead>
          <tbody>
            {NOTATION_TRAPS.map((t) => (
              <tr key={t.topic}>
                <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{t.topic}</td>
                <td><MathText text={t.stat110} /></td>
                <td><MathText text={t.stat134} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 32, marginBottom: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', margin: 0 }}>
          Table of standard distributions
        </h2>
        <div className="seg-group">
          {(['All', 'Discrete', 'Continuous'] as const).map((f) => (
            <button key={f} className={`seg-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Support</th>
              <th>PMF / PDF</th>
              <th>Mean</th>
              <th>Variance</th>
              <th>MGF</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.name}>
                <td>
                  <div style={{ fontWeight: 700 }}>{d.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}><MathText text={d.notation} /></div>
                  {d.trapNote && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--gold)', marginTop: 3 }}>
                      <MathText text={d.trapNote} />
                    </div>
                  )}
                </td>
                <td><MathText text={d.support} /></td>
                <td style={{ whiteSpace: 'nowrap' }}><MathText text={d.pmfPdf} /></td>
                <td><MathText text={d.mean} /></td>
                <td><MathText text={d.variance} /></td>
                <td><MathText text={d.mgf} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
