import type { ModuleLecture } from '../../types';

export const LECTURES_CH7_TO_9: Record<string, ModuleLecture> = {
  'ch7-joint': {
    moduleId: 'ch7-joint',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 7 (Stat 110 Lectures 19–22). Good news: you ALREADY know correlation and the regression line from Data 8 and Data 100 — this chapter gives them exact formulas!',
    keyTakeaways: [
      'A discrete joint table is literally a 2-way `pivot_table` of probabilities; row/column totals are the marginals.',
      'For continuous $(X, Y)$, always sketch the 2D region first — a constant density on a triangle is NOT independent!',
      'Zero correlation means zero *linear* trend, NOT independence (think $Y = X^2$ around 0).',
      'Bivariate Normal conditional expectation is the exact Data 8/100 regression line: $\\mu_Y + \\rho\\frac{\\sigma_Y}{\\sigma_X}(x - \\mu_X)$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Joint tables = 2-way probability pivot tables' },
      {
        type: 'p',
        text: 'So far we studied one random variable at a time. Now suppose you track **two** numbers from the same experiment — like `height` and `weight`, or `(X = # red, Y = # green)` when grabbing 2 tickets from a bag.',
      },
      {
        type: 'p',
        text: 'For discrete RVs, just make a `pivot_table` where every cell holds $P(X = x, Y = y)$ (all cells add to `1`). Two words you’ll hear constantly:',
      },
      {
        type: 'ul',
        items: [
          '**Marginal distribution:** sum across a row (to get $P(X=x)$) or down a column (to get $P(Y=y)$) — literally the row/column totals written in the *margins* of the table!',
          '**Conditional distribution:** filter to one row $X = x$ and divide every entry in that row by its row total so it sums back to `1`.',
        ],
      },
      {
        type: 'p',
        text: 'For **continuous** $(X, Y)$, probability is now the **volume** under a 3D surface $f(x, y)$ sitting over the $(x, y)$ plane. Summing across a row becomes integrating out $y$: $f_X(x) = \\int f(x, y)\\,dy$.',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Always sketch the 2D region before integrating!',
        body: [
          'Suppose $(X, Y)$ is uniform over the **triangle** $0 < x < y < 1$ (so $f(x, y) = 2$ everywhere inside the triangle, because a triangle of base 1 and height 1 has area $1/2$).',
          'Are $X$ and $Y$ independent? **No!** If I tell you $X = 0.8$, then $Y$ is trapped in $(0.8, 1)$ instead of $(0, 1)$. To check independence from a joint PDF, you need $f(x, y) = g(x)h(y)$ **AND** a rectangular (box-shaped) support!',
        ],
      },
      {
        type: 'check',
        question: 'In a continuous triangle $0 < x < y < 1$ with constant PDF $f(x, y) = 2$, what are the integration limits to find the marginal density $f_X(x)$ for a fixed $x$?',
        hint: 'Imagine drawing a vertical slice at a fixed $x$ (say $x = 0.3$). Where does $y$ start and end inside $0 < x < y < 1$?',
        answer: 'For fixed $x$, $y$ runs from $x$ up to $1$. So $f_X(x) = \\int_x^1 2\\,dy = 2(1 - x)$ on $0 < x < 1$. (Quick sanity check: $\\int_0^1 2(1-x)\\,dx = 1$!)',
      },
      { type: 'h2', text: '2. Covariance and correlation (your Data 8 `r`!)' },
      {
        type: 'p',
        text: 'In Data 8 and Data 100, you measured linear relationship with correlation $r$ (between $-1$ and $+1$). In Stat 134, the exact theoretical versions are **covariance** and **correlation $\\rho$**:',
      },
      {
        type: 'math',
        tex: '\\text{Cov}(X, Y) = E[XY] - E[X]E[Y], \\qquad \\rho = \\frac{\\text{Cov}(X, Y)}{\\sigma_X \\sigma_Y}',
      },
      {
        type: 'p',
        text: 'When $X$ and $Y$ are **not** independent, variance picks up a cross-term (just like squaring $(a + b)^2 = a^2 + b^2 + 2ab$!):',
      },
      { type: 'math', tex: '\\text{Var}(X + Y) = \\text{Var}(X) + \\text{Var}(Y) + 2\\,\\text{Cov}(X, Y)' },
      {
        type: 'p',
        text: 'And for **subtraction**, the sign on the cross-term flips to $-2\\,\\text{Cov}(X, Y)$. Check the sanity check: if $X$ and $Y$ are independent, $\\text{Cov}(X, Y) = 0$ and we get our familiar Chapter 4 rule back!',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Classic counterexample: zero correlation does NOT mean independent',
        body: [
          'Pick $X \\sim \\text{Unif}(-1, 1)$ and set $Y = X^2$ (a perfect U-shaped parabola). Just like in Data 8, the correlation of a symmetric parabola is **$r = 0$** because the left slope cancels the right slope! Yet $Y$ is *completely determined* by $X$.',
          'Exact check: $E[X] = 0$ and $E[XY] = E[X^3] = 0$ by symmetry, so $\\text{Cov}(X, Y) = 0$ despite total dependence.',
        ],
      },
      {
        type: 'check',
        question: 'Suppose $\\text{SD}(X) = 2$, $\\text{SD}(Y) = 5$, and $\\text{Corr}(X, Y) = 0.5$. Compute $\\text{Var}(X + Y)$.',
        hint: 'First compute $\\text{Cov}(X, Y) = \\rho \\cdot \\sigma_X \\cdot \\sigma_Y$, then plug into $\\text{Var}(X) + \\text{Var}(Y) + 2\\text{Cov}(X, Y)$.',
        answer: '$\\text{Cov}(X, Y) = 0.5 \\times 2 \\times 5 = 5$. Then $\\text{Var}(X + Y) = 2^2 + 5^2 + 2(5) = 4 + 25 + 10 = 39$.',
      },
      { type: 'h2', text: '3. The regression line reborn (Bivariate Normal & Multinomial)' },
      {
        type: 'p',
        text: 'Remember the **regression line** from Data 8 and Data 100? Given someone’s height $x$, your best predicted weight was:',
      },
      {
        type: 'math',
        tex: 'E[Y \\mid X = x] = \\mu_Y + \\rho\\frac{\\sigma_Y}{\\sigma_X}(x - \\mu_X), \\qquad \\text{Var}(Y \\mid X = x) = \\sigma_Y^2(1 - \\rho^2)',
      },
      {
        type: 'p',
        text: 'That is **literally** the conditional distribution of a **Bivariate Normal** pair $(X, Y)$! Try dragging the correlation slider in the **Interactive Lab** tab: notice how the vertical slice around $x_0$ always centers on the gold regression line, and its vertical spread shrinks by $\\sqrt{1 - \\rho^2}$ (exactly why $R^2 = \\rho^2$ in Data 100 measures the fraction of variance explained!).',
      },
      {
        type: 'p',
        text: 'One quick bonus family: **Multinomial** generalizes Binomial to $k$ buckets (e.g., rolling a die $n$ times and tracking counts $N_1, \\dots, N_6$). Because all buckets compete for the same $n$ trials, getting more of bucket 1 leaves less room for bucket 2, giving negative covariance: $\\text{Cov}(N_i, N_j) = -n p_i p_j$.',
      },
      {
        type: 'details',
        title: 'Go deeper (optional): why zero correlation DOES mean independence for BVN',
        body: [
          'Every Bivariate Normal pair can be written using two independent standard Normals $Z_1, Z_2$ as $X = \\mu_X + \\sigma_X Z_1$ and $Y = \\mu_Y + \\sigma_Y(\\rho Z_1 + \\sqrt{1 - \\rho^2}\\, Z_2)$.',
          'When $\\rho = 0$, the shared $Z_1$ term vanishes completely! Then $X$ depends only on $Z_1$ and $Y$ depends only on $Z_2$, so they are guaranteed independent — a special superpower unique to jointly Normal variables.',
        ],
      },
    ],
  },

  'ch8-transforms': {
    moduleId: 'ch8-transforms',
    estimatedMinutes: 40,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 8 (Stat 110 Lectures 23–25). Go slow here — Beta, Gamma, and Order Statistics are brand new for Data 8/100 students, and they show up constantly on Stat 134 Finals!',
    keyTakeaways: [
      'When you stretch/shift a continuous RV ($Y = g(X)$), remember the stretch factor $|dx/dy|$ so total area stays equal to `1`.',
      '**Gamma$(r, \\lambda)$** is just waiting for the **$r$-th** Poisson arrival (adding $r$ independent $\\text{Exp}(\\lambda)$ waits).',
      '**Beta$(a, b)$** is a probability curve on $(0, 1)$ — perfect for updating beliefs about a coin’s bias after observing Heads and Tails!',
      'Sorted $\\text{Unif}(0, 1)$ draws follow Beta distributions: $E[U_{(k)}] = k/(n+1)$, and $U_{(j)}/U_{(k)} \\sim \\text{Beta}(j, k-j)$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Transforming a random variable (why the stretch factor exists)' },
      {
        type: 'p',
        text: 'Suppose $X \\sim \\text{Unif}(0, 1)$ (flat bar of width $1$, height $1$). Now double it: $Y = 2X$. Now $Y$ spans $[0, 2]$ (twice as wide!). If the height stayed at $1$, the total area would be $2 \\times 1 = 2$ — illegal! To keep total area equal to $1$, the height *must* divide by $2$, becoming $1/2$.',
      },
      {
        type: 'p',
        text: 'That is the entire idea behind the **1D change-of-variables formula** (for strictly increasing or decreasing $Y = g(X)$, with inverse $x = g^{-1}(y)$):',
      },
      { type: 'math', tex: 'f_Y(y) = f_X(g^{-1}(y)) \\cdot \\left|\\frac{dx}{dy}\\right|' },
      {
        type: 'p',
        text: 'Multiply by $\\left|\\frac{dx}{dy}\\right|$ (the **Jacobian** stretch factor), and always write down the new range of $y$! If $g$ folds over (like $Y = X^2$, where both $+2$ and $-2$ map to $4$), don’t use the formula blindly — instead write the CDF $F_Y(y) = P(-\\sqrt{y} \\le X \\le \\sqrt{y})$ and take the derivative with respect to $y$.',
      },
      {
        type: 'check',
        question: 'If $X \\sim \\text{Exp}(2)$ (mean $1/2$ hour), let $Y = 2X$ (twice as long, so mean $1$ hour). What is the distribution of $Y$?',
        hint: 'Intuition first: doubling the average wait cuts the rate in half! Confirm with $x = y/2$ and $|dx/dy| = 1/2$.',
        answer: '$Y \\sim \\text{Exp}(1)$! Check with formula: $f_Y(y) = 2e^{-2(y/2)} \\cdot \\frac{1}{2} = e^{-y}$ for $y > 0$. (Watch out — students often accidentally multiply the rate by $2$ instead of dividing by $2$!)',
      },
      { type: 'h2', text: '2. Gamma = waiting for $r$ events (sum of Exponentials)' },
      {
        type: 'p',
        text: 'Remember $\\text{Exp}(\\lambda)$ models the wait until the **1st** customer walks into a coffee shop? What if you want the wait until the **$r$-th** customer walks in? Just add $r$ independent $\\text{Exp}(\\lambda)$ gaps together! That sum is called **$\\text{Gamma}(r, \\lambda)$** (shape $r$ first, rate $\\lambda$ second):',
      },
      {
        type: 'math',
        tex: 'f(x) = \\frac{\\lambda^r}{\\Gamma(r)} x^{r-1} e^{-\\lambda x} \\ (x > 0), \\qquad E[X] = \\frac{r}{\\lambda}, \\qquad \\text{Var}(X) = \\frac{r}{\\lambda^2}',
      },
      {
        type: 'p',
        text: 'Don’t let the Greek letter $\\Gamma(r)$ scare you: for any positive integer $r$, **$\\Gamma(r) = (r - 1)!$** (so $\\Gamma(1)=0!=1$, $\\Gamma(2)=1!=1$, $\\Gamma(3)=2!=2$, $\\Gamma(4)=3!=6$). It’s literally just the smooth extension of factorial to non-integers (with $\\Gamma(1/2) = \\sqrt{\\pi}$). And because it’s a sum of $r$ Exponentials, the mean and variance are literally $r$ times $\\text{Exp}(\\lambda)$’s mean ($1/\\lambda$) and variance ($1/\\lambda^2$)!',
      },
      { type: 'h2', text: '3. Beta = a distribution over unknown probabilities' },
      {
        type: 'p',
        text: 'If you have a mystery coin whose heads probability $p$ is unknown, $p$ must live between `0` and `1`. **Beta$(a, b)$** is the go-to family of smooth curves on $(0, 1)$:',
      },
      {
        type: 'math',
        tex: 'f(x) = \\frac{\\Gamma(a+b)}{\\Gamma(a)\\Gamma(b)} x^{a-1}(1-x)^{b-1} \\ (0 < x < 1), \\qquad E[X] = \\frac{a}{a+b}',
      },
      {
        type: 'p',
        text: 'Think of $a$ and $b$ as **"starting pseudo-counts" of Heads and Tails**:',
      },
      {
        type: 'ul',
        items: [
          '$\\text{Beta}(1, 1)$ is completely flat ($\\text{Unif}(0, 1)$): "no clue yet, every bias from 0 to 1 is equally plausible."',
          'After flipping the coin and seeing **$k$ Heads and $n - k$ Tails**, you literally just **add them to $a$ and $b$**: your updated belief (posterior) is **$\\text{Beta}(a + k,\\ b + n - k)$**!',
          'And your updated best guess for the next flip is simply the new average: $\\frac{a + k}{a + b + n}$. Try clicking `+1 Head` / `+1 Tail` in the **Interactive Lab** tab to watch this happen live!',
        ],
      },
      {
        type: 'check',
        question: 'You start completely unsure about a coin’s bias: $P \\sim \\text{Beta}(1, 1)$. You flip it 8 times and get **6 Heads and 2 Tails**. What is your updated distribution for $P$, and its average?',
        hint: 'Add Heads to $a$ and Tails to $b$.',
        answer: 'Updated belief: $\\text{Beta}(1 + 6,\\ 1 + 2) = \\text{Beta}(7, 3)$. Its mean is $\\frac{7}{7+3} = 0.70$ (notice it pulls the raw $6/8 = 0.75$ slightly toward $0.5$ because of the uniform starting belief!).',
      },
      { type: 'h2', text: '4. Order statistics (sorting random draws)' },
      {
        type: 'p',
        text: 'Drop $n$ random dots uniformly on the interval $[0, 1]$ and sort them from smallest to largest: $U_{(1)} < U_{(2)} < \\dots < U_{(n)}$. Where do they land on average?',
      },
      {
        type: 'p',
        text: 'Picture $n = 3$ dots cutting a ruler of length `1` into **4 pieces**! By symmetry, all 4 pieces have the same average length $1/4$: so the 1st dot averages **$1/4$**, the 2nd dot averages **$2/4$**, and the 3rd dot averages **$3/4$**! In general, for $n$ uniform dots, **$U_{(k)} \\sim \\text{Beta}(k,\\ n - k + 1)$** with mean **$E[U_{(k)}] = \\frac{k}{n + 1}$**.',
      },
      {
        type: 'details',
        title: 'Go deeper (optional): Beta–Gamma ratio & past Stat 134 Final trick U_(j)/U_(k)',
        body: [
          '**Past Stat 134 Final:** For $n$ i.i.d. $\\text{Unif}(0, 1)$ points with $j < k$, what is the distribution of $U_{(j)} / U_{(k)}$? Imagine someone reveals $U_{(k)} = t$. Then the $k - 1$ smaller points are just $k - 1$ uniform dots scattered in $(0, t)$. Divide every point by $t$ to stretch $(0, t)$ back to $(0, 1)$! That makes $U_{(j)} / U_{(k)}$ act like the $j$-th order statistic out of $k - 1$ uniform dots: **$\\text{Beta}(j,\\ k - j)$** (independent of $n$!).',
          '**2D polar / Rayleigh:** If $X, Y \\stackrel{\\text{i.i.d.}}{\\sim} \\mathcal{N}(0, 1)$, switching to polar coordinates ($dx\\,dy = r\\,dr\\,d\\theta$) gives radius PDF $f_R(r) = r e^{-r^2/2}$ (Rayleigh), and $R^2 \\sim \\text{Exp}(1/2)$.',
          '**Gamma–Beta bridge:** Independent $X \\sim \\text{Gamma}(a, \\lambda)$ and $Y \\sim \\text{Gamma}(b, \\lambda)$ satisfy $\\frac{X}{X+Y} \\sim \\text{Beta}(a, b)$, completely independent of $X + Y \\sim \\text{Gamma}(a+b, \\lambda)$.',
        ],
      },
    ],
  },

  'ch9-condexp': {
    moduleId: 'ch9-condexp',
    estimatedMinutes: 30,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 9 (Stat 110 Lectures 26–28). This chapter takes an idea you already did in Data 100 (`groupby().mean()`) and turns it into two magical shortcuts!',
    keyTakeaways: [
      'Think of $E[Y \\mid X]$ as `df.groupby("X")["Y"].mean()` — one average per group, so it varies depending on which group $X$ you land in!',
      '**Adam’s Law (Tower Property):** averaging the group averages recovers the overall average: $E[E[Y \\mid X]] = E[Y]$.',
      '**Eve’s Law (Total Variance):** total variance = average variance *inside* groups + variance *between* group averages.',
      'For random sums $S_N = X_1 + \\dots + X_N$: $E[S_N] = E[N]E[X_1]$ and $\\text{Var}(S_N) = E[N]\\text{Var}(X_1) + \\text{Var}(N)(E[X_1])^2$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Conditional expectation = `groupby().mean()`' },
      {
        type: 'p',
        text: 'Students often freeze the first time they see $E[E[Y \\mid X]]$, because it looks like two `E`s stacked weirdly! Think of it with **Data 100 pandas** instead:',
      },
      {
        type: 'p',
        text: 'Suppose you have a table of college students with two columns: `Year` ($X$) and `GPA` ($Y$). If you compute the average GPA **for Freshmen only**, that’s a single number: $E[Y \\mid X = \\text{Frosh}]$. Now compute `df.groupby("Year")["GPA"].mean()` — you get a **function** assigning each year its own average. Plug a random student’s `Year` into that lookup table, and you get the **random variable** $E[Y \\mid X]$!',
      },
      {
        type: 'p',
        text: 'One super intuitive rule follows: if you know $X$, treat $X$ like a **constant** inside $E[\\cdot \\mid X]$ — you can pull any function of $X$ right outside (called "taking out what is known"): $E[X^2 Y \\mid X] = X^2 E[Y \\mid X]$.',
      },
      { type: 'h2', text: '2. Adam’s Law (Tower) and Eve’s Law (Total Variance)' },
      {
        type: 'p',
        text: '**Adam’s Law** (called the **Tower Property** in Berkeley Stat 134) just says: if you take a weighted average of the group averages (weighted by group sizes), you get the overall average!',
      },
      { type: 'math', tex: 'E[Y] = E\\big[E[Y \\mid X]\\big]' },
      {
        type: 'p',
        text: '**Eve’s Law** (called the **Law of Total Variance** in Stat 134) explains why total spread comes from **two sources** — spread *within* each group, plus how far apart the group averages are from each other:',
      },
      {
        type: 'math',
        tex: '\\text{Var}(Y) = \\underbrace{E\\big[\\text{Var}(Y \\mid X)\\big]}_{\\text{average spread within groups}} + \\underbrace{\\text{Var}\\big(E[Y \\mid X]\\big)}_{\\text{spread between group averages}}',
      },
      {
        type: 'p',
        text: 'Check out the **Interactive Lab** tab for this module! Pulling the two group means $\\mu_1$ and $\\mu_2$ apart inflates the gold "between-group" bar immediately while the blue "within-group" bar stays fixed.',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: website visitors who might buy',
        body: [
          'Suppose $N \\sim \\text{Pois}(10)$ people visit your store today. Each visitor buys independently with probability $p = 0.3$. Let $X$ be the number of buyers.',
          'First **pretend $N$ is known**: then $X \\mid N \\sim \\text{Bin}(N, 0.3)$, so $E[X \\mid N] = 0.3N$ and $\\text{Var}(X \\mid N) = N(0.3)(0.7) = 0.21N$.',
          '• **Adam (mean):** $E[X] = E[0.3N] = 0.3 \\cdot E[N] = 0.3(10) = 3$ buyers.',
          '• **Eve (variance):** $E[0.21N] + \\text{Var}(0.3N) = 0.21(10) + (0.3)^2(10) = 2.1 + 0.9 = 3$! (Fun fact: mean = variance = $3$ because $X$ is secretly $\\text{Pois}(3)$!)',
        ],
      },
      {
        type: 'check',
        question: 'Pick a mystery coin whose heads probability is $P \\sim \\text{Beta}(2, 3)$ (so $E[P] = 2/5 = 0.4$). Flip it $n = 20$ times and let $X$ be the total number of heads. Using Adam’s Law, what is $E[X]$?',
        hint: 'First pretend $P$ is a fixed number: what is $E[X \\mid P]$?',
        answer: 'Given $P$, $X \\sim \\text{Bin}(20, P)$, so $E[X \\mid P] = 20P$. By Adam’s Law, $E[X] = E[20P] = 20 \\cdot E[P] = 20(0.4) = 8$ heads! No integrals required!',
      },
      { type: 'h2', text: '3. Random sums and symmetry shortcuts' },
      {
        type: 'p',
        text: 'Suppose $N$ customers walk into a coffee shop (random!), and each spends an independent amount $X_i$ (average $\\mu_X$, variance $\\sigma_X^2$). Total revenue is $S_N = X_1 + \\dots + X_N$. Condition on $N$ to get $E[S_N \\mid N] = N\\mu_X$ and $\\text{Var}(S_N \\mid N) = N\\sigma_X^2$, then apply Adam and Eve:',
      },
      {
        type: 'math',
        tex: 'E[S_N] = E[N]\\,\\mu_X, \\qquad \\text{Var}(S_N) = E[N]\\,\\sigma_X^2 + \\text{Var}(N)\\,\\mu_X^2',
      },
      {
        type: 'p',
        text: 'Notice the beauty: if $N$ is constant (say exactly 10 customers), then $\\text{Var}(N) = 0$ and the extra term vanishes. If $N$ itself varies, the extra $\\text{Var}(N)\\mu_X^2$ term captures the uncertainty from not knowing how many customers showed up!',
      },
      {
        type: 'check',
        question: 'Three fair dice are rolled and someone tells you their sum is $12$ ($X_1 + X_2 + X_3 = 12$). Without computing anything, what is $E[X_1 \\mid \\text{sum} = 12]$?',
        hint: 'All three dice are completely symmetric — they must share the sum $12$ equally!',
        answer: '$12 / 3 = 4$! Formally, $E[X_1 + X_2 + X_3 \\mid S=12] = 12$, and by symmetry all three conditional expectations are equal, so each equals $4$.',
      },
      {
        type: 'details',
        title: 'Go deeper (optional): naming differences & MSE prediction',
        body: [
          '**Naming:** Stat 110 calls them **Adam’s Law** and **Eve’s Law** ("EV + VE" spells Eve). On Berkeley Stat 134 exams, write **Tower Property / Iterated Expectation** and **Law of Total Variance**.',
          '**Data 100 connection:** Among all possible functions $h(X)$ used to predict $Y$, the one minimizing mean squared error $E[(Y - h(X))^2]$ is **literally $E[Y \\mid X]$** (that’s why linear regression approximates $E[Y \\mid X]$ with a straight line!).',
        ],
      },
    ],
  },
};
