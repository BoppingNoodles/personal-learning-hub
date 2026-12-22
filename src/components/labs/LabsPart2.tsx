import React, { useMemo, useState } from 'react';
import {
  betaPdf,
  createRng,
  fmt,
  sampleExp,
  sampleNormal,
  stdNormalPdf,
} from '../../lib/math';

// 6. MGF Shape & Tangent Slope Explorer
export const MgfLab: React.FC = () => {
  const [family, setFamily] = useState<'exp' | 'pois' | 'normal'>('exp');
  const [param, setParam] = useState(1.5);

  const info = useMemo(() => {
    if (family === 'exp') {
      const lam = param;
      return {
        label: `Exp(${lam.toFixed(1)})`,
        fn: (t: number) => lam / (lam - t),
        mean: 1 / lam,
        ex2: 2 / (lam * lam),
        tMin: -1.5,
        tMax: Math.min(1.5, lam - 0.35),
      };
    }
    if (family === 'pois') {
      const lam = param;
      return {
        label: `Pois(${lam.toFixed(1)})`,
        fn: (t: number) => Math.exp(lam * (Math.exp(t) - 1)),
        mean: lam,
        ex2: lam + lam * lam,
        tMin: -1.2,
        tMax: 0.75,
      };
    }
    const mu = param - 1.5; // shift to range roughly -1..2
    return {
      label: `N(${mu.toFixed(1)}, 1)`,
      fn: (t: number) => Math.exp(mu * t + 0.5 * t * t),
      mean: mu,
      ex2: 1 + mu * mu,
      tMin: -1.2,
      tMax: 1.0,
    };
  }, [family, param]);

  const W = 640;
  const H = 230;
  const pad = { l: 44, r: 20, t: 18, b: 30 };

  const samples = Array.from({ length: 101 }, (_, i) => {
    const t = info.tMin + ((info.tMax - info.tMin) * i) / 100;
    return { t, y: Math.min(10, info.fn(t)) };
  });
  const maxY = Math.max(2.5, ...samples.map((s) => s.y)) * 1.08;
  const xP = (t: number) => pad.l + ((t - info.tMin) / (info.tMax - info.tMin)) * (W - pad.l - pad.r);
  const yP = (y: number) => pad.t + (1 - y / maxY) * (H - pad.t - pad.b);
  const path = samples.map((s, i) => `${i === 0 ? 'M' : 'L'}${xP(s.t).toFixed(1)},${yP(s.y).toFixed(1)}`).join(' ');

  // Tangent line at t = 0: y = 1 + mean * t
  const tL = info.tMin * 0.65;
  const tR = info.tMax * 0.65;

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">MGF Curve &amp; Derivative at Zero</h3>
          <p className="lab-desc">Every MGF passes through (0, 1). The gold tangent line’s slope at t = 0 is literally E[X], and its curvature encodes E[X²].</p>
        </div>
        <div className="seg-group">
          <button className={`seg-btn ${family === 'exp' ? 'active' : ''}`} onClick={() => setFamily('exp')}>Exp(λ)</button>
          <button className={`seg-btn ${family === 'pois' ? 'active' : ''}`} onClick={() => setFamily('pois')}>Pois(λ)</button>
          <button className={`seg-btn ${family === 'normal' ? 'active' : ''}`} onClick={() => setFamily('normal')}>Normal</button>
        </div>
      </div>

      <div className="lab-controls">
        <div className="control-group">
          <span className="control-label">
            <span>{family === 'normal' ? 'Mean μ' : 'Rate λ'}</span>
            <span className="control-val">{family === 'normal' ? (param - 1.5).toFixed(1) : param.toFixed(1)}</span>
          </span>
          <input type="range" min={0.8} max={3.5} step={0.1} value={param} onChange={(e) => setParam(Number(e.target.value))} />
        </div>
      </div>

      <div className="lab-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 250 }} role="img" aria-label="Moment generating function plot">
          <line x1={pad.l} y1={yP(0)} x2={W - pad.r} y2={yP(0)} stroke="var(--grid-strong)" />
          <line x1={xP(0)} y1={pad.t} x2={xP(0)} y2={H - pad.b} stroke="var(--ink-muted)" strokeDasharray="3,3" />
          <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
          <line x1={xP(tL)} y1={yP(1 + info.mean * tL)} x2={xP(tR)} y2={yP(1 + info.mean * tR)} stroke="var(--gold)" strokeWidth="2" strokeDasharray="5,4" />
          <circle cx={xP(0)} cy={yP(1)} r="5" fill="var(--gold)" stroke="var(--surface)" strokeWidth="1.5" />
          <text x={xP(0) + 8} y={yP(1) - 6} fontSize="11" fill="var(--ink)" fontFamily="var(--font-mono)">(0, 1)</text>
          <text x={(pad.l + W - pad.r) / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">t</text>
        </svg>
      </div>

      <div className="lab-stats">
        <div className="stat-pair"><span className="stat-k">Distribution</span><span className="stat-v">{info.label}</span></div>
        <div className="stat-pair"><span className="stat-k">M′(0) = E[X]</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{fmt(info.mean, 3)}</span></div>
        <div className="stat-pair"><span className="stat-k">M″(0) = E[X²]</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(info.ex2, 3)}</span></div>
      </div>
    </div>
  );
};

