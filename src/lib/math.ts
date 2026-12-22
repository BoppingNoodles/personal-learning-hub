// Core probability & combinatorics library with deterministic PRNG.

export interface Rng {
  next(): number; // [0, 1)
  int(min: number, max: number): number; // inclusive
  pick<T>(items: readonly T[]): T;
  shuffle<T>(items: readonly T[]): T[];
}

export function createRng(seed: number): Rng {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(min: number, max: number) {
      return Math.floor(next() * (max - min + 1)) + min;
    },
    pick<T>(items: readonly T[]): T {
      return items[Math.floor(next() * items.length)];
    },
    shuffle<T>(items: readonly T[]): T[] {
      const out = items.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function formatFraction(num: number, den: number): string {
  if (den === 0) return '\\text{undefined}';
  if (num === 0) return '0';
  const sign = (num < 0) !== (den < 0) ? '-' : '';
  const g = gcd(num, den);
  const n = Math.abs(Math.round(num)) / g;
  const d = Math.abs(Math.round(den)) / g;
  if (d === 1) return `${sign}${n}`;
  return `${sign}\\frac{${n}}{${d}}`;
}

export function fmt(x: number, digits = 4): string {
  if (!Number.isFinite(x)) return String(x);
  if (Math.abs(x) < 1e-12) return '0';
  const fixed = x.toFixed(digits);
  return fixed.replace(/\.?0+$/, '');
}

const logFactCache: number[] = [0, 0];

export function logFactorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n < logFactCache.length) return logFactCache[n];
  for (let i = logFactCache.length; i <= n; i++) {
    logFactCache[i] = logFactCache[i - 1] + Math.log(i);
  }
  return logFactCache[n];
}

export function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n <= 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function choose(n: number, k: number): number {
  if (k < 0 || k > n || !Number.isInteger(n) || !Number.isInteger(k)) return 0;
  const kk = Math.min(k, n - k);
  if (kk === 0) return 1;
  let res = 1;
  for (let i = 1; i <= kk; i++) {
    res = (res * (n - kk + i)) / i;
  }
  return Math.round(res);
}

export function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  return logFactorial(n) - logFactorial(k) - logFactorial(n - k);
}

export function perm(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 0; i < k; i++) res *= n - i;
  return res;
}

// Lanczos approximation for ln(Gamma(z)), z > 0
const LANCZOS_COEFFS = [
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
];

export function logGamma(z: number): number {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  let x = 0.99999999999980993;
  const zm = z - 1;
  for (let i = 0; i < LANCZOS_COEFFS.length; i++) {
    x += LANCZOS_COEFFS[i] / (zm + i + 1);
  }
  const t = zm + LANCZOS_COEFFS.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (zm + 0.5) * Math.log(t) - t + Math.log(x);
}

export function gammaFn(z: number): number {
  return Math.exp(logGamma(z));
}

export function logBeta(a: number, b: number): number {
  return logGamma(a) + logGamma(b) - logGamma(a + b);
}

// Error function (Abramowitz & Stegun 7.1.26, max error < 1.5e-7)
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

export function stdNormalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

export function stdNormalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

export function normalPdf(x: number, mu = 0, sigma = 1): number {
  return stdNormalPdf((x - mu) / sigma) / sigma;
}

export function normalCdf(x: number, mu = 0, sigma = 1): number {
  return stdNormalCdf((x - mu) / sigma);
}

