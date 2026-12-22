import type { ModuleLecture } from '../../types';

export const LECTURES_CH4_TO_6: Record<string, ModuleLecture> = {
  'ch4-expectation': {
    moduleId: 'ch4-expectation',
    estimatedMinutes: 40,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 4 (Stat 110 Lectures 10–13). Linearity + Indicator Variables is arguably the single highest-yield problem-solving weapon in UC Berkeley Stat 134.',
    keyTakeaways: [
      'Linearity $E[\\sum a_i X_i + b] = \\sum a_i E[X_i] + b$ works ALWAYS — zero independence needed!',
      'Fundamental bridge: $I_A \\in \\{0, 1\\} \\implies E[I_A] = P(A)$ and $I_A^2 = I_A$.',
      'LOTUS lets you compute $E[g(X)]$ directly from the PMF of $X$ without finding the distribution of $g(X)$.',
      'Independent Poissons add rates, and conditioning a Poisson sum yields a Binomial!',
    ],
    blocks: [
      { type: 'h2', text: '1. Expectation, linearity, and the power of indicators' },
      {
        type: 'p',
        text: 'The expected value $E[X] = \\sum_x x\\, P(X = x)$ is the probability-weighted average (the physical center of mass of the PMF). It obeys **linearity** unconditionally — even if $X_1, \\dots, X_n$ are wildly dependent:',
      },
      { type: 'math', tex: 'E\\!\\left[\\sum_{i=1}^n a_i X_i + b\\right] = \\sum_{i=1}^n a_i E[X_i] + b' },
      {
        type: 'p',
        text: 'Why is that true? Because expectation is literally a sum over sample outcomes $\\omega \\in S$: $\\sum_{\\omega} (X(\\omega) + Y(\\omega))P(\\omega) = \\sum_{\\omega} X(\\omega)P(\\omega) + \\sum_{\\omega} Y(\\omega)P(\\omega)$ — dependence between $X$ and $Y$ never even enters the proof!',
      },
      {
        type: 'p',
        text: 'Now define the **indicator random variable** $I_A = 1$ if event $A$ occurs and $0$ otherwise. Then $E[I_A] = 1\\cdot P(A) + 0\\cdot P(A^c) = P(A)$ (Blitzstein’s **fundamental bridge**). Whenever a Stat 134 problem asks for the expected *count* of anything, rewrite the count as $X = I_1 + I_2 + \\dots + I_m$ and sum the individual probabilities.',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: three classic indicator problems in 2 lines each',
        body: [
          '**(a) Hat matches:** $n$ people grab random hats. Let $I_i = 1$ if person $i$ matches ($E[I_i] = 1/n$). Even though the indicators are dependent, $E[\\text{matches}] = n \\cdot (1/n) = 1$ for *every* $n \\ge 1$!',
          '**(b) Empty bins:** Drop $n$ balls uniformly into $m$ bins. Let $I_j = 1$ if bin $j$ stays empty. All $n$ balls miss bin $j$ with prob $\\left(\\frac{m-1}{m}\\right)^n$, so $E[\\text{empty}] = m\\left(\\frac{m-1}{m}\\right)^n$.',
          '**(c) Adjacent color switches:** Shuffle $r$ red and $b$ blue books ($n = r+b$) on a shelf. There are $n - 1$ adjacent pairs. For any pair $(i, i+1)$, the probability the colors differ is $\\frac{2rb}{n(n-1)}$. Hence $E[\\text{switches}] = (n-1)\\cdot\\frac{2rb}{n(n-1)} = \\frac{2rb}{n}$!',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: Coupon Collector derivation',
        body: [
          'Each cereal box holds one of $n$ distinct stickers uniformly at random. Let $T$ be the total boxes needed to collect all $n$.',
          'Break $T$ into stages: $T = T_1 + T_2 + \\dots + T_n$, where $T_j$ is the extra boxes bought to move from $j-1$ unique stickers to $j$ unique stickers.',
          '$T_1 = 1$ always (your first box is guaranteed new). Once you own $j - 1$ stickers, $n - j + 1$ stickers remain unseen, so each box succeeds with probability $p_j = \\frac{n - j + 1}{n}$. Thus $T_j \\sim \\text{FS}(p_j)$ with mean $1/p_j = \\frac{n}{n - j + 1}$.',
          'Summing by linearity yields $E[T] = n\\left(1 + \\frac{1}{2} + \\cdots + \\frac{1}{n}\\right) = n H_n \\approx n(\\ln n + 0.577)$.',
        ],
      },
      { type: 'h2', text: '2. LOTUS, variance, and scaling rules' },
      {
        type: 'p',
        text: 'To compute $E[g(X)]$, **LOTUS** (Law of the Unconscious Statistician) avoids finding the distribution of $g(X)$ altogether: $E[g(X)] = \\sum_x g(x) P(X = x)$. Never fall for $E[g(X)] = g(E[X])$ unless $g$ is linear! For example, $E[X^2] \\ge (E[X])^2$ always, and the gap is precisely the **variance**:',
      },
      {
        type: 'math',
        tex: '\\text{Var}(X) = E[(X - \\mu)^2] = E[X^2] - (E[X])^2, \\qquad \\text{SD}(X) = \\sqrt{\\text{Var}(X)}',
      },
      {
        type: 'p',
        text: 'Adding a constant $c$ shifts the whole distribution without changing spread ($\\text{Var}(X + c) = \\text{Var}(X)$), while scaling by $a$ multiplies spread by $a^2$ ($\\text{Var}(aX) = a^2\\text{Var}(X)$). For **independent** $X$ and $Y$, variances ADD even when you subtract: $\\text{Var}(aX - bY + c) = a^2\\text{Var}(X) + b^2\\text{Var}(Y)$.',
      },
      {
        type: 'p',
        text: '**Why is $\\text{Var}(\\text{HGeom}) < \\text{Var}(\\text{Bin})$?** Without replacement, drawing a white ball slightly lowers the probability the next draw is white — so the indicator variables are *negatively* correlated! That shrinks the Binomial variance $np(1-p)$ by the finite population correction factor $\\frac{N - n}{N - 1}$ while keeping the mean $np$ identical.',
      },
      { type: 'h2', text: '3. The Poisson distribution and rare-event paradigm' },
      {
        type: 'p',
        text: 'Consider $X \\sim \\text{Bin}(n, p)$ as $n \\to \\infty$ and $p \\to 0$ with the average rate $\\lambda = np$ held fixed. Writing $p = \\lambda / n$ and taking the limit gives the **Poisson PMF** (try watching this happen in the Interactive Lab tab!):',
      },
      {
        type: 'math',
        tex: 'P(X = k) = \\frac{e^{-\\lambda} \\lambda^k}{k!}, \\qquad k = 0, 1, 2, \\dots',
      },
      {
        type: 'p',
        text: 'Both the mean and variance equal $\\lambda$. Two properties power dozens of Stat 134 final problems:',
      },
      {
        type: 'callout',
        variant: 'theorem',
        title: 'Poisson additivity, conditioning, and thinning',
        body: [
          '1. **Additivity:** Independent $X \\sim \\text{Pois}(\\lambda_1)$ and $Y \\sim \\text{Pois}(\\lambda_2)$ satisfy $X + Y \\sim \\text{Pois}(\\lambda_1 + \\lambda_2)$.',
          '2. **Binomial conditioning:** Given $X + Y = n$, the conditional distribution of $X$ is $\\text{Bin}\\!\\left(n, \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}\\right)$.',
          '3. **Thinning (splitting):** If $N \\sim \\text{Pois}(\\mu)$ letters are independently routed into $k$ bins with equal probability $1/k$, then the bin counts $N_1, \\dots, N_k$ are **independent** $\\text{Pois}(\\mu/k)$! Thus $E[\\text{empty bins}] = k\\, P(N_1 = 0) = k e^{-\\mu/k}$ — a classic Berkeley Stat 134 final exam result!',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 3: LOTUS + Taylor series on Poisson',
        body: [
          'Let $X \\sim \\text{Pois}(\\lambda)$. Compute $E[2^X]$.',
          'By LOTUS: $E[2^X] = \\sum_{k=0}^\\infty 2^k \\frac{e^{-\\lambda}\\lambda^k}{k!} = e^{-\\lambda} \\sum_{k=0}^\\infty \\frac{(2\\lambda)^k}{k!} = e^{-\\lambda} e^{2\\lambda} = e^{\\lambda}$.',
          'Notice how recognizing $e^x = \\sum_{k=0}^\\infty x^k/k!$ evaluates the infinite sum in one line — this exact trick returns in Chapter 6 to derive MGFs!',
        ],
      },
    ],
  },

  'ch5-continuous': {
    moduleId: 'ch5-continuous',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 5 (Stat 110 Lectures 14–16). Notice how Pitman uses the exact same rate convention for Exponential and $\\Phi(z)$ for Normal.',
    keyTakeaways: [
      'A PDF $f(x)$ measures probability per unit length — it CAN exceed $1$; only its integral equals a probability.',
      'For continuous RVs, $P(X = c) = 0$, so $P(a < X < b) = P(a \\le X \\le b) = F(b) - F(a)$.',
      'Exponential is the ONLY continuous memoryless distribution; minimum of independent Exps adds the rates.',
      'In $\\mathcal{N}(\\mu, \\sigma^2)$, the second argument is VARIANCE — always divide by $\\sigma$ when standardizing!',
    ],
    blocks: [
      { type: 'h2', text: '1. From discrete bars to continuous densities (PDF & CDF)' },
      {
        type: 'p',
        text: 'When a measurement can land anywhere in an interval (wait time, height, angle), assigning positive probability to each individual real number is impossible — uncountably many positives would sum to $\\infty$. Instead, probability is stored as **area under a PDF curve** $f(x) \\ge 0$ satisfying $\\int_{-\\infty}^\\infty f(x)\\,dx = 1$:',
      },
      {
        type: 'math',
        tex: 'P(a \\le X \\le b) = \\int_a^b f(x)\\,dx = F(b) - F(a), \\qquad f(x) = F\'(x)',
      },
      {
        type: 'p',
        text: 'Because the area of a single vertical line is $0$, $P(X = c) = 0$ for any constant $c$. Note that $f(x)$ itself can easily exceed $1$ (for instance, $\\text{Unif}(0, 0.2)$ has height $f(x) = 5$ so that $0.2 \\times 5 = 1$). Continuous expectation and LOTUS simply replace sums with integrals: $E[g(X)] = \\int_{-\\infty}^\\infty g(x) f(x)\\,dx$. The **median** $m$ solves $F(m) = 1/2$.',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: heavy-tailed Pareto density (Berkeley Midterm 2 style)',
        body: [
          'Let $Z$ have PDF $f(z) = \\frac{1}{z^2}$ for $z \\ge 1$ ($0$ otherwise).',
          '(a) Validity check: $\\int_1^\\infty z^{-2}\\,dz = [-z^{-1}]_1^\\infty = 1$. Valid!',
          '(b) CDF & survival: $F(z) = 1 - \\frac{1}{z}$, so $P(Z > z) = \\frac{1}{z}$ for $z \\ge 1$. Median solves $1/m = 1/2 \\implies m = 2$.',
          '(c) Watch the mean: $E[Z] = \\int_1^\\infty z \\cdot \\frac{1}{z^2}\\,dz = \\int_1^\\infty \\frac{1}{z}\\,dz = \\infty$! Heavy tails can have a perfectly finite median yet an infinite mean.',
        ],
      },
      { type: 'h2', text: '2. Uniform and Exponential (memorylessness & competing clocks)' },
      {
        type: 'p',
        text: 'A $\\text{Unif}(a, b)$ variable puts flat density $\\frac{1}{b-a}$ on $(a, b)$, with mean $\\frac{a+b}{2}$ and variance $\\frac{(b-a)^2}{12}$. The **Exponential** $\\text{Exp}(\\lambda)$ (rate $\\lambda > 0$) models continuous waiting time for the first Poisson arrival:',
      },
      {
        type: 'math',
        tex: 'f(x) = \\lambda e^{-\\lambda x}, \\quad P(X > x) = e^{-\\lambda x} \\ (x > 0), \\quad E[X] = \\frac{1}{\\lambda}, \\quad \\text{Var}(X) = \\frac{1}{\\lambda^2}',
      },
      {
        type: 'p',
        text: '**Proof of memorylessness:** For $s, t > 0$, $P(X > s + t \\mid X > s) = \\frac{P(X > s + t)}{P(X > s)} = \\frac{e^{-\\lambda(s+t)}}{e^{-\\lambda s}} = e^{-\\lambda t} = P(X > t)$. Having already waited $s$ minutes does not make the bus any more "due"! (Use the Interactive Lab tab to slice an Exp PDF and verify this visually.)',
      },
      {
        type: 'p',
        text: '**Competing exponentials:** Suppose two independent lightbulbs fail at times $T_1 \\sim \\text{Exp}(\\lambda_1)$ and $T_2 \\sim \\text{Exp}(\\lambda_2)$. Then $P(\\min(T_1, T_2) > t) = P(T_1 > t)P(T_2 > t) = e^{-(\\lambda_1+\\lambda_2)t}$, so $\\min(T_1, T_2) \\sim \\text{Exp}(\\lambda_1 + \\lambda_2)$. And integrating over $t_1 < t_2$ proves $P(T_1 < T_2) = \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}$ (independent of when the failure happens!).',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Rate vs scale warning',
        body: [
          'Both **Stat 110** and **Berkeley Stat 134 (Pitman)** parameterize $\\text{Exp}(\\lambda)$ by **rate** $\\lambda$ (mean $1/\\lambda$). Outside references (and Python `scipy.stats.expon`) often use **scale** $\\beta = 1/\\lambda$. Always check the PDF formula when in doubt.',
        ],
      },
      { type: 'h2', text: '3. Normal distribution, $\\Phi(z)$, and continuity correction' },
      {
        type: 'p',
        text: 'The standard Normal $Z \\sim \\mathcal{N}(0, 1)$ has symmetric bell PDF $\\phi(z) = \\frac{1}{\\sqrt{2\\pi}} e^{-z^2/2}$ and CDF $\\Phi(z) = P(Z \\le z)$. Symmetry gives $\\Phi(-z) = 1 - \\Phi(z)$ and $P(|Z| \\le z) = 2\\Phi(z) - 1$.',
      },
      {
        type: 'p',
        text: 'Any general Normal $X \\sim \\mathcal{N}(\\mu, \\sigma^2)$ is simply $X = \\mu + \\sigma Z$, so standardize by subtracting $\\mu$ and dividing by **SD** $\\sigma$: $P(a < X < b) = \\Phi\\!\\left(\\frac{b-\\mu}{\\sigma}\\right) - \\Phi\\!\\left(\\frac{a-\\mu}{\\sigma}\\right)$. Independent Normals stay Normal when added or subtracted: $X - Y \\sim \\mathcal{N}(\\mu_1 - \\mu_2,\\ \\sigma_1^2 + \\sigma_2^2)$ (variances still add!).',
      },
      {
        type: 'p',
        text: '**Continuity correction:** When approximating an integer-valued Binomial $X \\sim \\text{Bin}(n, p)$ with a continuous Normal $Y \\sim \\mathcal{N}(np, npq)$, each integer $k$ corresponds to the bar $[k - 0.5, k + 0.5]$. So to include both endpoints of $a \\le X \\le b$, evaluate $P(a - 0.5 < Y < b + 0.5)$.',
      },
      { type: 'h2', text: '4. Universality of the Uniform' },
      {
        type: 'p',
        text: 'If $F$ is a continuous strictly increasing CDF and $U \\sim \\text{Unif}(0, 1)$, then $X = F^{-1}(U)$ has CDF $F$: $P(F^{-1}(U) \\le x) = P(U \\le F(x)) = F(x)$. Conversely, plugging $X$ into its own CDF gives $F(X) \\sim \\text{Unif}(0, 1)$. For example, $-\\ln(U)/\\lambda \\sim \\text{Exp}(\\lambda)$ — that is literally how our Interactive Lab simulates exponential waiting times!',
      },
    ],
  },

  'ch6-mgf': {
    moduleId: 'ch6-mgf',
    estimatedMinutes: 30,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 6 (Stat 110 Lectures 17–18). Stat 134 Midterm 2 regularly uses MGFs to identify sums or extract variance cleanly.',
    keyTakeaways: [
      'The MGF $M_X(t) = E[e^{tX}]$ encodes every moment via $M^{(k)}(0) = E[X^k]$ (when finite around $t = 0$).',
      'Watch the $k!$ in Taylor expansions: if $M(t) = 1 + at + bt^2 + \\dots$, then $E[X^2] = 2b$, NOT $b$!',
      'Uniqueness: matching MGFs on ANY open interval containing $0$ guarantees identical distributions.',
      'Independent sums multiply MGFs: $M_{X+Y}(t) = M_X(t)M_Y(t)$; affine shifts transform as $M_{aX+b}(t) = e^{bt}M_X(at)$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Why MGFs work: packaging all moments into one function' },
      {
        type: 'p',
        text: 'The **moment generating function (MGF)** of $X$ is $M_X(t) = E[e^{tX}]$, provided this expectation is finite on some open interval $(-\\epsilon, \\epsilon)$ around $t = 0$. Expanding $e^{tX}$ as a Maclaurin series and taking expectation term-by-term shows why it is named so literally:',
      },
      {
        type: 'math',
        tex: 'M_X(t) = E\\!\\left[1 + tX + \\frac{t^2 X^2}{2!} + \\frac{t^3 X^3}{3!} + \\cdots\\right] = 1 + E[X]t + \\frac{E[X^2]}{2!}t^2 + \\frac{E[X^3]}{3!}t^3 + \\cdots',
      },
      {
        type: 'p',
        text: 'Differentiating $k$ times and setting $t = 0$ isolates the $k$-th moment: $M_X^{(k)}(0) = E[X^k]$. (And $M_X(0) = 1$ always gives an instant sanity check!) Also note **skewness** $\\frac{E[(X-\\mu)^3]}{\\sigma^3}$ (asymmetry) and **kurtosis** $\\frac{E[(X-\\mu)^4]}{\\sigma^4} - 3$ (tail heaviness relative to Normal).',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: deriving the Exponential MGF (and its valid domain!)',
        body: [
          'For $X \\sim \\text{Exp}(\\lambda)$: $M_X(t) = \\int_0^\\infty e^{tx} \\lambda e^{-\\lambda x}\\,dx = \\lambda \\int_0^\\infty e^{-(\\lambda - t)x}\\,dx$.',
          'This integral converges **if and only if $t < \\lambda$**, evaluating to $M_X(t) = \\frac{\\lambda}{\\lambda - t} = \\frac{1}{1 - t/\\lambda}$.',
          'Expand using the geometric series: $1 + \\frac{t}{\\lambda} + \\frac{t^2}{\\lambda^2} + \\dots$. Reading off coefficients gives $E[X] = 1/\\lambda$, and $\\frac{E[X^2]}{2!} = \\frac{1}{\\lambda^2} \\implies E[X^2] = \\frac{2}{\\lambda^2}$, so $\\text{Var}(X) = \\frac{2}{\\lambda^2} - \\frac{1}{\\lambda^2} = \\frac{1}{\\lambda^2}$!',
        ],
      },
      { type: 'h2', text: '2. Core MGF properties and standard table' },
      {
        type: 'table',
        headers: ['Distribution', 'MGF $M_X(t)$', 'Valid domain'],
        rows: [
          ['$\\text{Bern}(p)$', '$1 - p + pe^t$', 'all $t$'],
          ['$\\text{Bin}(n, p)$', '$(1 - p + pe^t)^n$', 'all $t$'],
          ['$\\text{Pois}(\\lambda)$', '$\\exp(\\lambda(e^t - 1))$', 'all $t$'],
          ['$\\text{Exp}(\\lambda)$', '$\\frac{\\lambda}{\\lambda - t}$', '$t < \\lambda$'],
          ['$\\text{Gamma}(r, \\lambda)$', '$\\left(\\frac{\\lambda}{\\lambda - t}\\right)^r$', '$t < \\lambda$'],
          ['$\\mathcal{N}(\\mu, \\sigma^2)$', '$\\exp\\left(\\mu t + \\frac{1}{2}\\sigma^2 t^2\\right)$', 'all $t$'],
        ],
      },
      {
        type: 'p',
        text: 'Two algebraic rules make MGFs vastly faster than convolution integrals:',
      },
      {
        type: 'math',
        tex: 'M_{aX+b}(t) = e^{bt} M_X(at), \\qquad X \\perp Y \\implies M_{X+Y}(t) = M_X(t) M_Y(t)',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: proving reproducibility in one line each',
        body: [
          '**Gamma sums (same rate $\\lambda$):** If $X \\sim \\text{Gamma}(a, \\lambda)$ and $Y \\sim \\text{Gamma}(b, \\lambda)$ are independent, $M_{X+Y}(t) = \\left(\\frac{\\lambda}{\\lambda-t}\\right)^a \\left(\\frac{\\lambda}{\\lambda-t}\\right)^b = \\left(\\frac{\\lambda}{\\lambda-t}\\right)^{a+b}$. By uniqueness, $X + Y \\sim \\text{Gamma}(a+b, \\lambda)$!',
          '**Normal scaling:** If $Z \\sim \\mathcal{N}(0,1)$, then $M_Z(t) = e^{t^2/2}$. For $X = \\mu + \\sigma Z$, $M_X(t) = e^{\\mu t} M_Z(\\sigma t) = e^{\\mu t + \\sigma^2 t^2/2}$. Watch the $\\frac{1}{2}$ in front of $\\sigma^2 t^2$: if an exam shows $e^{3t + 8t^2}$, then $\\mu = 3$ and $\\sigma^2 = 16$ (NOT $8$)!',
        ],
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Not every RV has an MGF!',
        body: [
          'Heavy-tailed variables like the Pareto ($f(z) = 1/z^2$) and Cauchy have infinite MGF for all $t > 0$. Also watch for past Berkeley Midterm 2 problems defining a custom transform (such as $E[Z^t] = E[e^{t\\ln Z}]$) — compute it directly with LOTUS integration over the exact support.',
        ],
      },
    ],
  },
};
