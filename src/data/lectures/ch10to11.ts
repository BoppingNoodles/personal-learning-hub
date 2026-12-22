import type { ModuleLecture } from '../../types';

export const LECTURES_CH10_TO_11: Record<string, ModuleLecture> = {
  'ch10-limits': {
    moduleId: 'ch10-limits',
    estimatedMinutes: 35,
    stat110LectureNote: 'Combines Blitzstein & Hwang Ch 10 (Inequalities, LLN, CLT — Lectures 29–31) and Ch 13 (Poisson Processes — Lectures 33–34). Great news: you already saw LLN and CLT in Data 8!',
    keyTakeaways: [
      'Data 8 showed you LLN (averages settle down) and CLT (histograms of sums turn bell-shaped); Stat 134 gives the exact formulas and worst-case bounds.',
      'Markov bounds tails using only the mean ($X \\ge 0$); Chebyshev bounds deviations using the variance ($\\le 1/k^2$ beyond $k$ SDs).',
      'In a rate-$\\lambda$ Poisson process: counts are $\\text{Pois}(\\lambda t)$, gaps are $\\text{Exp}(\\lambda)$, and the $k$-th arrival time is $\\text{Gamma}(k, \\lambda)$.',
      'Given $N_t = n$ (or $T_k = t$), earlier arrivals are just uniform random dots on $(0, t)$ — the rate $\\lambda$ cancels completely!',
    ],
    blocks: [
      { type: 'h2', text: '1. Worst-case guarantees when you don’t know the curve' },
      {
        type: 'p',
        text: 'Suppose someone says: "The average exam score is `50`, and scores can’t be negative — I won’t tell you the histogram!" Can 90% of the class score `100` or higher? Obviously not, or the average would be at least `90`! **Markov’s inequality** turns that common sense into a formula:',
      },
      {
        type: 'math',
        tex: '\\text{Markov } (X \\ge 0):\\ P(X \\ge a) \\le \\frac{E[X]}{a}, \\qquad \\text{Chebyshev}:\\ P(|X - \\mu| \\ge k\\sigma) \\le \\frac{1}{k^2}',
      },
      {
        type: 'p',
        text: 'In Data 8 you already met **Chebyshev’s rule**! Regardless of how weird or skewed a distribution is, at most $1/k^2$ of it can lie $k$ or more SDs from the average (at most $1/4 = 25\\%$ beyond 2 SDs, at most $1/9 \\approx 11\\%$ beyond 3 SDs). For a bell curve it’s much smaller (~5% beyond 2 SDs) — Chebyshev is a guaranteed *ceiling*, not an estimate.',
      },
      {
        type: 'check',
        question: 'An unknown variable $X$ has mean $\\mu = 40$ and SD $\\sigma = 5$. What is the Chebyshev upper bound on $P(|X - 40| \\ge 15)$?',
        hint: 'How many SDs away is $15$ when $\\sigma = 5$?',
        answer: '$k = 15 / 5 = 3$ SDs away. By Chebyshev, $P(|X - 40| \\ge 15) \\le \\frac{1}{3^2} = \\frac{1}{9} \\approx 0.111$.',
      },
      { type: 'h2', text: '2. LLN and CLT (exact version of Data 8’s `sample_means`)' },
      {
        type: 'p',
        text: 'Remember Data 8’s core theorem? Take $n$ independent random draws $X_1, \\dots, X_n$ from ANY distribution with mean $\\mu$ and finite SD $\\sigma$:',
      },
      {
        type: 'ul',
        items: [
          '**Law of Large Numbers (LLN):** The sample average $\\bar{X}_n = S_n / n$ narrows in on the true mean $\\mu$ as $n$ grows (because $\\text{SD}(\\bar{X}_n) = \\sigma / \\sqrt{n} \\to 0$).',
          '**Central Limit Theorem (CLT):** Even if one draw $X_i$ is wildly skewed (try `n = 1` vs `n = 25` in the Interactive Lab tab!), the **sum** $S_n$ is roughly $\\mathcal{N}(n\\mu,\\ n\\sigma^2)$, and the **average** $\\bar{X}_n$ is roughly $\\mathcal{N}(\\mu,\\ \\sigma^2 / n)$!',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1 (Stat 134 Final style): packet sizes',
        body: [
          '100 independent packets each have size $\\text{Gamma}(2, 1)$ (mean $2$ MB, variance $2$ MB$^2$). Estimate $P(S_{100} > 210)$.',
          'Step 1: Total mean $= 100 \\times 2 = 200$. Total variance $= 100 \\times 2 = 200$, so total SD $= \\sqrt{200} \\approx 14.14$.',
          'Step 2: Convert `210` to standard units: $z = \\frac{210 - 200}{14.14} \\approx 0.707$.',
          'Step 3: $P(S_{100} > 210) \\approx 1 - \\Phi(0.707) \\approx 0.240$. (No `0.5` continuity correction here because Gamma is continuous, not integer-valued!)',
        ],
      },
      { type: 'h2', text: '3. Poisson processes (putting Poisson, Exp, and Gamma together!)' },
      {
        type: 'p',
        text: 'A **Poisson process** of rate $\\lambda$ is the grand unification of three distributions you already learned — picture customers walking into a cafe randomly at an average rate of $\\lambda = 3$ per hour:',
      },
      {
        type: 'table',
        headers: ['Question you ask', 'Distribution', 'Average'],
        rows: [
          ['How many arrive in $t$ hours ($N_t$)?', '$\\text{Pois}(\\lambda t)$', '$\\lambda t$'],
          ['How long between consecutive arrivals?', '$\\text{Exp}(\\lambda)$', '$1 / \\lambda$'],
          ['When does the $k$-th customer arrive ($T_k$)?', '$\\text{Gamma}(k, \\lambda)$', '$k / \\lambda$'],
        ],
      },
      {
        type: 'p',
        text: 'Two simple rules make timeline questions a breeze (try the timeline simulator in the Interactive Lab tab!):',
      },
      {
        type: 'ul',
        items: [
          '**Merging (superposition):** Combine two independent streams ($\\lambda_1$ and $\\lambda_2$) $\\longrightarrow$ one stream of rate $\\lambda_1 + \\lambda_2$.',
          '**Thinning (splitting):** Randomly keep each arrival with probability $p$ (e.g., color it gold) $\\longrightarrow$ gold arrivals form rate $\\lambda p$, discarded form rate $\\lambda(1 - p)$, and the two streams are completely **independent**!',
        ],
      },
      {
        type: 'callout',
        variant: 'theorem',
        title: 'The #1 Stat 134 Final Exam shortcut: Uniform dots on a timeline',
        body: [
          'Suppose I tell you **exactly $n$** customers arrived during the first $t$ hours ($N_t = n$). Where were they most likely to arrive? Anywhere! Because Poisson arrivals are completely memoryless, those $n$ arrival times act just like **$n$ independent $\\text{Unif}(0, t)$ random dots**. So the count inside a sub-window $(0, s)$ is simply **$\\text{Bin}(n,\\ s/t)$**.',
          'Now the twist Berkeley loves on finals: what if I tell you the **$k$-th customer arrived at time $t$** ($T_k = t$)? Then one customer is pinned right at $t$, and the earlier **$k - 1$** customers are just $k - 1$ uniform dots in $(0, t)$! So **$N_s \\mid (T_k = t) \\sim \\text{Bin}(k - 1,\\ s/t)$**. Notice $\\lambda$ cancels completely!',
        ],
      },
      {
        type: 'check',
        question: 'In a Poisson process of rate $\\lambda = 3$/hr, given the 4th customer arrives at $T_4 = 5$ hours, find $P(N_2 = 2 \\mid T_4 = 5)$ (exactly 2 arrivals in the first 2 hours).',
        hint: '3 earlier customers are scattered uniformly over $(0, 5)$. What is the chance one lands inside $(0, 2)$?',
        answer: 'Here $k - 1 = 3$ dots on $(0, 5)$, each landing in $(0, 2)$ with prob $p = 2/5 = 0.4$. So $N_2 \\mid (T_4=5) \\sim \\text{Bin}(3, 0.4)$, giving $\\binom{3}{2}(0.4)^2(0.6)^1 = 0.288$.',
      },
      {
        type: 'details',
        title: 'Go deeper (optional): proving Markov, Chebyshev, and the WLLN in 3 lines',
        body: [
          '**Markov:** Since $X \\ge 0$, $a \\cdot I_{\\{X \\ge a\\}} \\le X$ holds for every outcome. Take expectations: $a P(X \\ge a) \\le E[X] \\implies P(X \\ge a) \\le E[X]/a$.',
          '**Chebyshev:** Apply Markov to the non-negative RV $(X - \\mu)^2$ at threshold $c^2$: $P(|X - \\mu| \\ge c) = P((X-\\mu)^2 \\ge c^2) \\le \\frac{\\text{Var}(X)}{c^2}$.',
          '**Weak LLN:** Plug $X = \\bar{X}_n$ (variance $\\sigma^2 / n$) into Chebyshev: $P(|\\bar{X}_n - \\mu| \\ge \\epsilon) \\le \\frac{\\sigma^2}{n\\epsilon^2} \\to 0$ as $n \\to \\infty$.',
        ],
      },
    ],
  },

  'ch11-markov': {
    moduleId: 'ch11-markov',
    estimatedMinutes: 20,
    stat110LectureNote: 'Optional bonus preview! This pairs with Blitzstein & Hwang Ch 11 (Stat 110 Lectures 32–33). It’s not core to every Stat 134 syllabus, so feel free to skip until after the cumulative mock final.',
    keyTakeaways: [
      'A Markov chain hops between states where the *next* step only depends on *where you are right now*, not how you got there.',
      'Matrix power $P^2$ gives 2-step transition probabilities (using basic matrix multiplication you saw in Data 100!).',
      'The stationary distribution $\\pi$ is the long-run fraction of time spent in each state: $\\pi P = \\pi$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Memoryless hopping between states' },
      {
        type: 'p',
        text: 'Picture a weather model with only two states: **1 = Sunny**, **2 = Rainy**. Tomorrow’s weather depends *only* on today’s weather (not last Tuesday’s!). Put those transition chances in a tiny matrix $P$ where each row adds up to `1`: row 1 is `[stay Sunny, switch to Rainy]` and row 2 is `[switch to Sunny, stay Rainy]`.',
      },
      {
        type: 'p',
        text: 'To find the chance of being Sunny in **2 days** starting Sunny today, just add the two paths (`Sunny → Sunny → Sunny` plus `Sunny → Rainy → Sunny`). That is literally row 1 dotted with column 1 of $P$ — i.e., **matrix multiplication $P^2$**!',
      },
      {
        type: 'check',
        question: 'If $P(1 \\to 2) = 0.3$ (so stay at 1 with $0.7$) and $P(2 \\to 1) = 0.5$ (so stay at 2 with $0.5$), starting in state 1, what is $P(X_2 = 1 \\mid X_0 = 1)$?',
        hint: 'Add path `1 → 1 → 1` and path `1 → 2 → 1`.',
        answer: '$(0.7)(0.7) + (0.3)(0.5) = 0.49 + 0.15 = 0.64$.',
      },
      { type: 'h2', text: '2. Long-run balance (stationary distribution)' },
      {
        type: 'p',
        text: 'If you simulate the weather for 10,000 days, what fraction of days end up Sunny? Call that balance vector $\\pi = (\\pi_1, \\pi_2)$. At equilibrium, the average flow leaving state 1 must equal the average flow entering state 1: **$\\pi_1 \\cdot a = \\pi_2 \\cdot b$** (where $a = P(1\\to 2)$ and $b = P(2\\to 1)$). Since $\\pi_1 + \\pi_2 = 1$, solving gives:',
      },
      { type: 'math', tex: '\\pi_1 = \\frac{b}{a + b}, \\qquad \\pi_2 = \\frac{a}{a + b}' },
      {
        type: 'p',
        text: 'Sanity check with our weather numbers ($a = 0.3, b = 0.5$): $\\pi_1 = 0.5 / 0.8 = 0.625$ (62.5% sunny days!). Test it by clicking `Run +500` in the Interactive Lab tab.',
      },
      {
        type: 'details',
        title: 'Go deeper (optional): irreducible, recurrent, and periodic',
        body: [
          '• **Irreducible:** you can eventually get from any state to any other state.',
          '• **Recurrent:** a state you are guaranteed to revisit forever (every state in a finite irreducible chain is recurrent).',
          '• **Period:** the gcd of possible return step counts. A chain bouncing strictly `1 ↔ 2 ↔ 1 ↔ 2` only returns on even steps, so its period is `2` (periodic). Add a self-loop and it becomes **aperiodic** — guaranteeing convergence to $\\pi$ regardless of where you start!',
        ],
      },
    ],
  },
};
