import type { ModuleLecture } from '../../types';

export const LECTURES_PART_2: Record<string, ModuleLecture> = {
  'ch7-joint': {
    moduleId: 'ch7-joint',
    estimatedMinutes: 30,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 7 (Lectures 19–22). Always draw the 2D support region before setting up double-integral limits!',
    keyTakeaways: [
      'Marginalizing sums (discrete) or integrates (continuous) out the other variable.',
      'For continuous RVs, always sketch the support first — triangular limits like $0 < x < y < 1$ are everywhere on Stat 134 exams.',
      'Independence implies zero covariance, NOT the reverse (except for Bivariate Normal!).',
      'Multinomial category counts are negatively correlated: $\\text{Cov}(N_i, N_j) = -n p_i p_j$.',
    ],
    blocks: [
      { type: 'h2', text: 'Joint, marginal, and conditional distributions' },
      {
        type: 'p',
        text: 'For discrete $(X, Y)$, arrange probabilities in a table; row sums give the marginal PMF of $X$, column sums give $Y$, and dividing a row by its sum yields $P(Y = y \\mid X = x)$. For continuous $(X, Y)$, integrate:',
      },
      {
        type: 'math',
        tex: 'f_X(x) = \\int_{-\\infty}^\\infty f(x, y)\\,dy, \\qquad f_{Y \\mid X}(y \\mid x) = \\frac{f(x, y)}{f_X(x)}',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Independence shortcut (factorization)',
        body: [
          '$X$ and $Y$ are independent iff the joint PDF factors as $g(x)h(y)$ **on a rectangular (product) support**! A constant density on a triangle ($0 < x < y < 1$) is NOT independent because knowing $X = 0.8$ restricts $Y$ to $(0.8, 1)$.',
        ],
      },
      { type: 'h2', text: 'Covariance and correlation' },
      {
        type: 'p',
        text: 'Covariance measures linear co-movement: $\\text{Cov}(X, Y) = E[XY] - E[X]E[Y]$. Correlation rescales it to $[-1, 1]$: $\\rho = \\text{Cov}(X, Y) / (\\sigma_X \\sigma_Y)$. Remember bilinearity:',
      },
      {
        type: 'math',
        tex: '\\text{Var}(X \\pm Y) = \\text{Var}(X) + \\text{Var}(Y) \\pm 2\\,\\text{Cov}(X, Y)',
      },
      {
        type: 'p',
        text: 'Classic counterexample proving $\\text{Cov}(X, Y) = 0 \\not\\Rightarrow X \\perp Y$: take $X \\sim \\text{Unif}(-1, 1)$ and $Y = X^2$. By symmetry $E[X] = E[X^3] = 0$, so covariance vanishes even though $Y$ is completely determined by $X$.',
      },
      { type: 'h2', text: 'Bivariate Normal and Multinomial' },
      {
        type: 'p',
        text: 'When $(X, Y)$ is **Bivariate Normal** with correlation $\\rho$, the conditional distribution is remarkably clean (and linear in $x$):',
      },
      {
        type: 'math',
        tex: 'Y \\mid (X = x) \\sim \\mathcal{N}\\!\\left(\\mu_Y + \\rho\\frac{\\sigma_Y}{\\sigma_X}(x - \\mu_X),\\ \\sigma_Y^2(1 - \\rho^2)\\right)',
      },
      {
        type: 'p',
        text: 'And for Multinomial counts $(N_1, \\dots, N_k) \\sim \\text{Mult}(n; p_1, \\dots, p_k)$, distinct categories compete for the same $n$ trials, giving $\\text{Cov}(N_i, N_j) = -n p_i p_j$ for $i \\ne j$.',
      },
    ],
  },

  'ch8-transforms': {
    moduleId: 'ch8-transforms',
    estimatedMinutes: 30,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 8 (Lectures 23–25). The Gamma–Beta–Order-Statistics triangle is one of the coolest ideas in probability and a Berkeley favorite.',
    keyTakeaways: [
      'For strictly monotone $Y = g(X)$, the Jacobian formula multiplies by $|dx/dy|$ — and always update the support of $y$!',
      '$\\text{Gamma}(r, \\lambda)$ is the sum of $r$ i.i.d. $\\text{Exp}(\\lambda)$ waiting times (shape first, rate second).',
      'Beta is the conjugate prior for Binomial: $\\text{Beta}(a, b)$ + $k$ heads, $n-k$ tails $\\to \\text{Beta}(a+k, b+n-k)$.',
      'For $n$ i.i.d. $\\text{Unif}(0,1)$, $U_{(k)} \\sim \\text{Beta}(k, n-k+1)$, and $U_{(j)}/U_{(k)} \\sim \\text{Beta}(j, k-j)$.',
    ],
    blocks: [
      { type: 'h2', text: 'Change of variables (1D and 2D)' },
      {
        type: 'p',
        text: 'If $Y = g(X)$ is strictly monotone and differentiable, write $x = g^{-1}(y)$ and preserve tiny probability strips $f_Y(y)|dy| = f_X(x)|dx|$:',
      },
      { type: 'math', tex: 'f_Y(y) = f_X(g^{-1}(y)) \\left|\\frac{dx}{dy}\\right|' },
      {
        type: 'p',
        text: 'When $g$ is NOT one-to-one (like $Y = X^2$), use the **CDF method** instead: $F_Y(y) = P(-\\sqrt{y} \\le X \\le \\sqrt{y})$ and differentiate with respect to $y$. In 2D (such as polar coordinates $x=r\\cos\\theta, y=r\\sin\\theta$), multiply by the absolute Jacobian determinant $|\\det J| = r$.',
      },
      { type: 'h2', text: 'Gamma and Beta families' },
      {
        type: 'p',
        text: 'The **Gamma** density (shape $r > 0$, rate $\\lambda > 0$) has PDF $\\frac{\\lambda^r}{\\Gamma(r)} x^{r-1} e^{-\\lambda x}$ on $x > 0$, mean $r/\\lambda$, and variance $r/\\lambda^2$. Its **Beta** sibling lives on $(0, 1)$ with PDF $\\frac{\\Gamma(a+b)}{\\Gamma(a)\\Gamma(b)} x^{a-1}(1-x)^{b-1}$ and mean $\\frac{a}{a+b}$.',
      },
      {
        type: 'callout',
        variant: 'theorem',
        title: 'Beta-Gamma bank-post office connection',
        body: [
          'If $X \\sim \\text{Gamma}(a, \\lambda)$ and $Y \\sim \\text{Gamma}(b, \\lambda)$ are independent (same rate $\\lambda$), then $T = X + Y \\sim \\text{Gamma}(a+b, \\lambda)$ and $W = \\frac{X}{X+Y} \\sim \\text{Beta}(a, b)$ — and remarkably, $T$ and $W$ are **independent**!',
        ],
      },
      { type: 'h2', text: 'Order statistics of Uniforms' },
      {
        type: 'p',
        text: 'Sort $n$ i.i.d. $\\text{Unif}(0, 1)$ points as $U_{(1)} < U_{(2)} < \\dots < U_{(n)}$. To land $U_{(k)}$ inside $(u, u+du)$, choose $k-1$ points below $u$, $1$ inside $du$, and $n-k$ above $u$:',
      },
      {
        type: 'math',
        tex: 'f_{U_{(k)}}(u) = \\frac{n!}{(k-1)!(n-k)!} u^{k-1}(1-u)^{n-k} \\implies U_{(k)} \\sim \\text{Beta}(k,\\ n - k + 1)',
      },
      {
        type: 'p',
        text: 'So $E[U_{(k)}] = \\frac{k}{n+1}$ (the $n$ points cut $(0,1)$ into $n+1$ equal average pieces). And on past Stat 134 finals: given $U_{(k)} = t$, the first $k-1$ points are i.i.d. $\\text{Unif}(0, t)$, which immediately proves $U_{(j)} / U_{(k)} \\sim \\text{Beta}(j, k - j)$ for $j < k$!',
      },
    ],
  },

  'ch9-condexp': {
    moduleId: 'ch9-condexp',
    estimatedMinutes: 25,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 9 (Lectures 26–28). Master the distinction between the number $E[Y|X=x]$ and the random variable $E[Y|X]$.',
    keyTakeaways: [
      '$E[Y \\mid X]$ is a random variable (a function of $X$), NOT a single number.',
      'Adam’s Law (Tower Property): $E[E[Y \\mid X]] = E[Y]$.',
      'Eve’s Law (Law of Total Variance): $\\text{Var}(Y) = E[\\text{Var}(Y \\mid X)] + \\text{Var}(E[Y \\mid X])$.',
      'Random sums: $E[S_N] = E[N]E[X_1]$ and $\\text{Var}(S_N) = E[N]\\text{Var}(X_1) + \\text{Var}(N)(E[X_1])^2$.',
    ],
    blocks: [
      { type: 'h2', text: 'Conditional expectation as a random variable' },
      {
        type: 'p',
        text: 'Compute the ordinary expectation $g(x) = E[Y \\mid X = x]$ as a function of $x$, then plug the random variable $X$ back in to get $E[Y \\mid X] = g(X)$. Because $X$ is "known" inside the conditioning bar, you can pull functions of $X$ right out: $E[h(X)Y \\mid X] = h(X) E[Y \\mid X]$.',
      },
      { type: 'h2', text: 'Adam’s Law and Eve’s Law' },
      {
        type: 'math',
        tex: '\\text{Adam (Tower): } E[Y] = E[E[Y \\mid X]]',
      },
      {
        type: 'math',
        tex: '\\text{Eve (Total Var): } \\text{Var}(Y) = E[\\text{Var}(Y \\mid X)] + \\text{Var}(E[Y \\mid X])',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Stat 110 vs Stat 134 naming',
        body: [
          'Blitzstein & Hwang call them **Adam’s Law** and **Eve’s Law** ("EV + VE" spells Eve!). In Berkeley Stat 134 (Pitman), expect the formal names **Tower Property / Law of Iterated Expectation** and **Law of Total Variance**. Same formulas, different nicknames.',
        ],
      },
      { type: 'h2', text: 'Compound (random) sums and symmetry' },
      {
        type: 'p',
        text: 'Suppose $N$ customers arrive, each spending an i.i.d. amount $X_i$ independent of $N$, and $S_N = \\sum_{i=1}^N X_i$. Condition on $N$: $E[S_N \\mid N] = N\\mu_X$ and $\\text{Var}(S_N \\mid N) = N\\sigma_X^2$. Applying Adam and Eve immediately yields:',
      },
      {
        type: 'math',
        tex: 'E[S_N] = \\mu_N \\mu_X, \\qquad \\text{Var}(S_N) = \\mu_N \\sigma_X^2 + \\sigma_N^2 \\mu_X^2',
      },
      {
        type: 'p',
        text: 'And remember the elegance of symmetry: if $X_1, \\dots, X_k$ are i.i.d. and $S = X_1 + \\cdots + X_k$, then $E[X_1 \\mid S] = S / k$ with zero integration!',
      },
    ],
  },

  'ch10-limits': {
    moduleId: 'ch10-limits',
    estimatedMinutes: 30,
    stat110LectureNote: 'Combines Blitzstein & Hwang Ch 10 (Inequalities, LLN, CLT — Lectures 29–31) and Ch 13 (Poisson Processes — Lecture 33–34), both heavily tested on UC Berkeley Stat 134 finals.',
    keyTakeaways: [
      'Markov needs only $X \\ge 0$ and $E[X]$; Chebyshev adds $\\text{Var}(X)$ to bound deviations from the mean.',
      'Central Limit Theorem: sums and averages of i.i.d. variables with finite variance become approximately Normal.',
      'In a rate-$\\lambda$ Poisson process, counts $N_t \\sim \\text{Pois}(\\lambda t)$ and the $k$-th arrival time $T_k \\sim \\text{Gamma}(k, \\lambda)$.',
      'Given $N_t = n$ (or $T_k = t$), earlier arrival times behave like Uniform order statistics on $(0, t)$!',
    ],
    blocks: [
      { type: 'h2', text: 'Markov and Chebyshev inequalities' },
      {
        type: 'p',
        text: 'When you do not know a distribution’s shape, these distribution-free tail bounds still hold:',
      },
      {
        type: 'math',
        tex: '\\text{Markov } (X \\ge 0):\\ P(X \\ge a) \\le \\frac{E[X]}{a}, \\qquad \\text{Chebyshev}:\\ P(|X - \\mu| \\ge k\\sigma) \\le \\frac{1}{k^2}',
      },
      { type: 'h2', text: 'LLN and the Central Limit Theorem' },
      {
        type: 'p',
        text: 'For i.i.d. $X_1, \\dots, X_n$ with mean $\\mu$ and finite variance $\\sigma^2$, the **Law of Large Numbers** says the sample average $\\bar{X}_n = S_n / n$ converges to $\\mu$. The **Central Limit Theorem (CLT)** tells us the shape of the fluctuations around $\\mu$:',
      },
      {
        type: 'math',
        tex: '\\frac{S_n - n\\mu}{\\sigma\\sqrt{n}} \\xrightarrow{d} \\mathcal{N}(0, 1) \\quad \\Longleftrightarrow \\quad S_n \\approx \\mathcal{N}(n\\mu,\\ n\\sigma^2)',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Classic Stat 134 Final: packet sums',
        body: [
          'If 100 independent packets each have size $\\text{Gamma}(2, 1)$ (mean $2$, variance $2$), then $S_{100}$ has exact mean $200$, exact variance $200$, and SD $\\sqrt{200} \\approx 14.14$. By CLT, $P(S_{100} > 210) \\approx 1 - \\Phi((210-200)/14.14)$.',
        ],
      },
      { type: 'h2', text: 'Poisson processes' },
      {
        type: 'p',
        text: 'A Poisson process of rate $\\lambda$ counts random arrivals over time with independent, stationary increments: $N_t \\sim \\text{Pois}(\\lambda t)$, inter-arrival gaps $X_i \\stackrel{\\text{i.i.d.}}{\\sim} \\text{Exp}(\\lambda)$, and the $k$-th arrival time $T_k = \\sum_{i=1}^k X_i \\sim \\text{Gamma}(k, \\lambda)$. Remember the **count–time duality** $\\{N_t \\ge k\\} = \\{T_k \\le t\\}$.',
      },
      {
        type: 'callout',
        variant: 'theorem',
        title: 'Uniformity given count or arrival time (huge final exam favorite!)',
        body: [
          'Given $N_t = n$, the $n$ arrival times in $(0, t)$ are distributed as the order statistics of $n$ i.i.d. $\\text{Unif}(0, t)$ points, so $N_s \\mid (N_t = n) \\sim \\text{Bin}(n, s/t)$ for $s < t$.',
          'Given $T_k = t$, the earlier **$k - 1$** arrival times are i.i.d. $\\text{Unif}(0, t)$ order statistics, so $N_s \\mid (T_k = t) \\sim \\text{Bin}(k - 1, s/t)$! Notice $\\lambda$ disappears entirely.',
        ],
      },
    ],
  },

  'ch11-markov': {
    moduleId: 'ch11-markov',
    estimatedMinutes: 20,
    stat110LectureNote: 'Optional bonus module pairing with Blitzstein & Hwang Ch 11 (Lectures 32–33). Great head start if your Spring Stat 134 instructor covers basic chains or if you plan to take Stat 150.',
    keyTakeaways: [
      'Markov property: given the present state $X_n$, the future $X_{n+1}$ is independent of the entire past.',
      '$n$-step transition probabilities are literally entries of the matrix power $P^n$.',
      'A stationary distribution $\\pi$ satisfies $\\pi P = \\pi$ and $\\sum_i \\pi_i = 1$.',
      'In an irreducible, aperiodic finite chain, $P^n$ converges to $\\pi$ regardless of where you start!',
    ],
    blocks: [
      { type: 'h2', text: 'Transition matrices and multi-step paths' },
      {
        type: 'p',
        text: 'A discrete-time Markov chain tracks state transitions with matrix $P_{ij} = P(X_{n+1} = j \\mid X_n = i)$. Each row of $P$ sums to $1$. By summing over intermediate steps (Chapman–Kolmogorov), the probability of going from $i$ to $j$ in $m$ steps is simply $(P^m)_{ij}$.',
      },
      { type: 'h2', text: 'Stationary distributions and classification' },
      {
        type: 'p',
        text: 'If a distribution $\\pi$ satisfies $\\pi P = \\pi$ (meaning if you start drawn from $\\pi$, one step keeps the distribution unchanged), it is **stationary**. For a 2-state chain with $P(1\\to 2) = a$ and $P(2\\to 1) = b$, detailed balance $\\pi_1 a = \\pi_2 b$ gives $\\pi_1 = \\frac{b}{a+b}$.',
      },
      {
        type: 'ul',
        items: [
          '**Irreducible:** every state can eventually reach every other state.',
          '**Recurrent vs transient:** recurrent states are revisited infinitely often with probability 1.',
          '**Period:** the gcd of possible return times to a state. A period of 1 means **aperiodic**.',
        ],
      },
    ],
  },
};
