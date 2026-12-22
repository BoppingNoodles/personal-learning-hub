import type { ModuleLecture } from '../../types';

export const LECTURES_PART_1: Record<string, ModuleLecture> = {
  'ch1-counting': {
    moduleId: 'ch1-counting',
    estimatedMinutes: 25,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 1 (Lectures 1–3). Focus on the 2x2 sampling table and never skip checking whether outcomes are actually equally likely.',
    keyTakeaways: [
      'Naive probability (# favorable / # total) only works when every outcome in the sample space is equally likely.',
      'Before computing any count, ask two questions: does order matter, and is replacement allowed?',
      'Always check the complement: "at least one" is usually 1 minus "none".',
      'Inclusion-exclusion fixes double-counting when events overlap.',
    ],
    blocks: [
      { type: 'h2', text: 'Sample spaces and the naive definition' },
      {
        type: 'p',
        text: 'Probability starts with a **sample space** $S$ (the set of all possible outcomes) and **events** (subsets of $S$). When $S$ is finite and every outcome is equally likely, the naive definition computes $P(A) = |A| / |S|$. Stat 134 loves catching students who accidentally apply naive probability to non-equally-likely summaries (like the sum of two dice instead of the 36 ordered pairs).',
      },
      { type: 'h2', text: 'The 2x2 sampling table' },
      {
        type: 'p',
        text: 'Almost every counting problem on Midterm 1 is choosing $k$ objects from $n$ distinct options. Memorize the four cells by intuition, not just formulas:',
      },
      {
        type: 'table',
        headers: ['Order vs replacement', 'With replacement', 'Without replacement'],
        rows: [
          ['Ordered', '$n^k$ (each slot has $n$ choices)', '$\\frac{n!}{(n-k)!}$ (falling factorial)'],
          ['Unordered', '$\\binom{n+k-1}{k}$ (stars and bars)', '$\\binom{n}{k}$ (binomial coefficient)'],
        ],
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Stat 110 vs Stat 134 tip: overcounting checks',
        body: [
          'Blitzstein calls $\\binom{n+k-1}{k}$ **Bose-Einstein** counting. Pitman frames the same idea with partitions and **stars and bars** ($k$ stars, $n-1$ dividers).',
          'Sanity check: when calculating a probability, you may treat objects as ordered OR unordered — just be consistent in BOTH numerator and denominator!',
        ],
      },
      { type: 'h2', text: 'Axioms, complements, and inclusion-exclusion' },
      {
        type: 'p',
        text: 'Kolmogorov’s axioms only require three rules: $P(\\emptyset) = 0$, $P(S) = 1$, and countable additivity for **disjoint** events $P(\\bigcup A_i) = \\sum P(A_i)$. From those follow the complement rule $P(A^c) = 1 - P(A)$, monotonicity, and **inclusion-exclusion**:',
      },
      { type: 'math', tex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)' },
      {
        type: 'p',
        text: 'For three or more events, add singles, subtract pairs, add triples, and keep alternating signs. That immediately yields the famous **matching (derangement)** probability when $n$ people grab hats uniformly at random:',
      },
      {
        type: 'math',
        tex: 'P(\\text{at least one match}) = 1 - \\frac{1}{2!} + \\frac{1}{3!} - \\cdots + \\frac{(-1)^{n-1}}{n!} \\xrightarrow{n\\to\\infty} 1 - \\frac{1}{e} \\approx 0.6321',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked check: Fréchet (Bonferroni) bound',
        body: [
          'Suppose $P(A) = 0.7$ and $P(B) = 0.6$, with no independence assumption. What is the minimum possible value of $P(A \\cap B)$?',
          'Since $P(A \\cup B) \\le 1$, rearrangement gives $P(A \\cap B) = P(A) + P(B) - P(A \\cup B) \\ge 0.7 + 0.6 - 1 = 0.3$.',
        ],
      },
    ],
  },

  'ch2-condprob': {
    moduleId: 'ch2-condprob',
    estimatedMinutes: 30,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 2 (Lectures 4–6). The slogan "conditioning is the soul of statistics" shows up in literally every Stat 134 exam.',
    keyTakeaways: [
      'Conditioning on $B$ shrinks the universe to $B$ and renormalizes all probabilities by $P(B)$.',
      'Law of Total Probability (LTP) breaks a hard event into easier cases across a partition.',
      'Bayes rule simply flips $P(B|A)$ into $P(A|B)$; never forget the prior (base rate)!',
      'Disjoint events with positive probability are maximally dependent, never independent.',
    ],
    blocks: [
      { type: 'h2', text: 'Shrinking the sample space' },
      {
        type: 'p',
        text: 'When you learn event $B$ occurred (assuming $P(B) > 0$), outcomes outside $B$ are ruled out and everything inside $B$ is scaled up so the new total probability is $1$:',
      },
      { type: 'math', tex: 'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} \\iff P(A \\cap B) = P(B)P(A \\mid B)' },
      {
        type: 'p',
        text: 'Chaining that multiplication rule gives $P(A_1 \\cap A_2 \\cap A_3) = P(A_1)P(A_2|A_1)P(A_3|A_1, A_2)$, the workhorse for sequential draws without replacement.',
      },
      { type: 'h2', text: 'Law of Total Probability and Bayes rule' },
      {
        type: 'p',
        text: 'If $A_1, \\dots, A_k$ partition $S$ (mutually exclusive and cover all of $S$), then we compute $P(B)$ by averaging over the cases, and flip the conditioning using **Bayes rule**:',
      },
      {
        type: 'math',
        tex: 'P(B) = \\sum_{i=1}^k P(A_i)P(B \\mid A_i), \\qquad P(A_j \\mid B) = \\frac{P(A_j)P(B \\mid A_j)}{\\sum_i P(A_i)P(B \\mid A_i)}',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Classic Berkeley Stat 134 Midterm 1: the random coin',
        body: [
          'Coin 1 has $P(H) = p_1$ and Coin 2 has $P(H) = p_2$. Pick one uniformly and flip twice. Let $Y$ be the number of heads.',
          'Step 1 (LTP): $P(Y = 1) = \\frac{1}{2}\\cdot 2p_1(1-p_1) + \\frac{1}{2}\\cdot 2p_2(1-p_2)$.',
          'Step 2 (Bayes): $P(\\text{Coin 1} \\mid Y = 1) = \\frac{p_1(1-p_1)}{p_1(1-p_1) + p_2(1-p_2)}$. Notice common constants ($\\frac{1}{2}$ and $\\binom{2}{1}$) cancel right out!',
        ],
      },
      { type: 'h2', text: 'Independence vs disjointness' },
      {
        type: 'p',
        text: 'Two events are **independent** when $P(A \\cap B) = P(A)P(B)$ (knowing $B$ gives zero information about $A$). For three events, **pairwise** independence does NOT imply **mutual** independence: you must also verify $P(A \\cap B \\cap C) = P(A)P(B)P(C)$.',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Frequent confusion: the Prosecutor Fallacy',
        body: [
          'Never equate $P(A \\mid B)$ with $P(B \\mid A)$! A test with 99% sensitivity ($P(+ \\mid D) = 0.99$) can still give a mostly-false positive when the disease prevalence $P(D)$ is tiny (try the Bayes area square in the Interactive Lab tab).',
        ],
      },
    ],
  },

  'ch3-discrete': {
    moduleId: 'ch3-discrete',
    estimatedMinutes: 25,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 3 (Lectures 7–9). Memorize the "story" behind every distribution — it beats blind algebra on exams.',
    keyTakeaways: [
      'A random variable $X$ is a function from sample outcomes to real numbers; its PMF sums to 1.',
      'The CDF $F(x) = P(X \\le x)$ is right-continuous and inclusive on the right.',
      'Binomial samples WITH replacement (independent trials); Hypergeometric samples WITHOUT replacement.',
      'Watch the #1 Stat 110 vs Stat 134 trap: Geometric counts failures in 110, total trials in Pitman!',
    ],
    blocks: [
      { type: 'h2', text: 'PMF and CDF mechanics' },
      {
        type: 'p',
        text: 'A discrete random variable $X$ assigns probabilities $p_X(x) = P(X = x)$ that are non-negative and sum to $1$. Its **CDF** $F_X(x) = P(X \\le x)$ steps upward at each possible value. Because the inequality is $\\le$:',
      },
      { type: 'math', tex: 'P(a < X \\le b) = F(b) - F(a), \\qquad P(X = c) = F(c) - F(c^-), \\qquad P(X \\ge c) = 1 - F(c - 1)' },
      { type: 'h2', text: 'The core discrete families' },
      {
        type: 'table',
        headers: ['Distribution', 'Story', 'PMF'],
        rows: [
          ['$\\text{Bin}(n, p)$', 'Successes in $n$ independent trials', '$\\binom{n}{k} p^k (1-p)^{n-k}$'],
          ['$\\text{HGeom}(w, b, n)$', 'White balls in $n$ draws without replacement', '$\\frac{\\binom{w}{k}\\binom{b}{n-k}}{\\binom{w+b}{n}}$'],
          ['$\\text{Geom}(p)$ (110)', 'Failures before the 1st success ($k \\ge 0$)', '$(1-p)^k p$'],
          ['$\\text{FS}(p)$ / $\\text{Geom}_1(p)$', 'Total trials until 1st success ($k \\ge 1$)', '$(1-p)^{k-1} p$'],
          ['$\\text{NBin}(r, p)$ (110)', 'Failures before $r$-th success ($k \\ge 0$)', '$\\binom{k+r-1}{r-1} p^r (1-p)^k$'],
        ],
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Critical Stat 110 vs Pitman/Stat 134 trap: Geometric shift!',
        body: [
          'In **Stat 110** (Blitzstein & Hwang), $\\text{Geom}(p)$ starts at $0$ (failures before the 1st success) with mean $\\frac{1-p}{p}$, and total trials is called **First Success** $\\text{FS}(p)$ with mean $\\frac{1}{p}$.',
          'In **Stat 134** (Pitman), $\\text{Geometric}(p)$ starts at $1$ (total trials including the 1st success) with mean $\\frac{1}{p}$! The same $+1$ per success shift applies to Negative Binomial. Both have identical variance.',
        ],
      },
      { type: 'h2', text: 'Independence of random variables' },
      {
        type: 'p',
        text: 'Discrete RVs $X$ and $Y$ are independent when $P(X=x, Y=y) = P(X=x)P(Y=y)$ for ALL pairs $(x, y)$. That also implies $g(X)$ and $h(Y)$ are independent for any functions $g, h$, which makes minimum/maximum problems clean: $P(\\min(X,Y) \\ge k) = P(X \\ge k)P(Y \\ge k)$.',
      },
    ],
  },

  'ch4-expectation': {
    moduleId: 'ch4-expectation',
    estimatedMinutes: 30,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 4 (Lectures 10–13). Linearity + Indicator Variables is arguably the single highest-yield tool in UC Berkeley Stat 134.',
    keyTakeaways: [
      'Linearity of expectation $E[X + Y] = E[X] + E[Y]$ holds ALWAYS — even when $X$ and $Y$ are heavily dependent!',
      'Fundamental bridge: for an indicator $I_A$, $E[I_A] = P(A)$. Break counts into sums of indicators.',
      'For independent RVs, variances add even when subtracting: $\\text{Var}(aX - bY + c) = a^2\\text{Var}(X) + b^2\\text{Var}(Y)$.',
      'Independent Poissons sum to a Poisson, and splitting a Poisson sum yields a Binomial!',
    ],
    blocks: [
      { type: 'h2', text: 'Linearity and indicator variables' },
      {
        type: 'p',
        text: 'Expected value $E[X] = \\sum_x x P(X=x)$ is the center of mass of a distribution. Its superpower is **linearity**: for any constants $a, b$ and ANY random variables $X_1, \\dots, X_n$ (dependent or not!):',
      },
      { type: 'math', tex: 'E\\!\\left[\\sum_{i=1}^n a_i X_i + b\\right] = \\sum_{i=1}^n a_i E[X_i] + b' },
      {
        type: 'p',
        text: 'Combined with **indicator random variables** ($I_A = 1$ if $A$ occurs, $0$ otherwise, so $E[I_A] = P(A)$), you can compute expectations of terrifyingly coupled counts — hat matches, empty bins, color switches, fixed points — in two lines.',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Classic example: Coupon Collector',
        body: [
          'Suppose there are $n$ equally likely sticker types. How many boxes do you expect to buy to collect all $n$?',
          'Split the wait into stages $T = T_1 + T_2 + \\dots + T_n$, where $T_j$ is the extra boxes needed to get the $j$-th new type. Since you still have $n - j + 1$ unseen types, $T_j \\sim \\text{FS}\\!\\left(\\frac{n-j+1}{n}\\right)$ with mean $\\frac{n}{n-j+1}$.',
          'Summing gives $E[T] = n\\left(1 + \\frac{1}{2} + \\cdots + \\frac{1}{n}\\right) = n H_n$.',
        ],
      },
      { type: 'h2', text: 'LOTUS and variance' },
      {
        type: 'p',
        text: 'To find $E[g(X)]$, you do NOT need the distribution of $g(X)$. **LOTUS** (Law of the Unconscious Statistician) says $E[g(X)] = \\sum_x g(x) P(X=x)$. Variance measures spread via $\\text{Var}(X) = E[X^2] - (E[X])^2$. Watch out for **Jensen / convexity**: $E[X^2] \\ge (E[X])^2$, never equate $E[g(X)]$ with $g(E[X])$ unless $g$ is linear!',
      },
      { type: 'h2', text: 'The Poisson paradigm' },
      {
        type: 'p',
        text: 'When you run $n$ large, nearly independent trials each with tiny success probability $p$, the count of successes is well approximated by $\\text{Pois}(\\lambda)$ with $\\lambda = np$. Its PMF is $P(X = k) = e^{-\\lambda}\\lambda^k / k!$, and both its mean and variance equal $\\lambda$.',
      },
      {
        type: 'callout',
        variant: 'theorem',
        title: 'Two magic Poisson facts for Stat 134 finals',
        body: [
          '1. **Additivity:** If $X \\sim \\text{Pois}(\\lambda_1)$ and $Y \\sim \\text{Pois}(\\lambda_2)$ are independent, then $X + Y \\sim \\text{Pois}(\\lambda_1 + \\lambda_2)$.',
          '2. **Binomial conditioning:** Given $X + Y = n$, the conditional distribution is $X \\mid (X + Y = n) \\sim \\text{Bin}\\!\\left(n, \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}\\right)$.',
        ],
      },
    ],
  },

  'ch5-continuous': {
    moduleId: 'ch5-continuous',
    estimatedMinutes: 25,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 5 (Lectures 14–16). Notice how Pitman uses the same rate convention for Exponential and $\\Phi(z)$ for Normal.',
    keyTakeaways: [
      'A PDF $f(x)$ is a density, not a probability (it can exceed 1!); only integrals give probabilities.',
      'For any continuous RV, $P(X = c) = 0$, so $<$ and $\\le$ give identical probabilities.',
      'The Exponential is the ONLY continuous memoryless distribution: $P(X > s + t \\mid X > s) = P(X > t)$.',
      'Standardize $\\mathcal{N}(\\mu, \\sigma^2)$ by dividing by SD $\\sigma = \\sqrt{\\sigma^2}$, NOT by the variance!',
    ],
    blocks: [
      { type: 'h2', text: 'PDFs, CDFs, and medians' },
      {
        type: 'p',
        text: 'A continuous RV has a non-negative density $f(x)$ integrating to $1$, with CDF $F(x) = \\int_{-\\infty}^x f(t)\\,dt$ and $f(x) = F\'(x)$ wherever smooth. The **median** $m$ solves $F(m) = 1/2$. For heavy-tailed densities like Pareto $f(z) = \\alpha / z^{\\alpha + 1}$ ($z \\ge 1$), always check whether $\\int z f(z)\\,dz$ converges before claiming a finite mean!',
      },
      { type: 'h2', text: 'Exponential and competing risks' },
      {
        type: 'p',
        text: 'An $\\text{Exp}(\\lambda)$ waiting time (rate $\\lambda$) has PDF $\\lambda e^{-\\lambda x}$ for $x > 0$, tail $P(X > x) = e^{-\\lambda x}$, mean $1/\\lambda$, and variance $1/\\lambda^2$. If $T_1 \\sim \\text{Exp}(\\lambda_1)$ and $T_2 \\sim \\text{Exp}(\\lambda_2)$ are independent:',
      },
      {
        type: 'math',
        tex: '\\min(T_1, T_2) \\sim \\text{Exp}(\\lambda_1 + \\lambda_2), \\qquad P(T_1 < T_2) = \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Rate vs scale warning',
        body: [
          'Both **Stat 110** and **Berkeley Stat 134 (Pitman)** parameterize Exponential by **rate** $\\lambda$ (mean $1/\\lambda$). Some outside websites and Python `scipy.stats.expon` use **scale** $\\beta = 1/\\lambda$. Always check which one a problem states!',
        ],
      },
      { type: 'h2', text: 'Normal standardization and continuity correction' },
      {
        type: 'p',
        text: 'If $X \\sim \\mathcal{N}(\\mu, \\sigma^2)$, then $Z = (X - \\mu)/\\sigma \\sim \\mathcal{N}(0, 1)$, so $P(a < X < b) = \\Phi\\!\\left(\\frac{b-\\mu}{\\sigma}\\right) - \\Phi\\!\\left(\\frac{a-\\mu}{\\sigma}\\right)$. Symmetry gives $\\Phi(-z) = 1 - \\Phi(z)$. When approximating a discrete integer count like $\\text{Bin}(n, p)$ with a Normal curve, widen the endpoints by $0.5$ (**continuity correction**): $P(a \\le X \\le b) \\approx P(a - 0.5 < Y < b + 0.5)$.',
      },
      { type: 'h2', text: 'Universality of the Uniform' },
      {
        type: 'p',
        text: 'For any continuous RV with strictly increasing CDF $F$: plugging $X$ into its own CDF yields $F(X) \\sim \\text{Unif}(0, 1)$, and conversely $F^{-1}(U)$ has CDF $F$ when $U \\sim \\text{Unif}(0, 1)$. That is how computers simulate every continuous distribution from a single random number generator!',
      },
    ],
  },

  'ch6-mgf': {
    moduleId: 'ch6-mgf',
    estimatedMinutes: 20,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 6 (Lectures 17–18). Stat 134 Midterm 2 almost always includes one MGF recognition or transformation problem.',
    keyTakeaways: [
      'The MGF $M_X(t) = E[e^{tX}]$ generates moments via derivatives at $t = 0$: $M^{(k)}(0) = E[X^k]$.',
      'In a Taylor series $1 + at + bt^2 + \\dots$, $E[X^2] = 2b$ (never forget the $k!$ denominator!).',
      'Uniqueness: if $M_X(t) = M_Y(t)$ on an open interval around $0$, then $X$ and $Y$ have the same distribution.',
      'For independent $X, Y$, $M_{X+Y}(t) = M_X(t)M_Y(t)$ turns convolution into simple multiplication.',
    ],
    blocks: [
      { type: 'h2', text: 'Definition and extracting moments' },
      {
        type: 'p',
        text: 'Provided the expectation is finite in an open neighborhood of $t = 0$, the **moment generating function (MGF)** is:',
      },
      {
        type: 'math',
        tex: 'M_X(t) = E[e^{tX}] = 1 + E[X]t + \\frac{E[X^2]}{2!}t^2 + \\frac{E[X^3]}{3!}t^3 + \\cdots',
      },
      {
        type: 'p',
        text: 'You can either differentiate $k$ times and plug in $t = 0$, OR expand $M_X(t)$ as a power series and multiply the $t^k$ coefficient by $k!$.',
      },
      { type: 'h2', text: 'Two properties that save pages of calculus' },
      {
        type: 'ul',
        items: [
          '**Affine scaling:** $M_{aX + b}(t) = e^{bt} M_X(at)$.',
          '**Independent sums:** If $X \\perp Y$, then $M_{X+Y}(t) = M_X(t) M_Y(t)$.',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Why independent Normals, Poissons, and Gammas stay in-family',
        body: [
          'Poisson: $e^{\\lambda_1(e^t-1)} e^{\\lambda_2(e^t-1)} = e^{(\\lambda_1+\\lambda_2)(e^t-1)} \\implies \\text{Pois}(\\lambda_1 + \\lambda_2)$.',
          'Gamma (same rate $\\lambda$): $\\left(\\frac{\\lambda}{\\lambda-t}\\right)^a \\left(\\frac{\\lambda}{\\lambda-t}\\right)^b = \\left(\\frac{\\lambda}{\\lambda-t}\\right)^{a+b} \\implies \\text{Gamma}(a + b, \\lambda)$.',
          'Normal: $e^{\\mu_1 t + \\sigma_1^2 t^2/2} e^{\\mu_2 t + \\sigma_2^2 t^2/2} = e^{(\\mu_1+\\mu_2)t + (\\sigma_1^2+\\sigma_2^2)t^2/2} \\implies \\mathcal{N}(\\mu_1+\\mu_2, \\sigma_1^2+\\sigma_2^2)$.',
        ],
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Stat 134 Midterm 2 twist: custom transforms & support',
        body: [
          'Past Berkeley Midterm 2 exams sometimes define a custom MGF-like function (e.g., $E[Z^t] = E[e^{t\\ln Z}]$) or ask for the valid domain of $t$ (for $\\text{Exp}(\\lambda)$, $M(t) = \\frac{\\lambda}{\\lambda - t}$ ONLY converges for $t < \\lambda$!).',
        ],
      },
    ],
  },
};