// 7. Bivariate Normal & Conditional Slice Simulator
export const JointBvnLab: React.FC = () => {
  const [rho, setRho] = useState(0.75);
  const [x0, setX0] = useState(1.2);

  const pts = useMemo(() => {
    const rng = createRng(4242);
    return Array.from({ length: 240 }, () => {
      const z1 = sampleNormal(rng);
      const z2 = sampleNormal(rng);
      return { z1, z2 };
    });
  }, []);

  const W = 640;
  const H = 260;
  const pad = { l: 44, r: 24, t: 18, b: 30 };
  const xP = (x: number) => pad.l + ((x + 3.5) / 7) * (W - pad.l - pad.r);
  const yP = (y: number) => pad.t + (1 - (y + 3.5) / 7) * (H - pad.t - pad.b);
  const condMean = rho * x0;
  const condSd = Math.sqrt(Math.max(0, 1 - rho * rho));

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">Bivariate Normal &amp; Regression Line</h3>
          <p className="lab-desc">Adjust correlation ρ and vertical slice x₀. Notice the conditional mean E[Y | X = x₀] = ρx₀ lies right on the gold regression line, with shrunk SD √(1 − ρ²).</p>
        </div>
      </div>

      <div className="lab-controls">
        <div className="control-group">
          <span className="control-label"><span>Correlation ρ</span><span className="control-val">{rho.toFixed(2)}</span></span>
          <input type="range" min={-0.95} max={0.95} step={0.05} value={rho} onChange={(e) => setRho(Number(e.target.value))} />
        </div>
        <div className="control-group">
          <span className="control-label"><span>Condition on X = x₀</span><span className="control-val">{x0.toFixed(1)}</span></span>
          <input type="range" min={-2.5} max={2.5} step={0.1} value={x0} onChange={(e) => setX0(Number(e.target.value))} />
        </div>
      </div>

      <div className="lab-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 280 }} role="img" aria-label="Bivariate normal scatter">
          <line x1={pad.l} y1={yP(0)} x2={W - pad.r} y2={yP(0)} stroke="var(--grid-strong)" />
          <line x1={xP(0)} y1={pad.t} x2={xP(0)} y2={H - pad.b} stroke="var(--grid-strong)" />
          <rect x={xP(x0 - 0.18)} y={pad.t} width={xP(x0 + 0.18) - xP(x0 - 0.18)} height={H - pad.t - pad.b} fill="var(--gold)" opacity="0.14" />
          {pts.map((pt, i) => {
            const x = pt.z1;
            const y = rho * pt.z1 + condSd * pt.z2;
            const inSlice = Math.abs(x - x0) <= 0.18;
            return (
              <circle key={i} cx={xP(x)} cy={yP(y)} r={inSlice ? 4 : 2.7} fill={inSlice ? 'var(--gold)' : 'var(--accent)'} opacity={inSlice ? 0.95 : 0.45} />
            );
          })}
          <line x1={xP(-3.2)} y1={yP(-3.2 * rho)} x2={xP(3.2)} y2={yP(3.2 * rho)} stroke="var(--gold)" strokeWidth="2.2" />
          <circle cx={xP(x0)} cy={yP(condMean)} r="5.5" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.5" />
          <text x={W - pad.r - 4} y={yP(0) - 6} textAnchor="end" fontSize="11" fill="var(--ink-muted)">X</text>
          <text x={xP(0) + 6} y={pad.t + 10} fontSize="11" fill="var(--ink-muted)">Y</text>
        </svg>
      </div>

      <div className="lab-stats">
        <div className="stat-pair"><span className="stat-k">E[Y | X = {x0.toFixed(1)}]</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{fmt(condMean, 3)}</span></div>
        <div className="stat-pair"><span className="stat-k">Conditional SD √(1−ρ²)</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(condSd, 3)}</span></div>
        <div className="stat-pair"><span className="stat-k">Variance explained (ρ²)</span><span className="stat-v">{(rho * rho * 100).toFixed(0)}%</span></div>
      </div>
    </div>
  );
};

