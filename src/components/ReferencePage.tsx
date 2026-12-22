import React, { useState } from 'react';
import { DISTRIBUTIONS, NOTATION_TRAPS } from '../data/distributions';
import { MathText } from './MathText';

export const ReferencePage: React.FC = () => {
  const [filter, setFilter] = useState<'All' | 'Discrete' | 'Continuous'>('All');
  const rows = filter === 'All' ? DISTRIBUTIONS : DISTRIBUTIONS.filter((d) => d.kind === filter);

  return (
    <div className="stage-inner">
      <div className="page-header">
        <h1 className="page-title">Reference</h1>
        <div className="seg-group">
          {(['All', 'Discrete', 'Continuous'] as const).map((f) => (
            <button key={f} type="button" className={`seg-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <section>
        <div className="section-head" style={{ marginTop: 0 }}>
          <h2 className="section-title">Distributions</h2>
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
                    <div style={{ fontWeight: 500 }}>{d.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}><MathText text={d.notation} /></div>
                    {d.trapNote && (
                      <div style={{ fontSize: 11.5, color: 'var(--accent)', marginTop: 2 }}>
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
      </section>

      <section style={{ marginTop: 20 }}>
        <div className="section-head" style={{ marginTop: 0 }}>
          <h2 className="section-title">Stat 110 vs Pitman notation</h2>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Topic</th>
                <th>Stat 110</th>
                <th>Pitman (Stat 134)</th>
              </tr>
            </thead>
            <tbody>
              {NOTATION_TRAPS.map((t) => (
                <tr key={t.topic}>
                  <td style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{t.topic}</td>
                  <td><MathText text={t.stat110} /></td>
                  <td><MathText text={t.stat134} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
