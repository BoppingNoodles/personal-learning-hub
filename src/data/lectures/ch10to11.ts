import type { ModuleLecture } from '../../types';

export const LECTURES_CH10_TO_11: Record<string, ModuleLecture> = {
  'ch10-limits': {
    moduleId: 'ch10-limits',
    estimatedMinutes: 40,
    stat110LectureNote: 'Combines Blitzstein & Hwang Ch 10 (Inequalities, LLN, CLT — Lectures 29–31) and Ch 13 (Poisson Processes — Lectures 33–34), both heavily tested on UC Berkeley Stat 134 Finals.',
    keyTakeaways: [
      'Markov bounds tails of non-negative RVs using only the mean; Chebyshev uses variance for two-sided bounds.',
      'Central Limit Theorem: $S_n \\approx \\mathcal{N}(n\\mu, n\\sigma^2)$ and $\\bar{X}_n \\approx \\mathcal{N}(\\mu, \\sigma^2/n)$ for large $n$.',
      'In a rate-$\\lambda$ Poisson process: $N_t \\sim \\text{Pois}(\\lambda t)$, gaps $\\sim \\text{Exp}(\\lambda)$, $T_k \\sim \\text{Gamma}(k, \\lambda)$.',
      'Conditioned on $N_t = n$ (or $T_k = t$), earlier arrivals are i.i.d. $\\text{Unif}(0, t)$ order statistics — $\\lambda$ cancels completely!',
    ],
    blocks: [
      { type: 'h2', text: '1. Markov and Chebyshev inequalities' },
      {
        type: 'p',
        text: 'When you do not know a distribution’s formula (only its mean or variance), these distribution-free bounds give guaranteed worst-case ceilings on tail probabilities:',
      },
      {
        type: 'math',
        tex: '\\text{Markov } (X \\ge 0, a > 0):\\ P(X \\ge a) \\le \\frac{E[X]}{a} \\qquad \\text{Chebyshev}:\\ P(|X - \\mu| \\ge c) \\le \\frac{\\text{Var}(X)}{c^2}',
      },
      {
        type: 'p',
        text: '**Proof in two lines:** For Markov, $a I_{\\{X \\ge a\\}} \\le X$ everywhere (check both $X < a$ and $X \\ge a$); take expectations of both sides and divide by $a$. For Chebyshev, apply Markov to the non-negative RV $(X - \\mu)^2$ with threshold $c^2$! Setting $c = k\\sigma$ yields the familiar $P(|X - \\mu| \\ge k\\sigma) \\le 1/k^2$. (Notice Chebyshev is often *loose* — e.g. for $k=2$, Chebyshev guarantees $\\le 0.25$ while a Normal gives $\\approx 0.0455$.)',
      },
      { type: 'h2', text: '2. Law of Large Numbers (LLN) and Central Limit Theorem (CLT)' },
      {
        type: 'p',
        text: 'Let $X_1, X_2, \\dots$ be i.i.d. with finite mean $\\mu$ and finite variance $\\sigma^2$. Let $S_n = X_1 + \\dots + X_n$ and $\\bar{X}_n = S_n / n$. Notice $E[\\bar{X}_n] = \\mu$ and $\\text{Var}(\\bar{X}_n) = \\sigma^2 / n \\to 0$. Plugging into Chebyshev proves the **Weak Law of Large Numbers**: for any $\\epsilon > 0$, $P(|\\bar{X}_n - \\mu| \\ge \\epsilon) \\le \\frac{\\sigma^2}{n\\epsilon^2} \\to 0$.',
      },
      {
        type: 'p',
        text: 'The **Central Limit Theorem (CLT)** zooms in on the shrinking fluctuations by multiplying by $\\sqrt{n}$: regardless of whether $X_i$ is skewed, discrete, or bizarre (check the Exponential-sums Lab!), the standardized sum converges in distribution to $\\mathcal{N}(0, 1)$:',
      },
      {
        type: 'math',
        tex: '\\frac{S_n - n\\mu}{\\sigma\\sqrt{n}} = \\frac{\\bar{X}_n - \\mu}{\\sigma / \\sqrt{n}} \\xrightarrow{d} \\mathcal{N}(0, 1)',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: UC Berkeley Stat 134 Final — Gamma packet sums',
        body: [
          '100 independent packets each have size $X_i \\sim \\text{Gamma}(2, 1)$ (mean $2$ MB, variance $2$ MB$^2$). Estimate $P(S_{100} > 210)$.',
          'Step 1: $E[S_{100}] = 100 \\cdot 2 = 200$, $\\text{Var}(S_{100}) = 100 \\cdot 2 = 200$, so $\\text{SD}(S_{100}) = \\sqrt{200} = 10\\sqrt{2} \\approx 14.142$.',
          'Step 2: By CLT, $P(S_{100} > 210) \\approx P\\!\\left(Z > \\frac{210 - 200}{14.142}\\right) = 1 - \\Phi(0.707) \\approx 0.240$.',
          '(Because Gamma is continuous, do NOT apply a 0.5 continuity correction — only use continuity correction for integer-valued discrete sums like Binomial or Poisson!)',
        ],
      },
      { type: 'h2', text: '3. Poisson processes and arrival-time duality' },
      {
        type: 'p',
        text: 'A **Poisson process** of rate $\\lambda > 0$ counts random events arriving over $[0, \\infty)$ such that (1) counts in disjoint intervals are **independent**, and (2) the count $N_t$ in any interval of length $t$ follows $\\text{Pois}(\\lambda t)$.',
      },
      {
        type: 'p',
        text: 'Let $T_1, T_2, \\dots$ be the arrival times, and $X_k = T_k - T_{k-1}$ be the **inter-arrival gaps**. Because $P(T_1 > t) = P(N_t = 0) = e^{-\\lambda t}$, the first gap is $\\text{Exp}(\\lambda)$. By independent stationary increments, the gaps $X_1, X_2, \\dots$ are **i.i.d. $\\text{Exp}(\\lambda)$**, so the $k$-th arrival time satisfies:',
      },
      {
        type: 'math',
        tex: 'T_k = X_1 + \\cdots + X_k \\sim \\text{Gamma}(k, \\lambda), \\qquad \\{N_t \\ge k\\} \\iff \\{T_k \\le t\\}',
      },
      {
        type: 'callout',
        variant: 'theorem',
        title: 'Superposition, thinning, and Uniform order statistics (Final Exam staple!)',
        body: [
          '1. **Superposition (merging):** Combining two independent Poisson processes of rates $\\lambda_1, \\lambda_2$ creates a Poisson process of rate $\\lambda_1 + \\lambda_2$. Each event independently came from process 1 with probability $\\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}$.',
          '2. **Thinning (splitting):** Keep each arrival independently with probability $p$ (discard with $1 - p$). Kept events form $\\text{PP}(\\lambda p)$, discarded form $\\text{PP}(\\lambda(1-p))$, and the two streams are **independent**!',
          '3. **Conditional Uniform property:** Given $N_t = n$, the $n$ arrival times in $(0, t)$ behave like order statistics of $n$ i.i.d. $\\text{Unif}(0, t)$ points, so $N_s \\mid (N_t = n) \\sim \\text{Bin}(n, s/t)$ for $0 < s < t$.',
          '4. **Conditioned on $T_k = t$:** One arrival is pinned at $t$, and the earlier **$k - 1$** arrivals behave like order statistics of $k - 1$ i.i.d. $\\text{Unif}(0, t)$ points — so **$N_s \\mid (T_k = t) \\sim \\text{Bin}(k - 1,\\ s/t)$**! Notice $\\lambda$ vanishes entirely.',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: UC Berkeley Stat 134 Final — conditioned on $T_4 = 5$',
        body: [
          'Customers arrive as $\\text{PP}(\\lambda = 3$/hr). Given the 4th customer arrives at $T_4 = 5$ hours, find $P(N_2 = 2 \\mid T_4 = 5)$.',
          'The first $k - 1 = 3$ arrivals are uniformly and independently placed across $(0, 5)$. Each has probability $p = 2/5 = 0.4$ of landing inside $(0, 2)$.',
          'Hence $N_2 \\mid (T_4 = 5) \\sim \\text{Bin}(3, 0.4)$, giving $\\binom{3}{2}(0.4)^2(0.6)^1 = 3(0.16)(0.6) = 0.288$.',
        ],
      },
    ],
  },

  'ch11-markov': {
    moduleId: 'ch11-markov',
    estimatedMinutes: 25,
    stat110LectureNote: 'Optional bonus module pairing with Blitzstein & Hwang Ch 11 (Stat 110 Lectures 32–33). Great head start if your Spring Stat 134 section introduces Markov chains or if you take Stat 150 next.',
    keyTakeaways: [
      'Markov property: given the present state $X_n$, the future $X_{n+1}$ is conditionally independent of the past.',
      'The $m$-step transition probability $P(X_{n+m}=j \\mid X_n=i)$ is entry $(i, j)$ of matrix power $P^m$.',
      'Stationary distribution $\\pi$ satisfies $\\pi P = \\pi$ and $\\sum_i \\pi_i = 1$.',
      'Irreducible + aperiodic finite chains converge to $\\pi$ regardless of starting state.',
    ],
    blocks: [
      { type: 'h2', text: '1. Transition matrices and Chapman–Kolmogorov' },
      {
        type: 'p',
        text: 'A discrete-time **Markov chain** moves across states $\\{1, 2, \\dots, M\\}$ with one-step probabilities $P_{ij} = P(X_{n+1} = j \\mid X_n = i)$. Because the chain must go *somewhere* from state $i$, every row of the transition matrix $P$ sums to $1$.',
      },
      {
        type: 'p',
        text: 'By conditioning on the intermediate state $X_1$ (Law of Total Probability + Markov property), the 2-step probability is $\\sum_k P_{ik} P_{kj} = (P^2)_{ij}$. By induction, the $m$-step transition matrix is literally $P^m$!',
      },
      { type: 'h2', text: '2. Stationary distributions and detailed balance' },
      {
        type: 'p',
        text: 'A probability row vector $\\pi$ is **stationary** if starting from $\\pi$ keeps the distribution identical after one step: $\\pi P = \\pi$ (equivalently, $\\pi_j = \\sum_i \\pi_i P_{ij}$). An even faster sufficient condition is **detailed balance** (reversibility): $\\pi_i P_{ij} = \\pi_j P_{ji}$ for every pair $(i, j)$ — flow from $i$ to $j$ balances flow from $j$ to $i$.',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example: general 2-state Markov chain',
        body: [
          'Suppose $P = \\begin{pmatrix} 1-a & a \\\\ b & 1-b \\end{pmatrix}$ with $0 < a, b < 1$.',
          'Detailed balance gives $\\pi_1 a = \\pi_2 b = (1 - \\pi_1) b$. Solving yields $\\pi_1 = \\frac{b}{a+b}$ and $\\pi_2 = \\frac{a}{a+b}$.',
          'Intuition check: if $a$ is tiny (sticky state 1) and $b$ is large (leaves state 2 quickly), then $\\pi_1$ is close to $1$! Test this live in the Interactive Lab tab.',
        ],
      },
      { type: 'h2', text: '3. Classifying states & the convergence theorem' },
      {
        type: 'ul',
        items: [
          '**Irreducible:** every state can reach every other state in some finite number of steps.',
          '**Recurrent vs transient:** a state is recurrent if returning to it happens with probability $1$ (so you visit infinitely often); transient states are eventually left forever. Every finite irreducible chain is automatically recurrent.',
          '**Period:** $\\gcd\\{n \\ge 1 : (P^n)_{ii} > 0\\}$. Period $1$ means **aperiodic** (a self-loop $P_{ii} > 0$ guarantees aperiodicity!).',
        ],
      },
      {
        type: 'p',
        text: 'By the **Fundamental Theorem of Markov Chains**, if a finite chain is irreducible and aperiodic, it has a *unique* stationary distribution $\\pi$, and $\\lim_{n\\to\\infty} P(X_n = j \\mid X_0 = i) = \\pi_j$ — the chain completely forgets where it started!',
      },
    ],
  },
};