// 8. Beta-Binomial Bayesian Updating Lab
export const BetaBayesLab: React.FC = () => {
  const [priorA, setPriorA] = useState(2);
  const [priorB, setPriorB] = useState(2);
  const [heads, setHeads] = useState(0);
  const [tails, setTails] = useState(0);

  const postA = priorA + heads;
  const postB = priorB + tails;

  const W = 640;
  const H = 230;
  const pad = { l: 44, r: 20, t: 18, b: 30 };

  const xs = Array.from({ length: 121 }, (_, i) => 0.004 + (0.992 * i) / 120);
  const priorVals = xs.map((x) => betaPdf(x, priorA, priorB));
  const postVals = xs.map((x) => betaPdf(x, postA, postB));
  const maxY = Math.max(2, ...priorVals, ...postVals) * 1.1;
  const xP = (x: number) => pad.l + x * (W - pad.l - pad.r);
  const yP = (y: number) => pad.t + (1 - y / maxY) * (H - pad.t - pad.b);

  const priorPath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${xP(x).toFixed(1)},${yP(priorVals[i]).toFixed(1)}`).join(' ');
  const postPath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${xP(x).toFixed(1)},${yP(postVals[i]).toFixed(1)}`).join(' ');

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">Beta–Binomial Bayesian Updater</h3>
          <p className="lab-desc">Start with a prior Beta(a, b) belief about coin bias p, toss coins, and watch the gold posterior Beta(a + H, b + T) sharpen around the data.</p>
        </div>
      </div>

      <div className="lab-controls">
        <div className="control-group" style={{ minWidth: 120 }}>
          <span className="control-label"><span>Prior a</span><span className="control-val">{priorA}</span></span>
          <input type="range" min={1} max={6} value={priorA} onChange={(e) => setPriorA(Number(e.target.value))} />
        </div>
        <div className="control-group" style={{ minWidth: 120 }}>
          <span className="control-label"><span>Prior b</span><span className="control-val">{priorB}</span></span>
          <input type="range" min={1} max={6} value={priorB} onChange={(e) => setPriorB(Number(e.target.value))} />
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-sm" onClick={() => setHeads((h) => h + 1)}>+1 Head</button>
          <button className="btn btn-sm" onClick={() => setTails((t) => t + 1)}>+1 Tail</button>
          <button className="btn btn-sm" onClick={() => { setHeads((h) => h + 7); setTails((t) => t + 3); }}>+7H, 3T</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { setHeads(0); setTails(0); }}>Reset tosses</button>
        </div>
      </div>

      <div className="lab-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 250 }} role="img" aria-label="Beta prior and posterior curves">
          <line x1={pad.l} y1={yP(0)} x2={W - pad.r} y2={yP(0)} stroke="var(--ink)" />
          <path d={priorPath} fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="5,4" />
          <path d={postPath} fill="none" stroke="var(--gold)" strokeWidth="2.8" />
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <text key={t} x={xP(t)} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{t.toFixed(2)}</text>
          ))}
        </svg>
      </div>

      <div className="lab-stats">
        <div className="stat-pair"><span className="stat-k">Observed</span><span className="stat-v">{heads} H, {tails} T</span></div>
        <div className="stat-pair"><span className="stat-k">Posterior Beta</span><span className="stat-v" style={{ color: 'var(--gold)' }}>Beta({postA}, {postB})</span></div>
        <div className="stat-pair"><span className="stat-k">Posterior mean</span><span className="stat-v">{fmt(postA / (postA + postB), 4)}</span></div>
      </div>
    </div>
  );
};

