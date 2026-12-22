import {
  binomialPmf,
  choose,
  fmt,
  formatFraction,
  stdNormalCdf,
} from '../lib/math';
import { buildMcq, buildNumeric, type GeneratorSpec } from './helpers';

export const CH6_TO_11_GENERATORS: GeneratorSpec[] = [
  // =========================================================================
  // CHAPTER 6: MOMENTS & MGFs
  // =========================================================================
  {
    templateId: 'ch6-mgf-series-moments',
    subskillId: 'ch6-deriv',
    moduleId: 'ch6-mgf',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const a = rng.int(1, 5);
      const b = rng.int(Math.ceil((a * a) / 2) + 1, Math.ceil((a * a) / 2) + 8);
      const eX = a;
      const eX2 = 2 * b;
      const varX = eX2 - eX * eX;
      const askVar = difficulty >= 2;
      const ans = askVar ? varX : eX2;
      return buildNumeric({
        id: `ch6-mgf-series-moments-${seed}`,
        moduleId: 'ch6-mgf',
        subskillId: 'ch6-deriv',
        templateId: 'ch6-mgf-series-moments',
        difficulty,
        examTag: 'Midterm 2 style',
        prompt: `Near $t = 0$, the MGF of $X$ expands as $M_X(t) = 1 + ${a}t + ${b}t^2 + c t^3 + \\dots$. Compute ${askVar ? '$\\text{Var}(X)$' : '$E[X^2]$'}.`,
        hint: 'Match against $M_X(t) = 1 + E[X]t + \\frac{E[X^2]}{2!}t^2 + \\frac{E[X^3]}{3!}t^3 + \\dots$ (do NOT forget the $2!$!).',
        correctValue: ans,
        tolerance: 0.01,
        answerDisplay: `${ans}`,
        solutionSteps: [
          `Coefficient of $t$ is $E[X] = ${a}$.`,
          `Coefficient of $t^2$ is $\\frac{E[X^2]}{2!} = ${b}$, so $E[X^2] = 2 \\cdot ${b} = ${eX2}$.`,
          ...(askVar ? [`$\\text{Var}(X) = E[X^2] - (E[X])^2 = ${eX2} - ${a}^2 = ${varX}$.`] : []),
        ],
      });
    },
  },
  {
    templateId: 'ch6-mgf-identify',
    subskillId: 'ch6-id',
    moduleId: 'ch6-mgf',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const lam = rng.int(2, 6);
      let r = rng.int(2, 5);
      if (r === lam) r = lam === 2 ? 3 : lam - 1;
      const mu = rng.int(-3, 5);
      const v = rng.pick([9, 16, 25]);
      const pick = rng.pick(['pois', 'gamma', 'normal'] as const);
      if (pick === 'pois') {
        return buildMcq(
          {
            id: `ch6-mgf-identify-${seed}`,
            moduleId: 'ch6-mgf',
            subskillId: 'ch6-id',
            templateId: 'ch6-mgf-identify',
            difficulty,
            examTag: 'Midterm 2 style',
            prompt: `A random variable $X$ has MGF $M_X(t) = e^{${lam}(e^t - 1)}$ for all $t \\in \\mathbb{R}$. Identify its distribution.`,
            hint: 'Compare with standard MGFs: Poisson has a double exponential $e^{\\lambda(e^t-1)}$.',
            answerDisplay: `$\\text{Pois}(${lam})$`,
            solutionSteps: [
              `By MGF uniqueness, $M_X(t) = e^{\\lambda(e^t-1)}$ uniquely identifies $\\text{Pois}(\\lambda)$.`,
              `Here $\\lambda = ${lam}$, so $X \\sim \\text{Pois}(${lam})$ (with mean ${lam} and variance ${lam}).`,
            ],
          },
          rng,
          `$\\text{Pois}(${lam})$`,
          [
            `$\\text{Exp}(${lam})$`,
            `$\\mathcal{N}(${lam}, ${lam})$`,
            `$\\text{Gamma}(${lam}, 1)$`,
          ]
        );
      }
      if (pick === 'gamma') {
        return buildMcq(
          {
            id: `ch6-mgf-identify-${seed}`,
            moduleId: 'ch6-mgf',
            subskillId: 'ch6-id',
            templateId: 'ch6-mgf-identify',
            difficulty,
            examTag: 'Final Exam style',
            prompt: `A random variable $X$ has MGF $M_X(t) = \\left(\\frac{${lam}}{${lam} - t}\\right)^{${r}}$ for $t < ${lam}$. Identify its distribution (shape, rate).`,
            hint: 'An $\\text{Exp}(\\lambda)$ has MGF $\\frac{\\lambda}{\\lambda - t}$; raising to the power $r$ corresponds to summing $r$ independent copies.',
            answerDisplay: `$\\text{Gamma}(${r}, ${lam})$`,
            solutionSteps: [
              `This is the $r$-th power of the $\\text{Exp}(${lam})$ MGF.`,
              `By MGF uniqueness, $X \\sim \\text{Gamma}(r=${r}, \\lambda=${lam})$ (mean $${r}/${lam}$).`,
            ],
          },
          rng,
          `$\\text{Gamma}(${r}, ${lam})$`,
          [
            `$\\text{Gamma}(${lam}, ${r})$`,
            `$\\text{Exp}(${r * lam})$`,
            `$\\text{NBin}(${r}, 1/${lam})$`,
          ]
        );
      }
      return buildMcq(
        {
          id: `ch6-mgf-identify-${seed}`,
          moduleId: 'ch6-mgf',
          subskillId: 'ch6-id',
          templateId: 'ch6-mgf-identify',
          difficulty,
          examTag: 'Stat 110 core',
          prompt: `A random variable $X$ has MGF $M_X(t) = \\exp\\!\\left(${mu}t + ${v / 2 === Math.floor(v / 2) ? v / 2 : `\\frac{${v}}{2}`}t^2\\right)$. Identify its distribution $\\mathcal{N}(\\mu, \\sigma^2)$.`,
          hint: 'Match against $\\exp\\left(\\mu t + \\frac{1}{2}\\sigma^2 t^2\\right)$ — the coefficient of $t^2$ is HALF the variance!',
          answerDisplay: `$\\mathcal{N}(${mu}, ${v})$`,
          solutionSteps: [
            `Linear term gives $\\mu = ${mu}$.`,
            `Quadratic term is $\\frac{1}{2}\\sigma^2 = ${v / 2}$, so $\\sigma^2 = ${v}$ (and $\\sigma = ${Math.sqrt(v)}$).`,
          ],
        },
        rng,
        `$\\mathcal{N}(${mu}, ${v})$`,
        [
          `$\\mathcal{N}(${mu}, ${v / 2})$`,
          `$\\mathcal{N}(${mu}, ${Math.sqrt(v)})$`,
          `$\\text{Pois}(${v})$`,
        ]
      );
    },
  },
  {
    templateId: 'ch6-mgf-sum-var',
    subskillId: 'ch6-sums',
    moduleId: 'ch6-mgf',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const a = rng.int(2, 5);
      const b = rng.int(1, 4);
      const lam = rng.int(2, 4);
      // Independent X ~ Gamma(a, lam), Y ~ Gamma(b, lam) => X + Y ~ Gamma(a+b, lam)
      const askVar = difficulty === 3;
      const ans = askVar ? (a + b) / (lam * lam) : (a + b) / lam;
      return buildNumeric({
        id: `ch6-mgf-sum-var-${seed}`,
        moduleId: 'ch6-mgf',
        subskillId: 'ch6-sums',
        templateId: 'ch6-mgf-sum-var',
        difficulty,
        examTag: 'Midterm 2 style',
        prompt: `Independent RVs have MGFs $M_X(t) = \\left(\\frac{${lam}}{${lam}-t}\\right)^{${a}}$ and $M_Y(t) = \\left(\\frac{${lam}}{${lam}-t}\\right)^{${b}}$ ($t < ${lam}$). Compute ${askVar ? '$\\text{Var}(X + Y)$' : '$E[X + Y]$'}.`,
        hint: 'For independent RVs, $M_{X+Y}(t) = M_X(t) M_Y(t)$. Combine the exponents!',
        correctValue: ans,
        tolerance: 0.005,
        answerDisplay: askVar
          ? `${formatFraction(a + b, lam * lam)} \\approx ${fmt(ans)}`
          : `${formatFraction(a + b, lam)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `$M_{X+Y}(t) = M_X(t)M_Y(t) = \\left(\\frac{${lam}}{${lam}-t}\\right)^{${a + b}}$, so $X + Y \\sim \\text{Gamma}(${a + b}, ${lam})$.`,
          askVar
            ? `$\\text{Var}(X+Y) = \\frac{${a + b}}{${lam}^2} = ${formatFraction(a + b, lam * lam)} \\approx ${fmt(ans)}$.`
            : `$E[X+Y] = \\frac{${a + b}}{${lam}} = ${formatFraction(a + b, lam)} \\approx ${fmt(ans)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch6-mgf-linear',
    subskillId: 'ch6-linear',
    moduleId: 'ch6-mgf',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const a = rng.int(2, 5);
      let b = rng.int(1, 6);
      if (b === a) b = a + 1;
      return buildMcq(
        {
          id: `ch6-mgf-linear-${seed}`,
          moduleId: 'ch6-mgf',
          subskillId: 'ch6-linear',
          templateId: 'ch6-mgf-linear',
          difficulty,
          examTag: 'Stat 110 core',
          prompt: `Suppose $X$ has MGF $M_X(t)$. Let $Y = ${a}X + ${b}$. What is $M_Y(t)$?`,
          hint: 'Substitute $Y = aX + b$ directly into $E[e^{tY}]$ and pull out the constant factor.',
          answerDisplay: `$e^{${b}t} M_X(${a}t)$`,
          solutionSteps: [
            `$M_Y(t) = E[e^{t(${a}X+${b})}] = e^{${b}t} E[e^{(${a}t)X}] = e^{${b}t} M_X(${a}t)$.`,
          ],
        },
        rng,
        `$e^{${b}t} M_X(${a}t)$`,
        [
          `$${a} M_X(t) + ${b}$`,
          `$e^{${a}t} M_X(${b}t)$`,
          `$e^{${b}} M_X(${a}t)$`,
        ]
      );
    },
  },

  // =========================================================================
  // CHAPTER 7: JOINT DISTRIBUTIONS & COVARIANCE
  // =========================================================================
  {
    templateId: 'ch7-joint-table-exy',
    subskillId: 'ch7-table',
    moduleId: 'ch7-joint',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      // Classic Berkeley Stat 134 urn joint table: 3 red, 2 white, 1 green (or parameterized)
      // Draw 2 tickets without replacement; X = #red, Y = #green (always 0 or 1)
      const r = rng.int(2, 3);
      const w = rng.int(2, 3);
      const g = 1;
      const N = r + w + g;
      const den = choose(N, 2);
      const p00 = choose(w, 2);
      const p10 = r * w;
      const p20 = choose(r, 2);
      const p01 = w * g;
      const p11 = r * g;
      const p21 = 0;

      const eX = (p10 + p11 + 2 * p20) / den;
      const eY = (p01 + p11) / den;
      const eXY = p11 / den;
      const cov = eXY - eX * eY;
      const askCov = difficulty === 3;
      const ans = askCov ? cov : eXY;

      return buildNumeric({
        id: `ch7-joint-table-exy-${seed}`,
        moduleId: 'ch7-joint',
        subskillId: 'ch7-table',
        templateId: 'ch7-joint-table-exy',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `The joint PMF of $(X, Y)$ is given below (inspired by a Berkeley Stat 134 practice midterm: draw 2 tickets without replacement from ${r} red, ${w} white, 1 green; $X$ = red count, $Y$ = green count). Compute **${askCov ? '$\\text{Cov}(X, Y)$' : '$E[XY]$'}**.`,
        table: {
          rowLabel: 'X',
          colLabel: 'Y',
          rows: ['0', '1', '2'],
          cols: ['0', '1'],
          cells: [
            [`$${formatFraction(p00, den)}$`, `$${formatFraction(p01, den)}$`],
            [`$${formatFraction(p10, den)}$`, `$${formatFraction(p11, den)}$`],
            [`$${formatFraction(p20, den)}$`, `$${p21}$`],
          ],
        },
        hint: askCov
          ? 'Use $\\text{Cov}(X, Y) = E[XY] - E[X]E[Y]$ (notice only the $(X=1, Y=1)$ cell has $xy \\ne 0$!).'
          : 'Sum $x \\cdot y \\cdot P(X=x, Y=y)$ over all cells; every cell with $x=0$ or $y=0$ contributes $0$!',
        correctValue: ans,
        tolerance: 0.004,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `Only $(x=1, y=1)$ has $xy \\ne 0$: $E[XY] = 1 \\cdot 1 \\cdot ${formatFraction(p11, den)} = ${fmt(eXY, 4)}$.`,
          ...(askCov
            ? [
                `Marginals give $E[X] = 2 \\cdot \\frac{${r}}{${N}} = ${fmt(eX, 4)}$ and $E[Y] = 2 \\cdot \\frac{1}{${N}} = ${fmt(eY, 4)}$.`,
                `$\\text{Cov}(X, Y) = E[XY] - E[X]E[Y] = ${fmt(eXY, 4)} - (${fmt(eX, 4)})(${fmt(eY, 4)}) = ${fmt(cov, 4)}$ (negative because drawing red leaves less room for green!).`,
              ]
            : []),
        ],
      });
    },
  },
  {
    templateId: 'ch7-cont-region',
    subskillId: 'ch7-cont',
    moduleId: 'ch7-joint',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const a = rng.int(1, 3);
      const b = rng.int(1, 3);
      // f(x,y) = c(ax + by) on [0,1]^2 => integral = c(a/2 + b/2) = c(a+b)/2 = 1 => c = 2/(a+b)
      const c = 2 / (a + b);
      // P(X < Y) = integral_{x=0}^1 integral_{y=x}^1 c(ax + by) dy dx
      // = c * integral_0^1 (ax(1-x) + (b/2)(1-x^2)) dx = c * (a/6 + b/3) = (a + 2b) / (3(a+b))
      const askProb = difficulty >= 2;
      const prob = (a + 2 * b) / (3 * (a + b));
      const ans = askProb ? prob : c;
      return buildNumeric({
        id: `ch7-cont-region-${seed}`,
        moduleId: 'ch7-joint',
        subskillId: 'ch7-cont',
        templateId: 'ch7-cont-region',
        difficulty,
        examTag: 'Midterm 2 style',
        prompt: `Suppose $(X, Y)$ has joint PDF $f(x, y) = c(${a}x + ${b}y)$ on the unit square $0 \\le x \\le 1,\\ 0 \\le y \\le 1$ (and $0$ elsewhere). Find ${askProb ? '$P(X < Y)$' : 'the normalizing constant $c$'}.`,
        hint: askProb
          ? `First find $c = \\frac{2}{${a + b}}$, then compute $\\int_0^1 \\int_x^1 c(${a}x + ${b}y)\\,dy\\,dx$.`
          : `Compute $\\int_0^1 \\int_0^1 c(${a}x + ${b}y)\\,dy\\,dx = 1$.`,
        correctValue: ans,
        tolerance: 0.004,
        answerDisplay: askProb
          ? `${formatFraction(a + 2 * b, 3 * (a + b))} \\approx ${fmt(prob)}`
          : `${formatFraction(2, a + b)} \\approx ${fmt(c)}`,
        solutionSteps: [
          `$\\int_0^1 \\int_0^1 (${a}x + ${b}y)\\,dy\\,dx = \\frac{${a}}{2} + \\frac{${b}}{2} = \\frac{${a + b}}{2}$, so $c = ${formatFraction(2, a + b)}$.`,
          ...(askProb
            ? [
                `$\\int_0^1 \\int_x^1 (${a}x + ${b}y)\\,dy\\,dx = \\int_0^1 \\left(${a}x(1-x) + \\frac{${b}}{2}(1-x^2)\\right)dx = \\frac{${a}}{6} + \\frac{${b}}{3} = \\frac{${a + 2 * b}}{6}$.`,
                `Multiplying by $c = \\frac{2}{${a + b}}$ gives $P(X < Y) = ${formatFraction(a + 2 * b, 3 * (a + b))} \\approx ${fmt(prob)}$.`,
              ]
            : []),
        ],
      });
    },
  },
  {
    templateId: 'ch7-cov-bilinear',
    subskillId: 'ch7-cov',
    moduleId: 'ch7-joint',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const sX = rng.int(2, 4);
      const sY = rng.int(2, 5);
      const rho = rng.pick([-0.5, 0.25, 0.5, 0.75]);
      const covXY = rho * sX * sY;
      const subtract = rng.next() < 0.5;
      const ans = sX * sX + sY * sY + (subtract ? -2 : 2) * covXY;
      return buildNumeric({
        id: `ch7-cov-bilinear-${seed}`,
        moduleId: 'ch7-joint',
        subskillId: 'ch7-cov',
        templateId: 'ch7-cov-bilinear',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Let $\\text{SD}(X) = ${sX}$, $\\text{SD}(Y) = ${sY}$, and $\\text{Corr}(X, Y) = ${rho}$. Compute $\\text{Var}(X ${subtract ? '-' : '+'} Y)$.`,
        hint: `First find $\\text{Cov}(X, Y) = \\rho \\sigma_X \\sigma_Y$, then use $\\text{Var}(X \\pm Y) = \\text{Var}(X) + \\text{Var}(Y) \\pm 2\\text{Cov}(X, Y)$.`,
        correctValue: ans,
        tolerance: 0.02,
        answerDisplay: fmt(ans, 3),
        solutionSteps: [
          `$\\text{Cov}(X, Y) = (${rho})(${sX})(${sY}) = ${fmt(covXY, 3)}$.`,
          `$\\text{Var}(X ${subtract ? '-' : '+'} Y) = ${sX}^2 + ${sY}^2 ${subtract ? '-' : '+'} 2(${fmt(covXY, 3)}) = ${fmt(ans, 3)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch7-zero-cov-mcq',
    subskillId: 'ch7-cov',
    moduleId: 'ch7-joint',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      return buildMcq(
        {
          id: `ch7-zero-cov-mcq-${seed}`,
          moduleId: 'ch7-joint',
          subskillId: 'ch7-cov',
          templateId: 'ch7-zero-cov-mcq',
          difficulty,
          examTag: 'Stat 110 core',
          prompt: `Let $X \\sim \\text{Unif}(-1, 1)$ and $Y = X^2$. What can we say about $\\text{Cov}(X, Y)$ and independence?`,
          hint: 'Compute $E[XY] = E[X^3]$ using symmetry around 0, then ask if knowing $X$ determines $Y$.',
          answerDisplay: '$\\text{Cov}(X, Y) = 0$, yet $X$ and $Y$ are strongly dependent.',
          solutionSteps: [
            `By symmetry, $E[X] = 0$ and $E[XY] = E[X^3] = 0$, so $\\text{Cov}(X, Y) = 0 - 0 = 0$.`,
            `Yet $Y$ is a deterministic function of $X$ ($Y = X^2$), so they are NOT independent! (Remember: zero covariance only implies independence for **Bivariate Normal** pairs.)`,
          ],
        },
        rng,
        '$\\text{Cov}(X, Y) = 0$, yet $X$ and $Y$ are strongly dependent.',
        [
          '$\\text{Cov}(X, Y) = 0$, which proves $X$ and $Y$ are independent.',
          '$\\text{Cov}(X, Y) > 0$ because $X^2$ grows as $|X|$ grows.',
          '$\\text{Cov}(X, Y) = 1/3$ since $E[X^2] = 1/3$.',
        ]
      );
    },
  },
  {
    templateId: 'ch7-bvn-cond',
    subskillId: 'ch7-bvn',
    moduleId: 'ch7-joint',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const muX = rng.int(10, 20);
      const muY = rng.int(20, 40);
      const sX = rng.pick([2, 4, 5]);
      const sY = rng.pick([4, 6, 8, 10]);
      const rho = rng.pick([-0.6, 0.5, 0.6, 0.8]);
      const xVal = muX + rng.pick([-2, -1, 1, 2]) * sX;
      const askVar = difficulty === 3 && rng.next() < 0.5;
      const condMean = muY + rho * (sY / sX) * (xVal - muX);
      const condVar = sY * sY * (1 - rho * rho);
      const ans = askVar ? condVar : condMean;
      return buildNumeric({
        id: `ch7-bvn-cond-${seed}`,
        moduleId: 'ch7-joint',
        subskillId: 'ch7-bvn',
        templateId: 'ch7-bvn-cond',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `Suppose $(X, Y)$ is **Bivariate Normal** with $\\mu_X = ${muX}, \\mu_Y = ${muY}, \\sigma_X = ${sX}, \\sigma_Y = ${sY}, \\rho = ${rho}$. Compute ${askVar ? `$\\text{Var}(Y \\mid X = ${xVal})$` : `$E[Y \\mid X = ${xVal}]$`}.`,
        hint: askVar
          ? '$\\text{Var}(Y \\mid X = x) = \\sigma_Y^2 (1 - \\rho^2)$ (independent of $x$!).'
          : 'Linear regression formula: $\\mu_Y + \\rho \\frac{\\sigma_Y}{\\sigma_X}(x - \\mu_X)$.',
        correctValue: ans,
        tolerance: 0.02,
        answerDisplay: fmt(ans, 3),
        solutionSteps: askVar
          ? [`For Bivariate Normal $(X, Y)$, $\\text{Var}(Y \\mid X = ${xVal}) = ${sY}^2(1 - (${rho})^2) = ${sY * sY}(${fmt(1 - rho * rho, 3)}) = ${fmt(ans, 3)}$.`]
          : [
              `Standardized $X$: $z_x = \\frac{${xVal} - ${muX}}{${sX}} = ${(xVal - muX) / sX}$.`,
              `$E[Y \\mid X = ${xVal}] = ${muY} + (${rho})(${sY})(${(xVal - muX) / sX}) = ${fmt(ans, 3)}$.`,
            ],
      });
    },
  },
  {
    templateId: 'ch7-multinomial-cov',
    subskillId: 'ch7-bvn',
    moduleId: 'ch7-joint',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const n = rng.pick([10, 20, 25, 40]);
      const p1 = rng.pick([0.2, 0.25, 0.3, 0.4]);
      const p2 = rng.pick([0.2, 0.25, 0.3]);
      const ans = -n * p1 * p2;
      return buildNumeric({
        id: `ch7-multinomial-cov-${seed}`,
        moduleId: 'ch7-joint',
        subskillId: 'ch7-bvn',
        templateId: 'ch7-multinomial-cov',
        difficulty,
        examTag: 'Pitman classic',
        prompt: `In $(N_1, N_2, N_3) \\sim \\text{Mult}(${n};\\ ${p1}, ${p2}, ${fmt(1 - p1 - p2, 2)})$, compute $\\text{Cov}(N_1, N_2)$.`,
        hint: 'Different categories in a Multinomial compete for the same $n$ trials: $\\text{Cov}(N_i, N_j) = -n p_i p_j$.',
        correctValue: ans,
        tolerance: 0.02,
        answerDisplay: fmt(ans, 3),
        solutionSteps: [
          `Using indicator variables $I_k, J_m$ for trial $k$ landing in bin 1 and trial $m$ in bin 2: only $k=m$ pairs have nonzero covariance $-p_1 p_2$.`,
          `Summing over all $n = ${n}$ trials gives $\\text{Cov}(N_1, N_2) = -${n}(${p1})(${p2}) = ${fmt(ans, 3)}$.`,
        ],
      });
    },
  },

  // =========================================================================
  // CHAPTER 8: TRANSFORMATIONS, GAMMA, BETA & ORDER STATS
  // =========================================================================
  {
    templateId: 'ch8-cov-exp',
    subskillId: 'ch8-cov1d',
    moduleId: 'ch8-transforms',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const c = rng.int(2, 5);
      const lam = rng.int(1, 3);
      return buildMcq(
        {
          id: `ch8-cov-exp-${seed}`,
          moduleId: 'ch8-transforms',
          subskillId: 'ch8-cov1d',
          templateId: 'ch8-cov-exp',
          difficulty,
          examTag: 'Midterm 2 style',
          prompt: `Let $X \\sim \\text{Exp}(${lam})$ (rate ${lam}), and define $Y = ${c}X$. What is the distribution (and PDF) of $Y$?`,
          hint: 'Change of variables: $x = y/c$, so $|dx/dy| = 1/c$. Scaling stretches the mean by $c$, so the rate divides by $c$!',
          answerDisplay: `$\\text{Exp}(${formatFraction(lam, c)})$`,
          solutionSteps: [
            `Inverse transform: $x = y/${c}$, Jacobian $\\left|\\frac{dx}{dy}\\right| = \\frac{1}{${c}}$.`,
            `$f_Y(y) = f_X(y/${c}) \\cdot \\frac{1}{${c}} = \\frac{${lam}}{${c}} e^{-(${lam}/${c})y}$ for $y > 0$, which is $\\text{Exp}(${formatFraction(lam, c)})$.`,
          ],
        },
        rng,
        `$\\text{Exp}(${formatFraction(lam, c)})$`,
        [
          `$\\text{Exp}(${c * lam})$`,
          `$\\text{Gamma}(${c}, ${lam})$`,
          `$\\text{Exp}(${lam})$`,
        ]
      );
    },
  },
  {
    templateId: 'ch8-cov-rayleigh',
    subskillId: 'ch8-cov1d',
    moduleId: 'ch8-transforms',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const p = rng.pick([0.5, 0.75, 0.9]);
      // X, Y iid N(0,1) => R^2 = X^2+Y^2 ~ Exp(1/2) => P(sqrt(X^2+Y^2) > r) = e^(-r^2/2)
      const r = Math.sqrt(-2 * Math.log(1 - p));
      return buildMcq(
        {
          id: `ch8-cov-rayleigh-${seed}`,
          moduleId: 'ch8-transforms',
          subskillId: 'ch8-cov1d',
          templateId: 'ch8-cov-rayleigh',
          difficulty,
          examTag: 'Midterm 2 style',
          prompt: `Let $X, Y \\stackrel{\\text{i.i.d.}}{\\sim} \\mathcal{N}(0, 1)$. Using polar coordinates, what is the PDF of the radius $R = \\sqrt{X^2 + Y^2}$ for $r > 0$?`,
          hint: 'Joint density is $\\frac{1}{2\\pi}e^{-(x^2+y^2)/2}$. In polar coordinates, $dx\\,dy = r\\,dr\\,d\\theta$, and integrate $\\theta$ over $[0, 2\\pi]$.',
          answerDisplay: `$f_R(r) = r e^{-r^2/2}$ (Rayleigh)`,
          solutionSteps: [
            `Transform to polar: $f_{R,\\Theta}(r, \\theta) = \\frac{1}{2\\pi} e^{-r^2/2} \\cdot r$ on $r > 0, \\theta \\in [0, 2\\pi)$.`,
            `Integrate out $\\theta$ (factor $2\\pi$ cancels): $f_R(r) = r e^{-r^2/2}$ (Rayleigh, and $R^2 \\sim \\text{Exp}(1/2)$!). Note: $r \\approx ${fmt(r, 2)}$ gives CDF $${p}$.`,
          ],
        },
        rng,
        `$f_R(r) = r e^{-r^2/2}$ (Rayleigh)`,
        [
          `$f_R(r) = e^{-r^2/2}$`,
          `$f_R(r) = \\frac{1}{2} e^{-r/2}$`,
          `$f_R(r) = \\frac{r}{2} e^{-r^2/2}$`,
        ]
      );
    },
  },
  {
    templateId: 'ch8-gamma-moments',
    subskillId: 'ch8-gamma',
    moduleId: 'ch8-transforms',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const r = rng.int(2, 6);
      const lam = rng.int(2, 5);
      const mode = rng.pick(['mean', 'var', 'ex2'] as const);
      const ans =
        mode === 'mean'
          ? r / lam
          : mode === 'var'
          ? r / (lam * lam)
          : (r * (r + 1)) / (lam * lam);
      const qLabel = mode === 'mean' ? '$E[T]$' : mode === 'var' ? '$\\text{Var}(T)$' : '$E[T^2]$';
      return buildNumeric({
        id: `ch8-gamma-moments-${seed}`,
        moduleId: 'ch8-transforms',
        subskillId: 'ch8-gamma',
        templateId: 'ch8-gamma-moments',
        difficulty,
        examTag: 'Midterm 2 style',
        prompt: `Let $T$ be the sum of ${r} i.i.d. $\\text{Exp}(${lam})$ waiting times (so $T \\sim \\text{Gamma}(${r}, ${lam})$, shape ${r}, rate ${lam}). Compute ${qLabel}.`,
        hint: mode === 'ex2'
          ? 'Use $E[T^2] = \\text{Var}(T) + (E[T])^2 = \\frac{r(r+1)}{\\lambda^2}$.'
          : `For $\\text{Gamma}(r, \\lambda)$: mean $= r/\\lambda$, variance $= r/\\lambda^2$.`,
        correctValue: ans,
        tolerance: 0.005,
        answerDisplay: fmt(ans, 4),
        solutionSteps:
          mode === 'mean'
            ? [`By linearity, $E[T] = ${r} \\cdot \\frac{1}{${lam}} = ${formatFraction(r, lam)} \\approx ${fmt(ans)}$.`]
            : mode === 'var'
            ? [`By independence, $\\text{Var}(T) = ${r} \\cdot \\frac{1}{${lam}^2} = ${formatFraction(r, lam * lam)} \\approx ${fmt(ans)}$.`]
            : [`$E[T^2] = \\text{Var}(T) + (E[T])^2 = \\frac{${r}}{${lam * lam}} + \\frac{${r * r}}{${lam * lam}} = \\frac{${r * (r + 1)}}{${lam * lam}} \\approx ${fmt(ans)}$.`],
      });
    },
  },
  {
    templateId: 'ch8-beta-bayes',
    subskillId: 'ch8-beta',
    moduleId: 'ch8-transforms',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const a = rng.int(1, 3);
      const b = rng.int(1, 3);
      const n = rng.int(4, 10);
      const k = rng.int(1, n - 1);
      const postA = a + k;
      const postB = b + (n - k);
      const ans = postA / (postA + postB);
      return buildNumeric({
        id: `ch8-beta-bayes-${seed}`,
        moduleId: 'ch8-transforms',
        subskillId: 'ch8-beta',
        templateId: 'ch8-beta-bayes',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `A coin's heads probability has prior $P \\sim \\text{Beta}(${a}, ${b})$. You flip it ${n} times and observe **${k} heads** and **${n - k} tails**. Find the posterior mean $E[P \\mid X = ${k}]$ (also the probability the next flip is Heads!).`,
        hint: 'Beta-Binomial conjugacy: posterior is $\\text{Beta}(a + k,\\ b + n - k)$, whose mean is $\\frac{a+k}{a+b+n}$.',
        correctValue: ans,
        tolerance: 0.003,
        answerDisplay: `${formatFraction(postA, postA + postB)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `Add successes to the first parameter and failures to the second: $P \\mid (X=${k}) \\sim \\text{Beta}(${a}+${k},\\ ${b}+${n - k}) = \\text{Beta}(${postA}, ${postB})$.`,
          `Posterior mean: $\\frac{${postA}}{${postA}+${postB}} = ${formatFraction(postA, postA + postB)} \\approx ${fmt(ans)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch8-order-ratio',
    subskillId: 'ch8-order',
    moduleId: 'ch8-transforms',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const n = rng.int(6, 10);
      const k = rng.int(4, n - 1);
      let j = rng.int(1, k - 2);
      if (k - j === j) j = j > 1 ? j - 1 : j + 1;
      return buildMcq(
        {
          id: `ch8-order-ratio-${seed}`,
          moduleId: 'ch8-transforms',
          subskillId: 'ch8-order',
          templateId: 'ch8-order-ratio',
          difficulty,
          examTag: 'Final Exam style',
          prompt: `Let $U_1, \\dots, U_{${n}} \\stackrel{\\text{i.i.d.}}{\\sim} \\text{Unif}(0, 1)$, and let $U_{(1)} < \\dots < U_{(${n})}$ be their order statistics. What is the distribution of the ratio $R = \\frac{U_{(${j})}}{U_{(${k})}}$?`,
          hint: 'Condition on $U_{(k)} = t$: the $k-1$ smaller points are i.i.d. $\\text{Unif}(0, t)$, so dividing by $t$ rescales them to $k-1$ i.i.d. $\\text{Unif}(0, 1)$ variables!',
          answerDisplay: `$\\text{Beta}(${j}, ${k - j})$`,
          solutionSteps: [
            `This exact problem appeared on a past UC Berkeley Stat 134 final review!`,
            `Given $U_{(${k})} = t$, the ratio $\\frac{U_{(${j})}}{t}$ is distributed as the ${j}th order statistic of $k - 1 = ${k - 1}$ i.i.d. $\\text{Unif}(0, 1)$ random variables.`,
            `Since $U_{(j)}$ of $m$ uniforms is $\\text{Beta}(j, m - j + 1)$, here $m = ${k - 1}$ gives $\\text{Beta}(${j}, ${k - j})$ (independent of $U_{(${k})}$ and of $n$!).`,
          ],
        },
        rng,
        `$\\text{Beta}(${j}, ${k - j})$`,
        [
          `$\\text{Beta}(${j}, ${n - j + 1})$`,
          `$\\text{Beta}(${j}, ${k - j + 1})$`,
          `$\\text{Beta}(${k - j}, ${j})$`,
        ]
      );
    },
  },
  {
    templateId: 'ch8-order-mean',
    subskillId: 'ch8-order',
    moduleId: 'ch8-transforms',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const n = rng.int(4, 9);
      const k = rng.int(1, n);
      const ans = k / (n + 1);
      return buildNumeric({
        id: `ch8-order-mean-${seed}`,
        moduleId: 'ch8-transforms',
        subskillId: 'ch8-order',
        templateId: 'ch8-order-mean',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Draw $n = ${n}$ i.i.d. $\\text{Unif}(0, 1)$ random variables and sort them as $U_{(1)} < \\dots < U_{(${n})}$. Compute $E[U_{(${k})}]$.`,
        hint: '$n$ points split $(0, 1)$ into $n + 1$ exchangeable gaps of equal expected length!',
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: `${formatFraction(k, n + 1)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `$U_{(${k})} \\sim \\text{Beta}(${k}, ${n - k + 1})$, so $E[U_{(${k})}] = \\frac{${k}}{${n}+1} = ${formatFraction(k, n + 1)} \\approx ${fmt(ans)}$.`,
        ],
      });
    },
  },

  // =========================================================================
  // CHAPTER 9: CONDITIONAL EXPECTATION (ADAM & EVE)
  // =========================================================================
  {
    templateId: 'ch9-adam-pois-bin',
    subskillId: 'ch9-adam',
    moduleId: 'ch9-condexp',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const lam = rng.int(4, 15);
      const p = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6]);
      const ans = lam * p;
      return buildNumeric({
        id: `ch9-adam-pois-bin-${seed}`,
        moduleId: 'ch9-condexp',
        subskillId: 'ch9-adam',
        templateId: 'ch9-adam-pois-bin',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `A website gets $N \\sim \\text{Pois}(${lam})$ visitors today. Given $N$, each visitor independently makes a purchase with probability $${p}$, so $X \\mid N \\sim \\text{Bin}(N, ${p})$. Use Adam's Law (Tower Property) to compute $E[X]$.`,
        hint: 'First write $E[X \\mid N] = pN$, then take the expectation of both sides.',
        correctValue: ans,
        tolerance: 0.01,
        answerDisplay: fmt(ans, 3),
        solutionSteps: [
          `Inner expectation: $E[X \\mid N] = ${p} N$.`,
          `By Adam's Law (Tower Property): $E[X] = E[E[X \\mid N]] = ${p} E[N] = ${p} \\cdot ${lam} = ${fmt(ans, 3)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch9-adam-beta-bin',
    subskillId: 'ch9-adam',
    moduleId: 'ch9-condexp',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const a = rng.int(1, 4);
      const b = rng.int(1, 4);
      const n = rng.int(8, 20);
      const ans = (n * a) / (a + b);
      return buildNumeric({
        id: `ch9-adam-beta-bin-${seed}`,
        moduleId: 'ch9-condexp',
        subskillId: 'ch9-adam',
        templateId: 'ch9-adam-beta-bin',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Draw $P \\sim \\text{Beta}(${a}, ${b})$, then flip a coin with heads probability $P$ a total of $n = ${n}$ times ($X \\mid P \\sim \\text{Bin}(${n}, P)$). Find $E[X]$.`,
        hint: 'Condition on $P$: $E[X \\mid P] = nP$, then use $E[P] = \\frac{a}{a+b}$.',
        correctValue: ans,
        tolerance: 0.01,
        answerDisplay: fmt(ans, 3),
        solutionSteps: [
          `$E[X \\mid P] = ${n} P$.`,
          `$E[X] = E[${n}P] = ${n} \\cdot \\frac{${a}}{${a + b}} = ${fmt(ans, 3)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch9-eve-coin',
    subskillId: 'ch9-eve',
    moduleId: 'ch9-condexp',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const lam = rng.int(4, 10);
      const p = rng.pick([0.25, 0.4, 0.5, 0.6]);
      // N ~ Pois(lam), X|N ~ Bin(N, p) => E[Var(X|N)] = lam*p(1-p), Var(E[X|N]) = p^2*lam => total = lam*p!
      const ev = lam * p * (1 - p);
      const ve = p * p * lam;
      const ans = lam * p;
      return buildNumeric({
        id: `ch9-eve-coin-${seed}`,
        moduleId: 'ch9-condexp',
        subskillId: 'ch9-eve',
        templateId: 'ch9-eve-coin',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `Given $N \\sim \\text{Pois}(${lam})$ and $X \\mid N \\sim \\text{Bin}(N, ${p})$, apply **Eve's Law (Law of Total Variance)** to compute $\\text{Var}(X)$.`,
        hint: '$\\text{Var}(X) = E[\\text{Var}(X \\mid N)] + \\text{Var}(E[X \\mid N])$. Watch the two terms collapse beautifully!',
        correctValue: ans,
        tolerance: 0.01,
        answerDisplay: fmt(ans, 3),
        solutionSteps: [
          `Conditional variance: $\\text{Var}(X \\mid N) = N p(1-p) \\implies E[\\text{Var}(X \\mid N)] = ${lam}(${p})(${fmt(1 - p, 2)}) = ${fmt(ev, 3)}$.`,
          `Variance of conditional mean: $\\text{Var}(pN) = p^2 \\text{Var}(N) = (${p})^2(${lam}) = ${fmt(ve, 3)}$.`,
          `Sum: $${fmt(ev, 3)} + ${fmt(ve, 3)} = ${fmt(ans, 3)}$ (confirming $X \\sim \\text{Pois}(\\lambda p)$!).`,
        ],
      });
    },
  },
  {
    templateId: 'ch9-random-sum-var',
    subskillId: 'ch9-randomsum',
    moduleId: 'ch9-condexp',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const mN = rng.int(3, 8);
      const vN = rng.int(2, 6);
      const mX = rng.int(2, 5);
      const vX = rng.int(1, 5);
      const ans = mN * vX + vN * mX * mX;
      return buildNumeric({
        id: `ch9-random-sum-var-${seed}`,
        moduleId: 'ch9-condexp',
        subskillId: 'ch9-randomsum',
        templateId: 'ch9-random-sum-var',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `Let $S_N = X_1 + \\dots + X_N$ where $N$ is independent of the i.i.d. $X_i$. Suppose $E[N]=${mN},\\ \\text{Var}(N)=${vN},\\ E[X_1]=${mX},\\ \\text{Var}(X_1)=${vX}$. Compute $\\text{Var}(S_N)$.`,
        hint: 'Use Eve\'s Law: $E[N \\sigma_X^2] + \\text{Var}(N \\mu_X) = E[N]\\text{Var}(X_1) + \\text{Var}(N)(E[X_1])^2$.',
        correctValue: ans,
        tolerance: 0.02,
        answerDisplay: `${ans}`,
        solutionSteps: [
          `$E[\\text{Var}(S_N \\mid N)] = E[N \\cdot ${vX}] = ${mN} \\cdot ${vX} = ${mN * vX}$.`,
          `$\\text{Var}(E[S_N \\mid N]) = \\text{Var}(${mX} N) = ${mX}^2 \\cdot ${vN} = ${vN * mX * mX}$.`,
          `Total: $\\text{Var}(S_N) = ${mN * vX} + ${vN * mX * mX} = ${ans}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch9-taking-out-known',
    subskillId: 'ch9-predict',
    moduleId: 'ch9-condexp',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const k = rng.int(2, 5);
      const total = rng.int(6, 20);
      return buildNumeric({
        id: `ch9-taking-out-known-${seed}`,
        moduleId: 'ch9-condexp',
        subskillId: 'ch9-predict',
        templateId: 'ch9-taking-out-known',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Let $X_1, X_2, \\dots, X_{${k}}$ be i.i.d. random variables (with finite mean). Given that their sum is $S = X_1 + \\dots + X_{${k}} = ${total}$, compute $E[X_1 \\mid S = ${total}]$.`,
        hint: 'Use linearity and symmetry: $E[X_1 \\mid S] + \\dots + E[X_k \\mid S] = E[S \\mid S] = S$.',
        correctValue: total / k,
        tolerance: 0.01,
        answerDisplay: `${formatFraction(total, k)} \\approx ${fmt(total / k)}`,
        solutionSteps: [
          `By "taking out what is known," $E[X_1 + \\dots + X_{${k}} \\mid S = ${total}] = ${total}$.`,
          `By exchangeability/symmetry, every $E[X_i \\mid S = ${total}]$ is identical, so $E[X_1 \\mid S = ${total}] = ${formatFraction(total, k)} \\approx ${fmt(total / k)}$.`,
        ],
      });
    },
  },

  // =========================================================================
  // CHAPTER 10: LIMIT THEOREMS & POISSON PROCESSES
  // =========================================================================
  {
    templateId: 'ch10-markov-chebyshev',
    subskillId: 'ch10-ineq',
    moduleId: 'ch10-limits',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const useCheb = difficulty >= 2 && rng.next() < 0.65;
      if (useCheb) {
        const mu = rng.int(20, 60);
        const sigma = rng.int(2, 5);
        const k = rng.int(2, 4);
        const d = k * sigma;
        const ans = 1 / (k * k);
        return buildNumeric({
          id: `ch10-markov-chebyshev-${seed}`,
          moduleId: 'ch10-limits',
          subskillId: 'ch10-ineq',
          templateId: 'ch10-markov-chebyshev',
          difficulty,
          examTag: 'Midterm 2 style',
          prompt: `An unknown RV $X$ has mean $\\mu = ${mu}$ and SD $\\sigma = ${sigma}$. Using **Chebyshev's inequality**, find the upper bound on $P(|X - ${mu}| \\ge ${d})$.`,
          hint: 'Rewrite $d = k\\sigma$ to find $k$, then apply $P(|X - \\mu| \\ge k\\sigma) \\le 1/k^2$.',
          correctValue: ans,
          tolerance: 0.002,
          answerDisplay: `${formatFraction(1, k * k)} \\approx ${fmt(ans)}`,
          solutionSteps: [
            `Here $k = \\frac{${d}}{${sigma}} = ${k}$.`,
            `By Chebyshev's inequality, $P(|X - ${mu}| \\ge ${d}) \\le \\frac{1}{${k}^2} = ${formatFraction(1, k * k)} \\approx ${fmt(ans)}$.`,
          ],
        });
      }
      const mu = rng.int(5, 20);
      const mult = rng.int(2, 5);
      const a = mu * mult;
      const ans = 1 / mult;
      return buildNumeric({
        id: `ch10-markov-chebyshev-${seed}`,
        moduleId: 'ch10-limits',
        subskillId: 'ch10-ineq',
        templateId: 'ch10-markov-chebyshev',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Suppose $X \\ge 0$ is a non-negative RV with $E[X] = ${mu}$. Using **Markov's inequality**, find the upper bound on $P(X \\ge ${a})$.`,
        hint: 'Markov: $P(X \\ge a) \\le E[X] / a$ for $X \\ge 0, a > 0$.',
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: `${formatFraction(1, mult)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `By Markov's inequality, $P(X \\ge ${a}) \\le \\frac{E[X]}{${a}} = \\frac{${mu}}{${a}} = ${formatFraction(1, mult)} \\approx ${fmt(ans)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch10-clt-gamma',
    subskillId: 'ch10-clt',
    moduleId: 'ch10-limits',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      // Directly inspired by UC Berkeley Stat 134 Final Exam packet-size CLT problem!
      const n = rng.pick([64, 100, 144]);
      const r = 2;
      const lam = 1; // mean 2, var 2
      const meanSum = n * (r / lam);
      const varSum = n * (r / (lam * lam));
      const sdSum = Math.sqrt(varSum);
      const z = rng.pick([0.5, 1.0, 1.5, 2.0]);
      const threshold = Math.round(meanSum + z * sdSum);
      const zExact = (threshold - meanSum) / sdSum;
      const ans = 1 - stdNormalCdf(zExact);
      return buildNumeric({
        id: `ch10-clt-gamma-${seed}`,
        moduleId: 'ch10-limits',
        subskillId: 'ch10-clt',
        templateId: 'ch10-clt-gamma',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `A platform sends ${n} independent data packets, each sized $X_i \\sim \\text{Gamma}(2, 1)$ (mean $2$ MB, variance $2$ MB$^2$). Use the **Central Limit Theorem** to approximate $P(S_{${n}} > ${threshold})$.`,
        hint: `Compute $E[S_n] = ${meanSum}$ and $\\text{SD}(S_n) = \\sqrt{${varSum}} \\approx ${fmt(sdSum, 2)}$, then compute $1 - \\Phi((${threshold} - ${meanSum})/\\text{SD})$.`,
        correctValue: ans,
        tolerance: 0.008,
        formatNote: 'Supports 1 - Phi(z) or decimal',
        answerDisplay: `1 - \\Phi(${fmt(zExact, 3)}) \\approx ${fmt(ans)}`,
        solutionSteps: [
          `For $S_{${n}} = \\sum_{i=1}^{${n}} X_i$: $E[S_{${n}}] = ${n}(2) = ${meanSum}$ and $\\text{Var}(S_{${n}}) = ${n}(2) = ${varSum}$.`,
          `Standard deviation: $\\text{SD}(S_{${n}}) = \\sqrt{${varSum}} \\approx ${fmt(sdSum, 3)}$.`,
          `By the CLT: $P(S_{${n}} > ${threshold}) \\approx 1 - \\Phi\\!\\left(\\frac{${threshold} - ${meanSum}}{\\sqrt{${varSum}}}\\right) = 1 - \\Phi(${fmt(zExact, 3)}) \\approx ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch10-pp-waiting',
    subskillId: 'ch10-ppwait',
    moduleId: 'ch10-limits',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const lam = rng.int(2, 5);
      const k = rng.int(3, 6);
      const askVar = difficulty === 3;
      const ans = askVar ? k / (lam * lam) : k / lam;
      return buildNumeric({
        id: `ch10-pp-waiting-${seed}`,
        moduleId: 'ch10-limits',
        subskillId: 'ch10-ppwait',
        templateId: 'ch10-pp-waiting',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `Customers arrive at a cafe as a Poisson process of rate $\\lambda = ${lam}$ per hour. Let $T_{${k}}$ be the time (in hours) of the **${k}th arrival**. Compute ${askVar ? `$\\text{Var}(T_{${k}})$` : `$E[T_{${k}}]$`}.`,
        hint: `In a Poisson process of rate $\\lambda$, the $k$-th arrival time satisfies $T_k \\sim \\text{Gamma}(k, \\lambda)$.`,
        correctValue: ans,
        tolerance: 0.005,
        answerDisplay: askVar
          ? `${formatFraction(k, lam * lam)} \\approx ${fmt(ans)}`
          : `${formatFraction(k, lam)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `Because inter-arrival times are i.i.d. $\\text{Exp}(${lam})$, $T_{${k}} \\sim \\text{Gamma}(${k}, ${lam})$.`,
          askVar
            ? `$\\text{Var}(T_{${k}}) = \\frac{${k}}{${lam}^2} = ${formatFraction(k, lam * lam)} \\approx ${fmt(ans)}$ hr$^2$.`
            : `$E[T_{${k}}] = \\frac{${k}}{${lam}} = ${formatFraction(k, lam)} \\approx ${fmt(ans)}$ hours.`,
        ],
      });
    },
  },
  {
    templateId: 'ch10-pp-cond-order',
    subskillId: 'ch10-ppthin',
    moduleId: 'ch10-limits',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      // Directly inspired by UC Berkeley Stat 134 Final Exam: P(N_s = j | T_k = t)
      const k = rng.int(4, 6);
      const t = rng.pick([4, 5, 10]);
      const s = rng.int(1, t - 1);
      const j = rng.int(1, k - 2);
      const p = s / t;
      const ans = binomialPmf(j, k - 1, p);
      return buildNumeric({
        id: `ch10-pp-cond-order-${seed}`,
        moduleId: 'ch10-limits',
        subskillId: 'ch10-ppthin',
        templateId: 'ch10-pp-cond-order',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `In a Poisson process of rate $\\lambda = 3$/hr, let $T_{${k}}$ be the ${k}th arrival time and $N_{${s}}$ be the number of arrivals in $(0, ${s})$. Compute **$P(N_{${s}} = ${j} \\mid T_{${k}} = ${t})$**.`,
        hint: `Given $T_k = t$, the first **$k - 1$** arrival times behave like order statistics of $k - 1$ i.i.d. $\\text{Unif}(0, t)$ points! (And $\\lambda$ cancels completely!)`,
        correctValue: ans,
        tolerance: 0.003,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `Conditioned on $T_{${k}} = ${t}$, one arrival is pinned at time ${t}, and the earlier $k - 1 = ${k - 1}$ arrivals are uniformly scattered over $(0, ${t})$.`,
          `Therefore $N_{${s}} \\mid (T_{${k}} = ${t}) \\sim \\text{Bin}\\left(${k - 1},\\ \\frac{${s}}{${t}}\\right)$ — notice $\\lambda = 3$ drops out!`,
          `$P(N_{${s}} = ${j} \\mid T_{${k}} = ${t}) = \\binom{${k - 1}}{${j}}\\left(${fmt(p, 3)}\\right)^{${j}}\\left(${fmt(1 - p, 3)}\\right)^{${k - 1 - j}} = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },

  // =========================================================================
  // CHAPTER 11: MARKOV CHAINS (BONUS APPENDIX)
  // =========================================================================
  {
    templateId: 'ch11-two-step',
    subskillId: 'ch11-step',
    moduleId: 'ch11-markov',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const a = rng.pick([0.2, 0.3, 0.4, 0.5]);
      const b = rng.pick([0.2, 0.4, 0.5, 0.6]);
      // P = [[1-a, a], [b, 1-b]]
      const p11_2 = (1 - a) * (1 - a) + a * b;
      return buildNumeric({
        id: `ch11-two-step-${seed}`,
        moduleId: 'ch11-markov',
        subskillId: 'ch11-step',
        templateId: 'ch11-two-step',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `A 2-state Markov chain has transitions $P(1 \\to 2) = ${a}$ and $P(2 \\to 1) = ${b}$ (so $P(1 \\to 1) = ${fmt(1 - a, 1)}$ and $P(2 \\to 2) = ${fmt(1 - b, 1)}$). Starting in state 1, find **$P(X_2 = 1 \\mid X_0 = 1)$**.`,
        hint: 'Sum the two paths: $1 \\to 1 \\to 1$ and $1 \\to 2 \\to 1$.',
        correctValue: p11_2,
        tolerance: 0.002,
        answerDisplay: fmt(p11_2, 4),
        solutionSteps: [
          `Path $1 \\to 1 \\to 1$: $(${fmt(1 - a, 1)})^2 = ${fmt((1 - a) * (1 - a), 4)}$.`,
          `Path $1 \\to 2 \\to 1$: $(${a})(${b}) = ${fmt(a * b, 4)}$.`,
          `Total: $(P^2)_{11} = ${fmt(p11_2, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch11-stationary',
    subskillId: 'ch11-stat',
    moduleId: 'ch11-markov',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const a = rng.pick([0.2, 0.3, 0.4, 0.5]);
      const b = rng.pick([0.1, 0.2, 0.3, 0.6]);
      const pi1 = b / (a + b);
      return buildNumeric({
        id: `ch11-stationary-${seed}`,
        moduleId: 'ch11-markov',
        subskillId: 'ch11-stat',
        templateId: 'ch11-stationary',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `In a 2-state Markov chain, $P(1 \\to 2) = ${a}$ and $P(2 \\to 1) = ${b}$. Find the stationary probability $\\pi_1$ (the long-run fraction of time spent in state 1).`,
        hint: 'Use detailed balance: $\\pi_1 \\cdot P(1 \\to 2) = \\pi_2 \\cdot P(2 \\to 1)$ with $\\pi_1 + \\pi_2 = 1$.',
        correctValue: pi1,
        tolerance: 0.003,
        answerDisplay: fmt(pi1, 4),
        solutionSteps: [
          `Balance flow across the cut: $\\pi_1 (${a}) = (1 - \\pi_1)(${b})$.`,
          `Solve: $\\pi_1 = \\frac{${b}}{${fmt(a + b, 2)}} = ${fmt(pi1, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch11-classify',
    subskillId: 'ch11-class',
    moduleId: 'ch11-markov',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      return buildMcq(
        {
          id: `ch11-classify-${seed}`,
          moduleId: 'ch11-markov',
          subskillId: 'ch11-class',
          templateId: 'ch11-classify',
          difficulty,
          examTag: 'Stat 110 core',
          prompt: `A simple random walk bounces deterministically between state 1 and state 2 ($P(1 \\to 2) = 1$, $P(2 \\to 1) = 1$). How is this Markov chain classified?`,
          hint: 'Check: can you reach every state from every other? What are the return times to state 1?',
          answerDisplay: 'Irreducible, recurrent, with period 2.',
          solutionSteps: [
            'From 1 you reach 2 and back, so it is **irreducible** and (being finite) **recurrent**.',
            'Returns to state 1 only happen at even steps $2, 4, 6, \\dots$, so the **period is 2** (periodic).',
          ],
        },
        rng,
        'Irreducible, recurrent, with period 2.',
        [
          'Irreducible, recurrent, and aperiodic.',
          'Reducible with two absorbing states.',
          'Irreducible, transient, with period 2.',
        ]
      );
    },
  },
];