// Discrete PMFs / CDFs
export function binomialPmf(k: number, n: number, p: number): number {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

export function binomialCdf(k: number, n: number, p: number): number {
  let sum = 0;
  const hi = Math.min(n, Math.floor(k));
  for (let i = 0; i <= hi; i++) sum += binomialPmf(i, n, p);
  return Math.min(1, sum);
}

export function hypergeomPmf(k: number, N: number, K: number, n: number): number {
  if (k < Math.max(0, n - (N - K)) || k > Math.min(n, K)) return 0;
  return Math.exp(logChoose(K, k) + logChoose(N - K, n - k) - logChoose(N, n));
}

// Stat 110 Geom(p): failures before first success (support 0, 1, 2, ...)
export function geomFailuresPmf(k: number, p: number): number {
  if (k < 0 || !Number.isInteger(k)) return 0;
  return Math.pow(1 - p, k) * p;
}

// Pitman / Stat 134 Geometric(p): trials including first success (support 1, 2, ...)
export function geomTrialsPmf(k: number, p: number): number {
  if (k < 1 || !Number.isInteger(k)) return 0;
  return Math.pow(1 - p, k - 1) * p;
}

// Stat 110 NegBin(r, p): failures before r-th success (support 0, 1, ...)
export function negBinFailuresPmf(k: number, r: number, p: number): number {
  if (k < 0 || !Number.isInteger(k)) return 0;
  return Math.exp(logChoose(k + r - 1, k) + r * Math.log(p) + k * Math.log(1 - p));
}

// Pitman / Stat 134 NegBin(r, p): trials until r-th success (support r, r+1, ...)
export function negBinTrialsPmf(k: number, r: number, p: number): number {
  if (k < r || !Number.isInteger(k)) return 0;
  return negBinFailuresPmf(k - r, r, p);
}

export function poissonPmf(k: number, lambda: number): number {
  if (k < 0 || !Number.isInteger(k) || lambda < 0) return 0;
  if (lambda === 0) return k === 0 ? 1 : 0;
  return Math.exp(k * Math.log(lambda) - lambda - logFactorial(k));
}

export function poissonCdf(k: number, lambda: number): number {
  let sum = 0;
  const hi = Math.floor(k);
  for (let i = 0; i <= hi; i++) sum += poissonPmf(i, lambda);
  return Math.min(1, sum);
}

// Continuous PDFs (rate parameterization for Exp & Gamma — matches both Stat 110 and Pitman!)
export function expPdf(x: number, lambda: number): number {
  if (x < 0) return 0;
  return lambda * Math.exp(-lambda * x);
}

export function expCdf(x: number, lambda: number): number {
  if (x < 0) return 0;
  return 1 - Math.exp(-lambda * x);
}

export function gammaPdf(x: number, r: number, lambda: number): number {
  if (x <= 0) return r === 1 && x === 0 ? lambda : 0;
  return Math.exp(r * Math.log(lambda) - logGamma(r) + (r - 1) * Math.log(x) - lambda * x);
}

export function betaPdf(x: number, a: number, b: number): number {
  if (x <= 0 || x >= 1) return 0;
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - logBeta(a, b));
}

// Box-Muller normal sample using supplied RNG
export function sampleNormal(rng: Rng): number {
  const u1 = Math.max(1e-12, rng.next());
  const u2 = rng.next();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function sampleExp(rng: Rng, lambda: number): number {
  const u = Math.max(1e-12, rng.next());
  return -Math.log(u) / lambda;
}

export function samplePoisson(rng: Rng, lambda: number): number {
  if (lambda <= 0) return 0;
  if (lambda < 30) {
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= rng.next();
    } while (p > L);
    return k - 1;
  }
  // Normal approximation fallback for large lambda in visual sims
  return Math.max(0, Math.round(lambda + Math.sqrt(lambda) * sampleNormal(rng)));
}

// Exact derangement probability P(no matches in n hats)
export function derangementProb(n: number): number {
  let sum = 0;
  let sign = 1;
  let fact = 1;
  for (let k = 0; k <= n; k++) {
    if (k > 0) fact *= k;
    sum += sign / fact;
    sign = -sign;
  }
  return sum;
}

export function birthdayMatchProb(n: number, days = 365): number {
  if (n > days) return 1;
  let noMatch = 1;
  for (let i = 0; i < n; i++) {
    noMatch *= (days - i) / days;
  }
  return 1 - noMatch;
}