// 9. Adam & Eve Variance Decomposition Lab
export const EveLawLab: React.FC = () => {
  const [w, setW] = useState(0.5);
  const [m1, setM1] = useState(2);
  const [m2, setM2] = useState(8);
  const [sd, setSd] = useState(1.5);

  const v = sd * sd;
  const eY = w * m1 + (1 - w) * m2;
  const ev = v; // E[Var(Y|X)]
  const ve = w * (1 - w) * (m2 - m1) * (m2 - m1); // Var(E[Y|X])
  const totalVar = ev + ve;
  const evPct = totalVar > 0 ? (ev / totalVar) * 100 : 0;
  const vePct = 100 - evPct;

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">Adam &amp; Eve’s Law Variance Splitter</h3>
          <p className="lab-desc">Pick Group 1 with probability w (mean μ₁) or Group 2 with probability 1 − w (mean μ₂). Watch total Var(Y) split cleanly into within-group (blue) + between-group (gold).</p>
        </div>
      </div>
      <div className="lab-controls">
        <div className="control-group" style={{ minWidth: 130 }}>
          <span className="control-label"><span>Mix weight w</span><span className="control-val">{w.toFixed(2)}</span></span>
          <input type="range" min={0.05} max={0.95} step={0.05} value={w} onChange={(e) => setW(Number(e.target.value))} />
        </div>
        <div className="control-group" style={{ minWidth: 130 }}>
          <span className="control-label"><span>Group 1 μ₁</span><span className="control-val">{m1}</span></span>
          <input type="range" min={0} max={10} step={0.5} value={m1} onChange={(e) => setM1(Number(e.target.value))} />
        </div>
        <div className="control-group" style={{ minWidth: 130 }}>
          <span className="control-label"><span>Group 2 μ₂</span><span className="control-val">{m2}</span></span>
          <input type="range" min={0} max={10} step={0.5} value={m2} onChange={(e) => setM2(Number(e.target.value))} />
        </div>
        <div className="control-group" style={{ minWidth: 130 }}>
          <span className="control-label"><span>Within SD σ</span><span className="control-val">{sd.toFixed(1)}</span></span>
          <input type="range" min={0.5} max={4} step={0.25} value={sd} onChange={(e) => setSd(Number(e.target.value))} />
        </div>
      </div>

      <div className="lab-canvas-wrap">
        <div style={{ fontSize: '0.84rem', fontWeight: 600, marginBottom: 8, color: 'var(--ink-soft)' }}>
          Total variance Var(Y) = E[Var(Y | X)] + Var(E[Y | X]) = {fmt(totalVar, 2)}
        </div>
        <div style={{ display: 'flex', height: 42, borderRadius: 6, overflow: 'hidden', border: '1px solid var(--grid-strong)' }}>
          <div style={{ width: `${evPct}%`, background: 'var(--accent-solid)', color: 'var(--on-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600, transition: 'width 180ms ease' }}>
            {evPct > 16 ? `${evPct.toFixed(0)}% within` : ''}
          </div>
          <div style={{ width: `${vePct}%`, background: 'var(--gold)', color: 'var(--on-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600, transition: 'width 180ms ease' }}>
            {vePct > 16 ? `${vePct.toFixed(0)}% between` : ''}
          </div>
        </div>
      </div>

      <div className="lab-stats">
        <div className="stat-pair"><span className="stat-k">Adam: E[Y]</span><span className="stat-v">{fmt(eY, 2)}</span></div>
        <div className="stat-pair"><span className="stat-k">E[Var(Y | X)]</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(ev, 2)}</span></div>
        <div className="stat-pair"><span className="stat-k">Var(E[Y | X])</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{fmt(ve, 2)}</span></div>
      </div>
    </div>
  );
};

// 10. CLT Histogram & Poisson Process Timeline Simulator
export const CltAndPoissonLab: React.FC = () => {
  const [mode, setMode] = useState<'clt' | 'poisson'>('clt');
  const [n, setN] = useState(12);
  const [seed, setSeed] = useState(1);
  const [rate, setRate] = useState(1.6);
  const [thinP, setThinP] = useState(0.4);

  const hist = useMemo(() => {
    if (mode !== 'clt') return null;
    const rng = createRng((seed * 7919 + n * 131) >>> 0);
    const trials = 1200;
    const bins = 24;
    const counts = new Array<number>(bins).fill(0);
    const vals: number[] = [];
    for (let t = 0; t < trials; t++) {
      let s = 0;
      for (let i = 0; i < n; i++) s += sampleExp(rng, 1); // skewed Exp(1): mean 1, sd 1
      const z = (s - n) / Math.sqrt(n);
      vals.push(z);
      const idx = Math.floor(((z + 4) / 8) * bins);
      if (idx >= 0 && idx < bins) counts[idx]++;
    }
    const binWidth = 8 / bins;
    const densities = counts.map((c) => c / (trials * binWidth));
    return { densities, binWidth, maxY: Math.max(0.45, ...densities) * 1.1 };
  }, [mode, n, seed]);

  const events = useMemo(() => {
    if (mode !== 'poisson') return [];
    const rng = createRng((seed * 4871 + Math.round(rate * 100)) >>> 0);
    const out: { t: number; kept: boolean }[] = [];
    let t = 0;
    while (true) {
      t += sampleExp(rng, rate);
      if (t > 10) break;
      out.push({ t, kept: rng.next() < thinP });
    }
    return out;
  }, [mode, rate, thinP, seed]);

  const W = 640;
  const H = 225;
  const pad = { l: 44, r: 20, t: 18, b: 30 };

  if (mode === 'clt' && hist) {
    const xP = (z: number) => pad.l + ((z + 4) / 8) * (W - pad.l - pad.r);
    const yP = (d: number) => pad.t + (1 - d / hist.maxY) * (H - pad.t - pad.b);
    const normPath = Array.from({ length: 121 }, (_, i) => {
      const z = -4 + (8 * i) / 120;
      return `${i === 0 ? 'M' : 'L'}${xP(z).toFixed(1)},${yP(stdNormalPdf(z)).toFixed(1)}`;
    }).join(' ');
    const bwPx = ((W - pad.l - pad.r) / hist.densities.length) - 2;

    return (
      <div className="lab-plate">
        <div className="lab-header">
          <div>
            <h3 className="lab-title">CLT Convergence &amp; Poisson Timeline</h3>
            <p className="lab-desc">Standardized sums of heavily skewed Exp(1) waiting times across 1,200 simulated trials vs the gold N(0, 1) curve.</p>
          </div>
          <div className="seg-group">
            <button className="seg-btn active" onClick={() => setMode('clt')}>CLT (Exp sums)</button>
            <button className="seg-btn" onClick={() => setMode('poisson')}>Poisson process</button>
          </div>
        </div>
        <div className="lab-controls">
          <div className="control-group">
            <span className="control-label"><span>Sample size n</span><span className="control-val">{n}</span></span>
            <input type="range" min={1} max={40} value={n} onChange={(e) => setN(Number(e.target.value))} />
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setSeed((s) => s + 1)}>Resample 1,200 sums</button>
        </div>
        <div className="lab-canvas-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 245 }} role="img" aria-label="CLT histogram">
            <line x1={pad.l} y1={yP(0)} x2={W - pad.r} y2={yP(0)} stroke="var(--ink)" />
            {hist.densities.map((d, i) => {
              const zL = -4 + i * hist.binWidth;
              const h = Math.max(0, yP(0) - yP(d));
              return <rect key={i} x={xP(zL) + 1} y={yP(d)} width={bwPx} height={h} fill="var(--accent)" opacity="0.65" rx="1" />;
            })}
            <path d={normPath} fill="none" stroke="var(--gold)" strokeWidth="2.5" />
            {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
              <text key={z} x={xP(z)} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{z}</text>
            ))}
          </svg>
        </div>
      </div>
    );
  }

  const kept = events.filter((e) => e.kept).length;
  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">CLT Convergence &amp; Poisson Timeline</h3>
          <p className="lab-desc">Live Poisson process on [0, 10] with independent thinning: gold dots kept with probability p, blue dots discarded.</p>
        </div>
        <div className="seg-group">
          <button className="seg-btn" onClick={() => setMode('clt')}>CLT (Exp sums)</button>
          <button className="seg-btn active" onClick={() => setMode('poisson')}>Poisson process</button>
        </div>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <span className="control-label"><span>Arrival rate λ</span><span className="control-val">{rate.toFixed(1)}</span></span>
          <input type="range" min={0.4} max={3.0} step={0.2} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
        </div>
        <div className="control-group">
          <span className="control-label"><span>Thinning keep p</span><span className="control-val">{thinP.toFixed(2)}</span></span>
          <input type="range" min={0.1} max={0.9} step={0.05} value={thinP} onChange={(e) => setThinP(Number(e.target.value))} />
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setSeed((s) => s + 1)}>Simulate timeline</button>
      </div>
      <div className="lab-canvas-wrap">
        <svg viewBox={`0 0 ${W} 110`} width="100%" style={{ display: 'block' }} role="img" aria-label="Poisson arrival timeline">
          <line x1={30} y1={52} x2={W - 30} y2={52} stroke="var(--ink)" strokeWidth="2" />
          {[0, 2, 4, 6, 8, 10].map((t) => {
            const x = 30 + (t / 10) * (W - 60);
            return (
              <g key={t}>
                <line x1={x} y1={46} x2={x} y2={58} stroke="var(--ink)" />
                <text x={x} y={82} textAnchor="middle" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">t={t}</text>
              </g>
            );
          })}
          {events.map((ev, idx) => {
            const x = 30 + (ev.t / 10) * (W - 60);
            return <circle key={idx} cx={x} cy={ev.kept ? 36 : 52} r="5" fill={ev.kept ? 'var(--gold)' : 'var(--accent)'} stroke="var(--surface)" strokeWidth="1.2" />;
          })}
        </svg>
      </div>
      <div className="lab-stats">
        <div className="stat-pair"><span className="stat-k">Total arrivals N₁₀ (E = {(rate * 10).toFixed(1)})</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{events.length}</span></div>
        <div className="stat-pair"><span className="stat-k">Thinned gold (E = {(rate * 10 * thinP).toFixed(1)})</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{kept}</span></div>
      </div>
    </div>
  );
};

