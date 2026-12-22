import React, { useMemo, useState } from 'react';
import {
  binomialPmf,
  birthdayMatchProb,
  createRng,
  derangementProb,
  expPdf,
  fmt,
  geomFailuresPmf,
  geomTrialsPmf,
  hypergeomPmf,
  poissonPmf,
  stdNormalCdf,
  stdNormalPdf,
} from '../../lib/math';

// 1. Birthday Paradox & Hat Matching Simulator
export const CountingLab: React.FC = () => {
  const [mode, setMode] = useState<'birthday' | 'hats'>('birthday');
  const [n, setN] = useState(23);
  const [sim, setSim] = useState<{ trials: number; hits: number; seed: number }>({
    trials: 0,
    hits: 0,
    seed: 101,
  });

  const exact = useMemo(
    () => (mode === 'birthday' ? birthdayMatchProb(n) : 1 - derangementProb(n)),
    [mode, n]
  );

  const curvePts = useMemo(() => {
    const maxX = mode === 'birthday' ? 60 : 12;
    const startX = mode === 'birthday' ? 2 : 2;
    const pts: { x: number; y: number }[] = [];
    for (let k = startX; k <= maxX; k++) {
      pts.push({ x: k, y: mode === 'birthday' ? birthdayMatchProb(k) : 1 - derangementProb(k) });
    }
    return { pts, maxX, startX };
  }, [mode]);

  const runTrials = (add: number) => {
    const rng = createRng((Date.now() + sim.seed * 31) >>> 0);
    let hits = 0;
    for (let t = 0; t < add; t++) {
      if (mode === 'birthday') {
        const seen = new Uint8Array(365);
        let match = false;
        for (let i = 0; i < n; i++) {
          const d = rng.int(0, 364);
          if (seen[d]) {
            match = true;
            break;
          }
          seen[d] = 1;
        }
        if (match) hits++;
      } else {
        const hats = Array.from({ length: n }, (_, i) => i);
        const shuffled = rng.shuffle(hats);
        if (shuffled.some((h, i) => h === i)) hits++;
      }
    }
    setSim((prev) => ({ trials: prev.trials + add, hits: prev.hits + hits, seed: prev.seed + 1 }));
  };

  const switchMode = (next: 'birthday' | 'hats') => {
    setMode(next);
    setN(next === 'birthday' ? 23 : 6);
    setSim({ trials: 0, hits: 0, seed: 101 });
  };

  const changeN = (val: number) => {
    setN(val);
    setSim({ trials: 0, hits: 0, seed: sim.seed + 1 });
  };

  const W = 640;
  const H = 240;
  const pad = { l: 44, r: 20, t: 18, b: 32 };
  const xPos = (k: number) => pad.l + ((k - curvePts.startX) / (curvePts.maxX - curvePts.startX)) * (W - pad.l - pad.r);
  const yPos = (p: number) => pad.t + (1 - p) * (H - pad.t - pad.b);
  const linePath = curvePts.pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xPos(pt.x).toFixed(1)},${yPos(pt.y).toFixed(1)}`).join(' ');
  const emp = sim.trials > 0 ? sim.hits / sim.trials : null;

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">Birthday Paradox &amp; Hat-Matching Simulator</h3>
          <p className="lab-desc">Compare Monte Carlo trials directly against the exact complement / inclusion-exclusion curve.</p>
        </div>
        <div className="seg-group">
          <button className={`seg-btn ${mode === 'birthday' ? 'active' : ''}`} onClick={() => switchMode('birthday')}>Birthday</button>
          <button className={`seg-btn ${mode === 'hats' ? 'active' : ''}`} onClick={() => switchMode('hats')}>Hat matching</button>
        </div>
      </div>

      <div className="lab-controls">
        <div className="control-group">
          <span className="control-label">
            <span>{mode === 'birthday' ? 'People in room (n)' : 'People & hats (n)'}</span>
            <span className="control-val">{n}</span>
          </span>
          <input
            type="range"
            min={2}
            max={mode === 'birthday' ? 60 : 12}
            value={n}
            onChange={(e) => changeN(Number(e.target.value))}
          />
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-sm" onClick={() => runTrials(200)}>Run 200 trials</button>
          <button className="btn btn-sm" onClick={() => runTrials(2000)}>Run 2,000 trials</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setSim({ trials: 0, hits: 0, seed: sim.seed + 1 })}>Reset</button>
        </div>
      </div>

      <div className="lab-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 260 }} role="img" aria-label="Probability curve">
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <g key={tick}>
              <line x1={pad.l} y1={yPos(tick)} x2={W - pad.r} y2={yPos(tick)} stroke="var(--grid)" strokeDasharray={tick === 0 ? undefined : '3,3'} />
              <text x={pad.l - 8} y={yPos(tick) + 4} textAnchor="end" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{tick.toFixed(2)}</text>
            </g>
          ))}
          {mode === 'hats' && (
            <>
              <line x1={pad.l} y1={yPos(1 - 1 / Math.E)} x2={W - pad.r} y2={yPos(1 - 1 / Math.E)} stroke="var(--gold)" strokeDasharray="5,4" />
              <text x={W - pad.r - 4} y={yPos(1 - 1 / Math.E) - 6} textAnchor="end" fontSize="11" fill="var(--gold)" fontFamily="var(--font-mono)">1 - 1/e ≈ 0.6321</text>
            </>
          )}
          <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
          <line x1={xPos(n)} y1={pad.t} x2={xPos(n)} y2={H - pad.b} stroke="var(--ink)" strokeDasharray="2,3" opacity="0.5" />
          <circle cx={xPos(n)} cy={yPos(exact)} r="5.5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />
          {emp !== null && (
            <circle cx={xPos(n)} cy={yPos(emp)} r="5.5" fill="var(--gold)" stroke="var(--surface)" strokeWidth="2" />
          )}
          <text x={(pad.l + W - pad.r) / 2} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">Group size n</text>
          <text x={pad.l} y={H - 18} fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{curvePts.startX}</text>
          <text x={W - pad.r} y={H - 18} textAnchor="end" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{curvePts.maxX}</text>
        </svg>
      </div>

      <div className="lab-stats">
        <div className="stat-pair">
          <span className="stat-k">Exact P(at least 1 match)</span>
          <span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(exact, 4)}</span>
        </div>
        <div className="stat-pair">
          <span className="stat-k">Simulated fraction</span>
          <span className="stat-v" style={{ color: 'var(--gold)' }}>{emp === null ? '—' : fmt(emp, 4)}</span>
        </div>
        <div className="stat-pair">
          <span className="stat-k">Trials run</span>
          <span className="stat-v">{sim.trials.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

// 2. Bayes Unit-Square Area Explorer
export const BayesLab: React.FC = () => {
  const [prior, setPrior] = useState(0.05);
  const [sens, setSens] = useState(0.95);
  const [fp, setFp] = useState(0.08);

  const tpArea = prior * sens;
  const fnArea = prior * (1 - sens);
  const fpArea = (1 - prior) * fp;
  const pPos = tpArea + fpArea;
  const posterior = pPos > 0 ? tpArea / pPos : 0;

  const S = 260;
  const xSplit = Math.max(0.03, Math.min(0.97, prior)) * S;
  const yLeft = sens * S;
  const yRight = fp * S;

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">Bayes Unit-Square Explorer</h3>
          <p className="lab-desc">Every outcome lives inside a 1x1 square. Given a positive test (+), the posterior P(D | +) is literally the blue area divided by blue + gold area.</p>
        </div>
      </div>

      <div className="lab-controls">
        <div className="control-group">
          <span className="control-label"><span>Prior P(D)</span><span className="control-val">{(prior * 100).toFixed(1)}%</span></span>
          <input type="range" min={0.01} max={0.6} step={0.01} value={prior} onChange={(e) => setPrior(Number(e.target.value))} />
        </div>
        <div className="control-group">
          <span className="control-label"><span>Sensitivity P(+ | D)</span><span className="control-val">{(sens * 100).toFixed(0)}%</span></span>
          <input type="range" min={0.5} max={0.99} step={0.01} value={sens} onChange={(e) => setSens(Number(e.target.value))} />
        </div>
        <div className="control-group">
          <span className="control-label"><span>False positive P(+ | Dᶜ)</span><span className="control-val">{(fp * 100).toFixed(0)}%</span></span>
          <input type="range" min={0.01} max={0.35} step={0.01} value={fp} onChange={(e) => setFp(Number(e.target.value))} />
        </div>
      </div>

      <div className="lab-canvas-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="-26 -24 316 308" width="290" role="img" aria-label="Bayes unit square diagram">
          <rect x={0} y={0} width={xSplit} height={yLeft} fill="var(--accent)" />
          <rect x={0} y={yLeft} width={xSplit} height={S - yLeft} fill="var(--accent-soft)" />
          <rect x={xSplit} y={0} width={S - xSplit} height={yRight} fill="var(--gold)" />
          <rect x={xSplit} y={yRight} width={S - xSplit} height={S - yRight} fill="var(--surface-tint)" />
          <rect x={0} y={0} width={S} height={S} fill="none" stroke="var(--ink)" strokeWidth="1.5" />
          <line x1={xSplit} y1={0} x2={xSplit} y2={S} stroke="var(--ink)" strokeWidth="1" />
          <text x={xSplit / 2} y={-8} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--accent)">D</text>
          <text x={(xSplit + S) / 2} y={-8} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ink-muted)">Dᶜ</text>
          <text x={xSplit / 2} y={Math.max(14, yLeft / 2 + 4)} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--paper)">
            {xSplit >= 44 && yLeft >= 24 ? 'True +' : ''}
          </text>
          <text x={xSplit + (S - xSplit) / 2} y={Math.max(14, yRight / 2 + 4)} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--on-gold)">
            {yRight > 20 ? 'False +' : ''}
          </text>
          <text x={xSplit + (S - xSplit) / 2} y={yRight + (S - yRight) / 2 + 4} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">True −</text>
          <text x={xSplit / 2} y={S + 16} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-muted)">{(prior * 100).toFixed(0)}%</text>
        </svg>

        <div style={{ minWidth: 220, flex: '1 1 220px', fontSize: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--grid)' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>True positive (blue)</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{fmt(tpArea, 4)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--grid)' }}>
            <span style={{ color: 'var(--gold)', fontWeight: 600 }}>False positive (gold)</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{fmt(fpArea, 4)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--grid)' }}>
            <span style={{ color: 'var(--ink-muted)' }}>False negative</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{fmt(fnArea, 4)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0 4px', fontSize: '1.05rem', fontWeight: 700 }}>
            <span>Posterior P(D | +)</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{(posterior * 100).toFixed(1)}%</span>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            Even with high sensitivity, a tiny base rate lets false positives flood the denominator.
          </div>
        </div>
      </div>
    </div>
  );
};

// 3. Discrete Distribution Explorer
export const DiscreteLab: React.FC = () => {
  const [dist, setDist] = useState<'bin-hgeom' | 'geom'>('bin-hgeom');
  const [n, setN] = useState(8);
  const [p, setP] = useState(0.4);
  const [pop, setPop] = useState(16);
  const [showCdf, setShowCdf] = useState(false);

  const W = 640;
  const H = 240;
  const pad = { l: 44, r: 20, t: 18, b: 32 };

  const bars = useMemo(() => {
    if (dist === 'bin-hgeom') {
      const K = Math.round(pop * p);
      let binCum = 0;
      let hgCum = 0;
      return Array.from({ length: n + 1 }, (_, k) => {
        const b = binomialPmf(k, n, p);
        const h = hypergeomPmf(k, pop, K, n);
        binCum += b;
        hgCum += h;
        return { k, a: showCdf ? binCum : b, b: showCdf ? hgCum : h };
      });
    }
    let fCum = 0;
    let tCum = 0;
    return Array.from({ length: 13 }, (_, k) => {
      const f = geomFailuresPmf(k, p);
      const t = k >= 1 ? geomTrialsPmf(k, p) : 0;
      fCum += f;
      tCum += t;
      return { k, a: showCdf ? fCum : f, b: showCdf ? tCum : t };
    });
  }, [dist, n, p, pop, showCdf]);

  const maxY = showCdf ? 1 : Math.max(0.25, ...bars.map((x) => Math.max(x.a, x.b))) * 1.15;
  const slotW = (W - pad.l - pad.r) / bars.length;

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">Discrete Distribution Explorer</h3>
          <p className="lab-desc">
            {dist === 'bin-hgeom'
              ? 'Blue: Binomial(n, p) with replacement. Gold: Hypergeometric (N finite) without replacement.'
              : 'Blue: Stat 110 Geom(p) starting at 0 failures. Gold: Pitman Geometric(p) starting at 1 trial.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="seg-group">
            <button className={`seg-btn ${dist === 'bin-hgeom' ? 'active' : ''}`} onClick={() => setDist('bin-hgeom')}>Bin vs HGeom</button>
            <button className={`seg-btn ${dist === 'geom' ? 'active' : ''}`} onClick={() => setDist('geom')}>Geom (110 vs 134)</button>
          </div>
          <div className="seg-group">
            <button className={`seg-btn ${!showCdf ? 'active' : ''}`} onClick={() => setShowCdf(false)}>PMF</button>
            <button className={`seg-btn ${showCdf ? 'active' : ''}`} onClick={() => setShowCdf(true)}>CDF</button>
          </div>
        </div>
      </div>

      <div className="lab-controls">
        {dist === 'bin-hgeom' && (
          <>
            <div className="control-group">
              <span className="control-label"><span>Sample size n</span><span className="control-val">{n}</span></span>
              <input type="range" min={2} max={14} value={n} onChange={(e) => setN(Number(e.target.value))} />
            </div>
            <div className="control-group">
              <span className="control-label"><span>Population N</span><span className="control-val">{pop}</span></span>
              <input type="range" min={Math.max(10, n)} max={80} value={Math.max(pop, n)} onChange={(e) => setPop(Number(e.target.value))} />
            </div>
          </>
        )}
        <div className="control-group">
          <span className="control-label"><span>Success prob p</span><span className="control-val">{p.toFixed(2)}</span></span>
          <input type="range" min={0.1} max={0.9} step={0.05} value={p} onChange={(e) => setP(Number(e.target.value))} />
        </div>
      </div>

      <div className="lab-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 260 }} role="img" aria-label="Discrete PMF comparison">
          {[0, 0.5, 1].map((f) => {
            const val = maxY * f;
            const y = pad.t + (1 - f) * (H - pad.t - pad.b);
            return (
              <g key={f}>
                <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="var(--grid)" />
                <text x={pad.l - 6} y={y + 4} textAnchor="end" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{val.toFixed(2)}</text>
              </g>
            );
          })}
          {bars.map((bar, idx) => {
            const cx = pad.l + idx * slotW + slotW / 2;
            const bw = Math.max(5, slotW * 0.34);
            const hA = (bar.a / maxY) * (H - pad.t - pad.b);
            const hB = (bar.b / maxY) * (H - pad.t - pad.b);
            return (
              <g key={bar.k}>
                <rect x={cx - bw - 1} y={H - pad.b - hA} width={bw} height={Math.max(0, hA)} fill="var(--accent)" rx="2" />
                <rect x={cx + 1} y={H - pad.b - hB} width={bw} height={Math.max(0, hB)} fill="var(--gold)" opacity="0.9" rx="2" />
                <text x={cx} y={H - 12} textAnchor="middle" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{bar.k}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="lab-stats">
        {dist === 'bin-hgeom' ? (
          <>
            <div className="stat-pair"><span className="stat-k">Mean (both)</span><span className="stat-v">{fmt(n * p, 2)}</span></div>
            <div className="stat-pair"><span className="stat-k">Bin Var</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(n * p * (1 - p), 3)}</span></div>
            <div className="stat-pair"><span className="stat-k">HGeom Var</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{fmt(n * p * (1 - p) * ((Math.max(pop, n) - n) / (Math.max(pop, n) - 1)), 3)}</span></div>
          </>
        ) : (
          <>
            <div className="stat-pair"><span className="stat-k">110 Geom(p) mean</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt((1 - p) / p, 2)}</span></div>
            <div className="stat-pair"><span className="stat-k">Pitman Geom₁(p) mean</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{fmt(1 / p, 2)}</span></div>
            <div className="stat-pair"><span className="stat-k">Variance (both!)</span><span className="stat-v">{fmt((1 - p) / (p * p), 2)}</span></div>
          </>
        )}
      </div>
    </div>
  );
};

// 4. Binomial -> Poisson Convergence Lab
export const PoissonApproxLab: React.FC = () => {
  const [lambda, setLambda] = useState(4);
  const [n, setN] = useState(20);
  const p = Math.min(0.99, lambda / n);
  const maxK = Math.max(12, Math.ceil(lambda + 3.5 * Math.sqrt(lambda)));

  const data = useMemo(() => {
    let maxDiff = 0;
    const rows = Array.from({ length: maxK + 1 }, (_, k) => {
      const b = binomialPmf(k, n, p);
      const pois = poissonPmf(k, lambda);
      maxDiff = Math.max(maxDiff, Math.abs(b - pois));
      return { k, b, pois };
    });
    return { rows, maxDiff };
  }, [n, p, lambda, maxK]);

  const W = 640;
  const H = 230;
  const pad = { l: 44, r: 20, t: 18, b: 30 };
  const maxY = Math.max(0.2, ...data.rows.map((r) => Math.max(r.b, r.pois))) * 1.15;
  const slotW = (W - pad.l - pad.r) / data.rows.length;

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">Binomial to Poisson Approximation</h3>
          <p className="lab-desc">Fix the average rate λ = np and raise n. Watch the blue Binomial bars lock onto the gold Poisson curve.</p>
        </div>
      </div>

      <div className="lab-controls">
        <div className="control-group">
          <span className="control-label"><span>Rate λ = np</span><span className="control-val">{lambda.toFixed(1)}</span></span>
          <input type="range" min={1} max={10} step={0.5} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} />
        </div>
        <div className="control-group">
          <span className="control-label"><span>Trials n</span><span className="control-val">{n} (p = {fmt(p, 3)})</span></span>
          <input type="range" min={Math.ceil(lambda) + 2} max={150} value={Math.max(n, Math.ceil(lambda) + 2)} onChange={(e) => setN(Number(e.target.value))} />
        </div>
      </div>

      <div className="lab-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 250 }} role="img" aria-label="Binomial to Poisson convergence">
          {[0, 0.5, 1].map((f) => {
            const y = pad.t + (1 - f) * (H - pad.t - pad.b);
            return (
              <g key={f}>
                <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="var(--grid)" />
                <text x={pad.l - 6} y={y + 4} textAnchor="end" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{(maxY * f).toFixed(2)}</text>
              </g>
            );
          })}
          {data.rows.map((row, idx) => {
            const cx = pad.l + idx * slotW + slotW / 2;
            const hB = (row.b / maxY) * (H - pad.t - pad.b);
            return (
              <g key={row.k}>
                <rect x={cx - slotW * 0.34} y={H - pad.b - hB} width={slotW * 0.68} height={Math.max(0, hB)} fill="var(--accent)" opacity="0.72" rx="2" />
                <circle cx={cx} cy={H - pad.b - (row.pois / maxY) * (H - pad.t - pad.b)} r="4" fill="var(--gold)" stroke="var(--surface)" strokeWidth="1.2" />
                {(data.rows.length <= 16 || row.k % 2 === 0) && (
                  <text x={cx} y={H - 10} textAnchor="middle" fontSize="10.5" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{row.k}</text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="lab-stats">
        <div className="stat-pair"><span className="stat-k">Max |Bin − Pois|</span><span className="stat-v">{fmt(data.maxDiff, 4)}</span></div>
        <div className="stat-pair"><span className="stat-k">Bin Var = np(1−p)</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(n * p * (1 - p), 3)}</span></div>
        <div className="stat-pair"><span className="stat-k">Pois Var = λ</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{fmt(lambda, 3)}</span></div>
      </div>
    </div>
  );
};

// 5. Normal Area & Exponential Memorylessness Lab
export const ContinuousLab: React.FC = () => {
  const [mode, setMode] = useState<'normal' | 'exp'>('normal');
  const [a, setA] = useState(-1);
  const [b, setB] = useState(1.5);
  const [lam, setLam] = useState(0.8);
  const [cutS, setCutS] = useState(1.5);

  const W = 640;
  const H = 230;
  const pad = { l: 44, r: 20, t: 18, b: 32 };

  if (mode === 'normal') {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const prob = stdNormalCdf(hi) - stdNormalCdf(lo);
    const xP = (z: number) => pad.l + ((z + 4) / 8) * (W - pad.l - pad.r);
    const yP = (y: number) => pad.t + (1 - y / 0.44) * (H - pad.t - pad.b);

    const curve: string[] = [];
    const shade: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const z = -4 + (8 * i) / 160;
      const y = stdNormalPdf(z);
      curve.push(`${i === 0 ? 'M' : 'L'}${xP(z).toFixed(1)},${yP(y).toFixed(1)}`);
      if (z >= lo && z <= hi) shade.push(`L${xP(z).toFixed(1)},${yP(y).toFixed(1)}`);
    }
    const shadePath = `M${xP(lo).toFixed(1)},${yP(0).toFixed(1)} L${xP(lo).toFixed(1)},${yP(stdNormalPdf(lo)).toFixed(1)} ${shade.join(' ')} L${xP(hi).toFixed(1)},${yP(stdNormalPdf(hi)).toFixed(1)} L${xP(hi).toFixed(1)},${yP(0).toFixed(1)} Z`;

    return (
      <div className="lab-plate">
        <div className="lab-header">
          <div>
            <h3 className="lab-title">Normal Area &amp; Exponential Memorylessness</h3>
            <p className="lab-desc">Drag endpoints on Z ~ N(0, 1) to inspect Φ(b) − Φ(a) live, or switch to slice an Exponential tail.</p>
          </div>
          <div className="seg-group">
            <button className="seg-btn active" onClick={() => setMode('normal')}>Normal Φ(z)</button>
            <button className="seg-btn" onClick={() => setMode('exp')}>Exp memoryless</button>
          </div>
        </div>
        <div className="lab-controls">
          <div className="control-group">
            <span className="control-label"><span>Left bound a</span><span className="control-val">{a.toFixed(2)}</span></span>
            <input type="range" min={-3.5} max={3.5} step={0.1} value={a} onChange={(e) => setA(Number(e.target.value))} />
          </div>
          <div className="control-group">
            <span className="control-label"><span>Right bound b</span><span className="control-val">{b.toFixed(2)}</span></span>
            <input type="range" min={-3.5} max={3.5} step={0.1} value={b} onChange={(e) => setB(Number(e.target.value))} />
          </div>
        </div>
        <div className="lab-canvas-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 250 }} role="img" aria-label="Standard normal shaded area">
            <path d={shadePath} fill="var(--accent)" opacity="0.26" />
            <path d={curve.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
            <line x1={pad.l} y1={yP(0)} x2={W - pad.r} y2={yP(0)} stroke="var(--ink)" />
            {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
              <g key={z}>
                <line x1={xP(z)} y1={yP(0)} x2={xP(z)} y2={yP(0) + 5} stroke="var(--ink)" />
                <text x={xP(z)} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{z}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="lab-stats">
          <div className="stat-pair"><span className="stat-k">Φ({hi.toFixed(1)})</span><span className="stat-v">{fmt(stdNormalCdf(hi), 4)}</span></div>
          <div className="stat-pair"><span className="stat-k">Φ({lo.toFixed(1)})</span><span className="stat-v">{fmt(stdNormalCdf(lo), 4)}</span></div>
          <div className="stat-pair"><span className="stat-k">Shaded area P({lo.toFixed(1)} &lt; Z &lt; {hi.toFixed(1)})</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(prob, 4)}</span></div>
        </div>
      </div>
    );
  }

  const maxX = 8;
  const maxY = lam * 1.15;
  const xP = (x: number) => pad.l + (x / maxX) * (W - pad.l - pad.r);
  const yP = (y: number) => pad.t + (1 - y / maxY) * (H - pad.t - pad.b);
  const origCurve: string[] = [];
  const condCurve: string[] = [];
  for (let i = 0; i <= 140; i++) {
    const x = (maxX * i) / 140;
    origCurve.push(`${i === 0 ? 'M' : 'L'}${xP(x).toFixed(1)},${yP(expPdf(x, lam)).toFixed(1)}`);
    if (x >= cutS) {
      condCurve.push(`${condCurve.length === 0 ? 'M' : 'L'}${xP(x).toFixed(1)},${yP(expPdf(x - cutS, lam)).toFixed(1)}`);
    }
  }

  return (
    <div className="lab-plate">
      <div className="lab-header">
        <div>
          <h3 className="lab-title">Normal Area &amp; Exponential Memorylessness</h3>
          <p className="lab-desc">Slice Exp(λ) after waiting s hours and renormalize: the gold conditional PDF X | X &gt; s is an exact copy of the blue original starting at s.</p>
        </div>
        <div className="seg-group">
          <button className="seg-btn" onClick={() => setMode('normal')}>Normal Φ(z)</button>
          <button className="seg-btn active" onClick={() => setMode('exp')}>Exp memoryless</button>
        </div>
      </div>
      <div className="lab-controls">
        <div className="control-group">
          <span className="control-label"><span>Rate λ</span><span className="control-val">{lam.toFixed(2)}</span></span>
          <input type="range" min={0.4} max={2.0} step={0.1} value={lam} onChange={(e) => setLam(Number(e.target.value))} />
        </div>
        <div className="control-group">
          <span className="control-label"><span>Already waited s</span><span className="control-val">{cutS.toFixed(1)}</span></span>
          <input type="range" min={0} max={4} step={0.2} value={cutS} onChange={(e) => setCutS(Number(e.target.value))} />
        </div>
      </div>
      <div className="lab-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxHeight: 250 }} role="img" aria-label="Exponential memoryless PDF">
          <path d={origCurve.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.5" />
          <path d={condCurve.join(' ')} fill="none" stroke="var(--gold)" strokeWidth="2.5" strokeDasharray="6,4" />
          <line x1={xP(cutS)} y1={pad.t} x2={xP(cutS)} y2={yP(0)} stroke="var(--gold)" strokeWidth="1" opacity="0.7" />
          <line x1={pad.l} y1={yP(0)} x2={W - pad.r} y2={yP(0)} stroke="var(--ink)" />
          {[0, 2, 4, 6, 8].map((x) => (
            <text key={x} x={xP(x)} y={H - 10} textAnchor="middle" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{x}</text>
          ))}
        </svg>
      </div>
      <div className="lab-stats">
        <div className="stat-pair"><span className="stat-k">Original E[X] = 1/λ</span><span className="stat-v" style={{ color: 'var(--accent)' }}>{fmt(1 / lam, 2)}</span></div>
        <div className="stat-pair"><span className="stat-k">Expected extra wait E[X−s | X&gt;s]</span><span className="stat-v" style={{ color: 'var(--gold)' }}>{fmt(1 / lam, 2)}</span></div>
        <div className="stat-pair"><span className="stat-k">Survival P(X &gt; s)</span><span className="stat-v">{fmt(Math.exp(-lam * cutS), 4)}</span></div>
      </div>
    </div>
  );
};
