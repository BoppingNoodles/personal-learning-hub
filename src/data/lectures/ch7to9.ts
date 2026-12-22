import type { ModuleLecture } from '../../types';

export const LECTURES_CH7_TO_9: Record<string, ModuleLecture> = {
  'ch7-joint': {
    moduleId: 'ch7-joint',
    estimatedMinutes: 40,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 7 (Stat 110 Lectures 19–22). Always sketch the 2D support region before writing double-integral limits!',
    keyTakeaways: [
      'Marginal distributions sum (discrete) or integrate (continuous) out the other variable.',
      'Joint PDF factorization $f(x,y) = g(x)h(y)$ proves independence ONLY on a rectangular (product) support!',
      'Zero covariance does NOT imply independence in general — except when $(X, Y)$ is Bivariate Normal.',
      'Bivariate Normal conditionals are linear in $x$ with constant variance $\\sigma_Y^2(1 - \\rho^2)$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Joint, marginal, and conditional distributions' },
      {
        type: 'p',
        text: 'To study how two random variables $X$ and $Y$ behave *together*, we specify their **joint** distribution. For discrete $(X, Y)$, arrange $p(x, y) = P(X=x, Y=y)$ in a table: summing across rows gives the marginal PMF $p_X(x)$, summing down columns gives $p_Y(y)$, and dividing a row by its row sum produces the conditional PMF $P(Y = y \\mid X = x) = p(x, y) / p_X(x)$.',
      },
      {
        type: 'p',
        text: 'For continuous $(X, Y)$, sums become integrals over the 2D support:',
      },
      {
        type: 'math',
        tex: 'f_X(x) = \\int_{-\\infty}^\\infty f(x, y)\\,dy, \\qquad f_{Y \\mid X}(y \\mid x) = \\frac{f(x, y)}{f_X(x)}, \\qquad E[g(X, Y)] = \\iint g(x, y) f(x, y)\\,dx\\,dy',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: triangular support (classic Midterm 2 trap)',
        body: [
          'Let $f(x, y) = c$ on the triangle $0 < x < y < 1$, and $0$ otherwise.',
          '(a) Normalize: the triangle has base $1$ and height $1$, so area $= 1/2 \\implies c = 2$.',
          '(b) Marginal of $X$: fix $x \\in (0, 1)$; $y$ runs from $x$ to $1$. So $f_X(x) = \\int_x^1 2\\,dy = 2(1 - x)$.',
          '(c) Marginal of $Y$: fix $y \\in (0, 1)$; $x$ runs from $0$ to $y$. So $f_Y(y) = \\int_0^y 2\\,dx = 2y$.',
          '(d) Conditional $f_{Y|X}(y|x) = \\frac{2}{2(1-x)} = \\frac{1}{1-x}$ for $x < y < 1$ — i.e., $Y \\mid (X=x) \\sim \\text{Unif}(x, 1)$! Clearly $X$ and $Y$ are **dependent** even though the joint density $c = 2$ looks constant, because the support is a triangle, not a rectangle.',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: joint discrete urn table (Stat 134 practice midterm)',
        body: [
          'Draw 2 tickets without replacement from 3 red, 2 white, 1 green ($N = 6$). Let $X$ = # red, $Y$ = # green. Total pairs: $\\binom{6}{2} = 15$.',
          'Compute $E[XY]$: only the cell $(X=1, Y=1)$ has $xy \\ne 0$, and there are $3 \\times 1 = 3$ ways to draw 1 red and 1 green, so $E[XY] = 1 \\cdot 1 \\cdot \\frac{3}{15} = 0.2$.',
          'Marginals give $E[X] = 2 \\cdot \\frac{3}{6} = 1$ and $E[Y] = 2 \\cdot \\frac{1}{6} = \\frac{1}{3}$. Therefore $\\text{Cov}(X, Y) = 0.2 - \\frac{1}{3} = -\\frac{2}{15} < 0$. Drawing red crowds out green!',
        ],
      },
      { type: 'h2', text: '2. Covariance, correlation, and bilinearity' },
      {
        type: 'p',
        text: '**Covariance** measures *linear* association between two variables, and **correlation** $\\rho \\in [-1, 1]$ rescales it to be unit-free (via Cauchy–Schwarz):',
      },
      {
        type: 'math',
        tex: '\\text{Cov}(X, Y) = E[(X - \\mu_X)(Y - \\mu_Y)] = E[XY] - E[X]E[Y], \\qquad \\rho = \\frac{\\text{Cov}(X, Y)}{\\sigma_X \\sigma_Y}',
      },
      {
        type: 'p',
        text: 'Covariance is **bilinear** — just expand like FOIL: $\\text{Cov}(aX + bY, Z) = a\\,\\text{Cov}(X, Z) + b\\,\\text{Cov}(Y, Z)$, and $\\text{Cov}(X, X) = \\text{Var}(X)$. Applying FOIL to $\\text{Var}(X \\pm Y) = \\text{Cov}(X \\pm Y, X \\pm Y)$ gives:',
      },
      { type: 'math', tex: '\\text{Var}(X \\pm Y) = \\text{Var}(X) + \\text{Var}(Y) \\pm 2\\,\\text{Cov}(X, Y)' },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Uncorrelated $\\ne$ independent!',
        body: [
          'If $X \\perp Y$, then $E[XY] = E[X]E[Y] \\implies \\text{Cov}(X, Y) = 0$. The converse is FALSE in general! Classic counterexample: let $X \\sim \\text{Unif}(-1, 1)$ and $Y = X^2$. By symmetry $E[X] = 0$ and $E[XY] = E[X^3] = 0$, so $\\text{Cov}(X, Y) = 0$ even though $Y$ is 100% determined by $X$!',
        ],
      },
      { type: 'h2', text: '3. Multinomial and Bivariate Normal' },
      {
        type: 'p',
        text: '**Multinomial $(N_1, \\dots, N_k) \\sim \\text{Mult}(n; p_1, \\dots, p_k)$:** Generalizes Binomial to $k$ categories. Marginally each $N_i \\sim \\text{Bin}(n, p_i)$. Using indicator variables $I_m$ (trial $m$ in bin $i$) and $J_\\ell$ (trial $\\ell$ in bin $j$): distinct trials are independent, while on the *same* trial $I_m J_m = 0$, so $\\text{Cov}(I_m, J_m) = 0 - p_i p_j = -p_i p_j$. Summing over $n$ trials gives $\\text{Cov}(N_i, N_j) = -n p_i p_j$.',
      },
      {
        type: 'p',
        text: '**Bivariate Normal (BVN):** Construct any BVN pair by writing $X = \\mu_X + \\sigma_X Z_1$ and $Y = \\mu_Y + \\sigma_Y(\\rho Z_1 + \\sqrt{1 - \\rho^2}\\, Z_2)$ for independent standard Normals $Z_1, Z_2$. Check: knowing $X = x$ literally pins down $Z_1 = \\frac{x - \\mu_X}{\\sigma_X}$, leaving only $\\sigma_Y \\sqrt{1 - \\rho^2}\\, Z_2$ random! That one-line representation immediately proves:',
      },
      {
        type: 'math',
        tex: 'Y \\mid (X = x) \\sim \\mathcal{N}\\!\\left(\\mu_Y + \\rho\\frac{\\sigma_Y}{\\sigma_X}(x - \\mu_X),\\ \\sigma_Y^2(1 - \\rho^2)\\right)',
      },
      {
        type: 'p',
        text: 'And notice that if $\\rho = 0$, the $Z_1$ term vanishes completely — so for **jointly Normal** pairs (and ONLY jointly Normal!), zero correlation *does* imply independence!',
      },
    ],
  },

  'ch8-transforms': {
    moduleId: 'ch8-transforms',
    estimatedMinutes: 40,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 8 (Stat 110 Lectures 23–25). The Gamma–Beta–Order-Statistics connections show up constantly on Berkeley Stat 134 Finals.',
    keyTakeaways: [
      'Always use the CDF method when a transformation is non-monotone (like $Y = X^2$), or multiply by $|dx/dy|$ when strictly monotone.',
      '$\\text{Gamma}(r, \\lambda)$ = sum of $r$ i.i.d. $\\text{Exp}(\\lambda)$ waiting times (mean $r/\\lambda$, var $r/\\lambda^2$).',
      'Beta is the Binomial conjugate prior: $\\text{Beta}(a, b)$ + $k$ heads, $n-k$ tails $\\to \\text{Beta}(a+k, b+n-k)$.',
      'For $n$ i.i.d. $\\text{Unif}(0,1)$, $U_{(k)} \\sim \\text{Beta}(k, n-k+1)$, and $U_{(j)}/U_{(k)} \\sim \\text{Beta}(j, k-j)$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Change of variables (1D and 2D Jacobians)' },
      {
        type: 'p',
        text: 'When you transform a continuous RV via $Y = g(X)$, probability mass must be conserved in tiny strips: $f_Y(y)\\,|dy| = f_X(x)\\,|dx|$. For strictly monotone differentiable $g$ with inverse $x = g^{-1}(y)$:',
      },
      { type: 'math', tex: 'f_Y(y) = f_X(g^{-1}(y)) \\left|\\frac{dx}{dy}\\right|' },
      {
        type: 'p',
        text: 'NEVER forget to state the **new support of $y$**! If $g$ is many-to-one (like $Y = X^2$), always fall back to the **CDF method**: write $F_Y(y) = P(X^2 \\le y) = F_X(\\sqrt{y}) - F_X(-\\sqrt{y})$ and differentiate with respect to $y$ via the chain rule. For example, if $Z \\sim \\mathcal{N}(0, 1)$, then $Y = Z^2$ yields $f_Y(y) = \\frac{1}{\\sqrt{2\\pi y}} e^{-y/2}$ ($y > 0$), which is $\\chi_1^2 = \\text{Gamma}(1/2, 1/2)$!',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: Rayleigh radius of 2D Normal (Stat 134 Midterm 2)',
        body: [
          'Let $X, Y \\stackrel{\\text{i.i.d.}}{\\sim} \\mathcal{N}(0, 1)$. Find the PDF of $R = \\sqrt{X^2 + Y^2}$.',
          'Joint Cartesian PDF: $f_{X,Y}(x, y) = \\frac{1}{2\\pi} e^{-(x^2+y^2)/2}$. Switch to polar coordinates ($x = r\\cos\\theta$, $y = r\\sin\\theta$), whose Jacobian determinant is $|\\det J| = r$.',
          'So $f_{R,\\Theta}(r, \\theta) = \\frac{1}{2\\pi} r e^{-r^2/2}$ on $r > 0, \\theta \\in [0, 2\\pi)$. Integrate out $\\theta$ (factor $2\\pi$ cancels) to get the **Rayleigh PDF**: $f_R(r) = r e^{-r^2/2}$. Bonus: $R^2 \\sim \\text{Exp}(1/2)$ (which is $\\chi_2^2$)!',
        ],
      },
      { type: 'h2', text: '2. Gamma and Beta families (plus Bayes conjugacy)' },
      {
        type: 'p',
        text: 'Recall the **Gamma function** $\\Gamma(a) = \\int_0^\\infty x^{a-1} e^{-x}\\,dx$, which satisfies $\\Gamma(a+1) = a\\Gamma(a)$, $\\Gamma(n) = (n-1)!$ for positive integers, and $\\Gamma(1/2) = \\sqrt{\\pi}$. The **Gamma$(r, \\lambda)$** distribution (shape $r > 0$, rate $\\lambda > 0$) normalizes $x^{r-1}e^{-\\lambda x}$ on $x > 0$:',
      },
      {
        type: 'math',
        tex: 'f(x) = \\frac{\\lambda^r}{\\Gamma(r)} x^{r-1} e^{-\\lambda x}, \\qquad E[X] = \\frac{r}{\\lambda}, \\qquad \\text{Var}(X) = \\frac{r}{\\lambda^2}',
      },
      {
        type: 'p',
        text: 'The **Beta$(a, b)$** distribution lives on $(0, 1)$ and normalizes $x^{a-1}(1-x)^{b-1}$ via the Beta constant $B(a, b) = \\frac{\\Gamma(a)\\Gamma(b)}{\\Gamma(a+b)}$. It is the distribution of *unknown probabilities*: $\\text{Beta}(1, 1) = \\text{Unif}(0, 1)$, mean $= \\frac{a}{a+b}$, and variance $= \\frac{ab}{(a+b)^2(a+b+1)}$.',
      },
      {
        type: 'callout',
        variant: 'theorem',
        title: 'Two powerhouse theorems: Bank–Post Office & Beta–Binomial',
        body: [
          '1. **Beta–Gamma connection:** If $X \\sim \\text{Gamma}(a, \\lambda)$ and $Y \\sim \\text{Gamma}(b, \\lambda)$ are independent (same rate $\\lambda$), then $T = X + Y \\sim \\text{Gamma}(a+b, \\lambda)$ and $W = \\frac{X}{X+Y} \\sim \\text{Beta}(a, b)$, and **$T$ and $W$ are independent!** (Note $\\lambda$ cancels in $W$.)',
          '2. **Beta–Binomial conjugacy:** Give a coin’s bias prior $P \\sim \\text{Beta}(a, b)$. Observe $X \\mid P \\sim \\text{Bin}(n, P)$ with $k$ heads and $n - k$ tails. Multiply prior $\\times$ likelihood: $f(p \\mid X = k) \\propto p^{a-1}(1-p)^{b-1} \\cdot p^k(1-p)^{n-k} = p^{(a+k)-1}(1-p)^{(b+n-k)-1}$. Recognize the Beta kernel immediately: **$P \\mid (X = k) \\sim \\text{Beta}(a+k, b+n-k)$!** Think of $a - 1$ and $b - 1$ as imaginary "pseudo-heads" and "pseudo-tails" before flipping.',
        ],
      },
      { type: 'h2', text: '3. Order statistics of Uniforms' },
      {
        type: 'p',
        text: 'Draw $n$ i.i.d. $\\text{Unif}(0, 1)$ variables and sort them as $U_{(1)} < U_{(2)} < \\dots < U_{(n)}$. To find the PDF of $U_{(k)}$, ask for the probability $k - 1$ points fall below $u$, 1 lands in $[u, u+du]$, and $n - k$ fall above $u$. Counting the placements with a multinomial coefficient yields:',
      },
      {
        type: 'math',
        tex: 'f_{U_{(k)}}(u) = \\frac{n!}{(k-1)!(n-k)!} u^{k-1}(1-u)^{n-k} \\implies U_{(k)} \\sim \\text{Beta}(k,\\ n - k + 1)',
      },
      {
        type: 'p',
        text: 'Thus $E[U_{(k)}] = \\frac{k}{n+1}$ (intuitively, $n$ random cuts divide $(0, 1)$ into $n+1$ exchangeable pieces of average length $\\frac{1}{n+1}$!). For the extreme endpoints, the CDF method is also effortless: $P(U_{(n)} \\le u) = u^n$ and $P(U_{(1)} > u) = (1 - u)^n$.',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: ratio of order statistics (past Stat 134 Final)',
        body: [
          'For $n$ i.i.d. $\\text{Unif}(0, 1)$ points with $1 \\le j < k \\le n$, what is the distribution of $R = U_{(j)} / U_{(k)}$?',
          'Condition on $U_{(k)} = t$. Given that the $k$-th point landed at $t$, the $k - 1$ points strictly below it are distributed as the order statistics of $k - 1$ i.i.d. $\\text{Unif}(0, t)$ variables!',
          'Dividing each of those by $t$ rescales them to $k - 1$ i.i.d. $\\text{Unif}(0, 1)$ variables! So $R \\mid (U_{(k)} = t)$ is the $j$-th order statistic of $m = k - 1$ uniforms: **$\\text{Beta}(j,\\ (k-1) - j + 1) = \\text{Beta}(j,\\ k - j)$**. Since this does not depend on $t$ or $n$, it is the unconditional distribution of $R$ too!',
        ],
      },
    ],
  },

  'ch9-condexp': {
    moduleId: 'ch9-condexp',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 9 (Stat 110 Lectures 26–28). Master the shift in mindset from the number $E[Y|X=x]$ to the random variable $E[Y|X]$.',
    keyTakeaways: [
      '$E[Y \\mid X]$ is a random variable (a function of $X$); $E[Y \\mid X = x]$ is a single number.',
      'Taking out what is known: $E[h(X)Y \\mid X] = h(X)E[Y \\mid X]$.',
      'Adam’s Law (Tower Property): $E[Y] = E[E[Y \\mid X]]$.',
      'Eve’s Law (Total Variance): $\\text{Var}(Y) = E[\\text{Var}(Y \\mid X)] + \\text{Var}(E[Y \\mid X])$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Conditional expectation as a random variable' },
      {
        type: 'p',
        text: 'For every fixed value $x$, $g(x) = E[Y \\mid X = x]$ is just the mean of the conditional distribution $Y \\mid (X = x)$ — a single number. Now replace the fixed lowercase $x$ with the random uppercase $X$: you get the **random variable** $E[Y \\mid X] = g(X)$. Before $X$ is revealed, $g(X)$ fluctuates randomly right along with $X$!',
      },
      {
        type: 'p',
        text: 'Inside a conditional expectation given $X$, behave as if $X$ were a **fixed constant**. That gives the single cleanest rule in Chapter 9 — **taking out what is known**:',
      },
      {
        type: 'math',
        tex: 'E[h(X) Y \\mid X] = h(X)\\, E[Y \\mid X], \\qquad \\text{and if } Y \\perp X,\\ E[Y \\mid X] = E[Y]',
      },
      { type: 'h2', text: '2. Adam’s Law (Tower) and Eve’s Law (Total Variance)' },
      {
        type: 'p',
        text: 'Averaging the conditional means $E[Y \\mid X]$ across all possible values of $X$ recovers the overall mean $E[Y]$ (**Adam’s Law / Law of Iterated Expectation**). Splitting variance into *within-group noise* plus *between-group spread* gives **Eve’s Law (Law of Total Variance)**:',
      },
      {
        type: 'math',
        tex: '\\text{Adam: } E[Y] = E\\big[E[Y \\mid X]\\big] \\qquad\\qquad \\text{Eve: } \\text{Var}(Y) = \\underbrace{E\\big[\\text{Var}(Y \\mid X)\\big]}_{\\text{within-group}} + \\underbrace{\\text{Var}\\big(E[Y \\mid X]\\big)}_{\\text{between-group}}',
      },
      {
        type: 'p',
        text: '**One-line proof of Eve:** Let $\\mu = E[Y]$. Write $\\text{Var}(Y) = E[Y^2] - \\mu^2 = E[E[Y^2 \\mid X]] - \\mu^2$. Replace $E[Y^2 \\mid X]$ with $\\text{Var}(Y \\mid X) + (E[Y \\mid X])^2$. Then $E[\\text{Var}(Y \\mid X)] + \\big(E[(E[Y \\mid X])^2] - (E[E[Y \\mid X]])^2\\big) = E[\\text{Var}(Y \\mid X)] + \\text{Var}(E[Y \\mid X])$! ("EV + VE" spells Eve!)',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Stat 110 vs Stat 134 naming',
        body: [
          'Blitzstein & Hwang nickname these **Adam’s Law** and **Eve’s Law** (and generalize them with "Adam + Eve" for projection/regression). In UC Berkeley Stat 134 (Pitman), use the formal names **Tower Property / Iterated Expectation** and **Law of Total Variance** on written proofs.',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: Beta–Binomial & Poisson–Binomial hierarchies',
        body: [
          '**(a) Poisson–Binomial:** A site gets $N \\sim \\text{Pois}(\\lambda)$ visitors; each buys independently with prob $p$, so $X \\mid N \\sim \\text{Bin}(N, p)$.',
          'Adam: $E[X] = E[E[X \\mid N]] = E[pN] = \\lambda p$.',
          'Eve: $\\text{Var}(X) = E[Np(1-p)] + \\text{Var}(pN) = \\lambda p(1-p) + p^2 \\lambda = \\lambda p$! Notice $p^2\\lambda$ cancels $-p^2\\lambda$, leaving $\\text{Var}(X) = E[X] = \\lambda p$ (consistent with $X \\sim \\text{Pois}(\\lambda p)$!).',
          '**(b) Beta–Binomial:** Draw $P \\sim \\text{Beta}(a, b)$, then flip $n$ times ($X \\mid P \\sim \\text{Bin}(n, P)$). Adam gives $E[X] = n E[P] = n\\frac{a}{a+b}$ instantly without computing a single integral!',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: compound (random) sums',
        body: [
          'Let $S_N = X_1 + \\dots + X_N$, where $N$ is a random non-negative integer independent of i.i.d. $X_i$ (mean $\\mu_X$, variance $\\sigma_X^2$).',
          'Condition on $N = n$: $E[S_N \\mid N = n] = n\\mu_X$ and $\\text{Var}(S_N \\mid N = n) = n\\sigma_X^2$. As random variables: $E[S_N \\mid N] = N\\mu_X$ and $\\text{Var}(S_N \\mid N) = N\\sigma_X^2$.',
          'Adam gives **$E[S_N] = \\mu_N \\mu_X$**. Eve gives **$\\text{Var}(S_N) = \\mu_N \\sigma_X^2 + \\sigma_N^2 \\mu_X^2$**. (Sanity check: if $N$ is constant so $\\sigma_N^2 = 0$, the second term vanishes and we recover $N\\sigma_X^2$!)',
        ],
      },
      { type: 'h2', text: '3. Conditional expectation as best predictor & symmetry' },
      {
        type: 'p',
        text: 'Among *all* functions $h(X)$ used to predict $Y$, the one minimizing mean squared error $E[(Y - h(X))^2]$ is **precisely $h^*(X) = E[Y \\mid X]$** (the Pythagorean theorem of probability: the prediction error $Y - E[Y \\mid X]$ is uncorrelated with every function of $X$!).',
      },
      {
        type: 'p',
        text: 'And always look for **symmetry shortcuts**: if $X_1, \\dots, X_k$ are i.i.d. and $S = X_1 + \\dots + X_k$, then by linearity and identical roles, $k \\cdot E[X_1 \\mid S] = \\sum_{i=1}^k E[X_i \\mid S] = E[S \\mid S] = S$, so **$E[X_1 \\mid S] = S / k$** with zero calculus!',
      },
    ],
  },
};