// 11. Interactive 2-State Markov Chain Walker
export const MarkovLab: React.FC = () => {
  const [a, setA] = useState(0.3);
  const [b, setB] = useState(0.5);
  const [walk, setWalk] = useState<{ cur: 1 | 2; c1: number; steps: number; seed: number }>({
    cur: 1,
    c1: 1,
    steps: 1,
    seed: 7,
  });

  const pi1 = b / (a + b);

  const runSteps = (count: number) => {
    const rng = createRng((Date.now() + walk.seed * 97) >>> 0);
    let cur = walk.cur;
    let c1 = walk.c1;
    for (let i = 0; i < count; i++) {
      const u = rng.next();
      if (cur === 1) cur = u < a ? 2 : 1;
      else cur = u < b ? 1 : 2;
      if (cur === 1) c1++;
    }
    setWalk({ cur, c1, steps: walk.steps + count, seed: walk.seed + 1 });
  };

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">2-State Markov Chain Simulator</h3>
          <p className="lab-desc">Run transitions and watch the empirical time spent in State 1 converge to the stationary probability π₁ = b / (a + b).</p>
        </div>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <span className="control-label"><span>P(1 → 2) = a</span><span className="control-val">{a.toFixed(2)}</span></span>
          <input type="range" min={0.05} max={0.95} step={0.05} value={a} onChange={(e) => { setA(Number(e.target.value)); setWalk({ cur: 1, c1: 1, steps: 1, seed: walk.seed + 1 }); }} />
        </div>
        <div className="control-group">
          <span className="control-label"><span>P(2 → 1) = b</span><span className="control-val">{b.toFixed(2)}</span></span>
          <input type="range" min={0.05} max={0.95} step={0.05} value={b} onChange={(e) => { setB(Number(e.target.value)); setWalk({ cur: 1, c1: 1, steps: 1, seed: walk.seed + 1 }); }} />
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="btn btn-primary btn-sm" onClick={() => runSteps(1)}>Step +1</button>
          <button className="btn btn-sm" onClick={() => runSteps(500)}>Run +500</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setWalk({ cur: 1, c1: 1, steps: 1, seed: walk.seed + 1 })}>Reset</button>
        </div>
      </div>
      <div className="lab-canvas-wrap" style={{ display: 'flex', justifyContent: 'center', gap: 48, padding: 24, alignItems: 'center' }}>
        <div style={{ width: 76, height: 76, borderRadius: '50%', border: '2px solid var(--accent)', background: walk.cur === 1 ? 'var(--accent-solid)' : 'var(--surface)', color: walk.cur === 1 ? 'var(--on-accent)' : 'var(--ink)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
          <span>State 1</span>
          <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)' }}>stay {(1 - a).toFixed(2)}</span>
        </div>
        <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
          <div>1 → 2 : {a.toFixed(2)}</div>
          <div style={{ marginTop: 8 }}>2 → 1 : {b.toFixed(2)}</div>
        </div>
        <div style={{ width: 76, height: 76, borderRadius: '50%', border: '2px solid var(--gold)', background: walk.cur === 2 ? 'var(--gold)' : 'var(--surface)', color: walk.cur === 2 ? 'var(--on-gold)' : 'var(--ink)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
          <span>State 2</span>
          <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)' }}>stay {(1 - b).toFixed(2)}</span>
        </div>
      </div>
      <div className="lab-stats">
        <div className="stat-pair"><span className="stat-k">Stationary π₁</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(pi1, 4)}</span></div>
        <div className="stat-pair"><span className="stat-k">Empirical fraction in 1</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{fmt(walk.c1 / walk.steps, 4)}</span></div>
        <div className="stat-pair"><span className="stat-k">Steps simulated</span><span className="stat-v">{walk.steps.toLocaleString()}</span></div>
      </div>
    </div>
  );
};
