import type { ModuleLecture } from '../../types';

export const LECTURES_CH1_TO_3: Record<string, ModuleLecture> = {
  'ch1-counting': {
    moduleId: 'ch1-counting',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 1 (Stat 110 Lectures 1–3). Try deriving every formula from the multiplication rule rather than memorizing symbols.',
    keyTakeaways: [
      'Naive probability $|A| / |S|$ is valid ONLY when every outcome in the finite sample space $S$ is equally likely.',
      'The multiplication rule builds the entire 2x2 sampling table — ask (1) ordered or unordered? (2) with or without replacement?',
      'Always test the complement ($1 - P(\\text{none})$) before grinding through "at least one" cases.',
      'Inclusion-exclusion corrects double-counting on overlapping events and yields the derangement formula $1 - 1/e$.',
    ],
    blocks: [
      { type: 'h2', text: '1. Sample spaces, events, and the equally-likely trap' },
      {
        type: 'p',
        text: 'A **sample space** $S$ is the complete list of mutually exclusive possible outcomes of an experiment. An **event** $A \\subseteq S$ is any collection of outcomes we care about. For example, tossing two coins gives $S = \\{HH, HT, TH, TT\\}$, and the event "at least one head" is $A = \\{HH, HT, TH\\}$.',
      },
      {
        type: 'p',
        text: 'When $S$ is finite and **every single outcome in $S$ has the exact same probability**, the naive definition applies: $P(A) = |A| / |S|$. The number one beginner mistake in Stat 134 is picking a *summarized* sample space where outcomes are NOT equally likely. For example, when rolling two dice, the sum takes 11 values $\\{2, 3, \\dots, 12\\}$, so saying $P(\\text{sum} = 7) = 1/11$ is completely wrong. You must count the $6 \\times 6 = 36$ ordered pairs $(d_1, d_2)$, six of which sum to 7, giving $6/36 = 1/6$.',
      },
      { type: 'h2', text: '2. Multiplication rule, binomial coefficients, and the 2x2 sampling table' },
      {
        type: 'p',
        text: 'Suppose a procedure has two stages: stage 1 has $n_1$ options, and *for each choice in stage 1*, stage 2 has $n_2$ options. Then there are $n_1 \\cdot n_2$ total combined outcomes. Extending to $k$ stages generates the entire sampling table for picking $k$ objects from $n$ distinct options:',
      },
      {
        type: 'table',
        headers: ['Order vs replacement', 'With replacement', 'Without replacement'],
        rows: [
          ['Ordered', '$n^k$ (each of $k$ slots has $n$ choices)', '$P(n, k) = \\frac{n!}{(n-k)!}$ (falling factorial)'],
          ['Unordered', '$\\binom{n+k-1}{k}$ (stars and bars)', '$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$'],
        ],
      },
      {
        type: 'p',
        text: '**Why does $\\binom{n}{k}$ divide by $k!$?** Because $P(n, k) = n(n-1)\\cdots(n-k+1)$ counts every unordered subset of size $k$ exactly $k!$ times (once for each ordering of those $k$ elements). Dividing removes the ordering cleanly.',
      },
      {
        type: 'p',
        text: '**Why does stars and bars give $\\binom{n+k-1}{k}$?** Suppose you buy $k$ indistinguishable bagels from $n$ distinct flavors. Represent any order as a row of $k$ stars (`*`, the bagels) separated by $n - 1$ bars (`|`, dividers between flavors). Flavor 1 gets the stars before the first bar, flavor 2 gets stars between bars 1 and 2, and so on. There are $k + (n - 1)$ total positions, and choosing which $k$ positions hold stars (or which $n - 1$ hold bars) gives $\\binom{n+k-1}{k}$. For **positive** integer counts ($x_i \\ge 1$), hand 1 item to each flavor first (or place $n - 1$ bars in the $k - 1$ internal gaps between $k$ stars), giving $\\binom{k-1}{n-1}$.',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Stat 110 vs Stat 134 tip: symmetry & consistency',
        body: [
          'Blitzstein & Hwang call $\\binom{n+k-1}{k}$ **Bose-Einstein** counting. Pitman frames it as counting non-negative integer solutions $x_1 + \\dots + x_n = k$.',
          'For any probability fraction $|A|/|S|$, you are free to treat identical-looking objects (like balls in an urn) as **distinct and ordered** OR **unordered** — both give the exact same ratio, provided you stick to the same convention in BOTH numerator and denominator!',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: circular seating & probability by symmetry',
        body: [
          'Problem: 7 friends sit uniformly at random around a round table. Find $P(\\text{Maya and Liam sit adjacent})$.',
          'Method A (counting): Fix Maya to kill rotational symmetry. There are $6!$ ways to arrange the remaining 6 chairs. Glue Maya-Liam together? Better: just pick Liam’s chair! Out of the 6 remaining chairs, exactly 2 sit directly next to Maya (left and right).',
          'Answer: $\\frac{2}{6} = \\frac{1}{3}$. Contrast with a straight row of 7 chairs: Maya has only 1 neighbor if she sits on either end (prob $2/7$), and 2 neighbors in the 5 middle seats (prob $5/7$), giving $\\frac{2}{7}\\cdot\\frac{1}{6} + \\frac{5}{7}\\cdot\\frac{2}{6} = \\frac{12}{42} = \\frac{2}{7}$.',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: story proofs (Vandermonde’s identity)',
        body: [
          'Stat 110 loves **story proofs** — proving identities by counting the same scenario two ways instead of algebra. How many committees of size $r$ can we pick from $a$ Statistics majors and $b$ Math majors?',
          'Way 1 (direct): $\\binom{a+b}{r}$. Way 2 (case by number $k$ of Stats majors): $\\sum_{k=0}^{r} \\binom{a}{k}\\binom{b}{r-k}$. Equating both immediately proves Vandermonde’s identity — and dividing each term by $\\binom{a+b}{r}$ gives the **Hypergeometric PMF** in Chapter 3!',
        ],
      },
      { type: 'h2', text: '3. Kolmogorov axioms, complements, and inclusion-exclusion' },
      {
        type: 'p',
        text: 'To handle infinite sample spaces (like continuous intervals in Chapter 5) where naive counting breaks down, probability rests on three axioms:',
      },
      {
        type: 'ol',
        items: [
          '**Non-negativity & empty set:** $P(A) \\ge 0$ for every event $A$, and $P(\\emptyset) = 0$.',
          '**Normalization:** $P(S) = 1$.',
          '**Countable additivity:** If $A_1, A_2, \\dots$ are pairwise **disjoint** ($A_i \\cap A_j = \\emptyset$), then $P\\!\\left(\\bigcup_{i=1}^\\infty A_i\\right) = \\sum_{i=1}^\\infty P(A_i)$.',
        ],
      },
      {
        type: 'p',
        text: 'From those three axioms follow every basic rule: the complement rule $P(A^c) = 1 - P(A)$, monotonicity ($A \\subseteq B \\implies P(A) \\le P(B)$), and **inclusion-exclusion**. When two events overlap, adding $P(A) + P(B)$ counts $A \\cap B$ twice, so we subtract it once:',
      },
      { type: 'math', tex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)' },
      {
        type: 'math',
        tex: 'P(A \\cup B \\cup C) = P(A) + P(B) + P(C) - P(AB) - P(AC) - P(BC) + P(ABC)',
      },
      {
        type: 'p',
        text: '**De Morgan’s laws** pair directly with inclusion-exclusion: "neither $A$ nor $B$" is $A^c \\cap B^c = (A \\cup B)^c$, so $P(A^c \\cap B^c) = 1 - P(A \\cup B)$. And **Fréchet / Bonferroni bounds** use $P(A \\cup B) \\le 1$ to guarantee $P(A \\cap B) \\ge \\max(0, P(A) + P(B) - 1)$ with zero independence assumptions.',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 3: de Montmort’s hat-matching derivation',
        body: [
          'Suppose $n$ people toss keys into a bowl and each draws one uniformly without replacement. Let $A_i = \\{\\text{person } i \\text{ gets their own keys}\\}$.',
          'For any single person, $P(A_i) = \\frac{(n-1)!}{n!} = \\frac{1}{n}$. For any specific pair $(i, j)$, fixing both people leaves $(n-2)!$ permutations, so $P(A_i \\cap A_j) = \\frac{(n-2)!}{n!}$. In general, any intersection of $k$ events has probability $\\frac{(n-k)!}{n!}$.',
          'There are $\\binom{n}{k}$ choices of $k$ events, so their sum in inclusion-exclusion is $\\binom{n}{k} \\cdot \\frac{(n-k)!}{n!} = \\frac{1}{k!}$. Notice $n$ cancels completely! Alternating signs give:',
        ],
        math: 'P(\\text{at least one match}) = \\sum_{k=1}^{n} (-1)^{k-1}\\frac{1}{k!} \\approx 1 - e^{-1} \\approx 0.6321',
      },
      { type: 'h2', text: '4. How to spot Chapter 1 problems on Stat 134 exams' },
      {
        type: 'ul',
        items: [
          '**"At least one"** $\\longrightarrow$ immediately write $1 - P(\\text{none})$ and check if "none" is a single easy product or complement.',
          '**"How many solutions / ways to distribute identical items"** $\\longrightarrow$ stars and bars $\\binom{n+k-1}{k}$ (or $\\binom{k-1}{n-1}$ if each bin gets $\\ge 1$).',
          '**"Without knowing independence, bound $P(A \\cap B)$"** $\\longrightarrow$ Bonferroni / Fréchet bounds using $P(A \\cup B) \\le 1$.',
        ],
      },
    ],
  },

  'ch2-condprob': {
    moduleId: 'ch2-condprob',
    estimatedMinutes: 40,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 2 (Stat 110 Lectures 4–6). Almost every multi-part Midterm 1 question in Berkeley Stat 134 hinges on conditioning cleanly.',
    keyTakeaways: [
      'Conditioning on $B$ shrinks the sample space to $B$ and renormalizes by dividing by $P(B)$.',
      'Law of Total Probability (LTP) breaks a hard event into easy conditional cases over a partition.',
      'Bayes rule reverses the conditioning direction — always keep the prior (base rate) in both numerator and denominator.',
      'Disjoint events with positive probability are maximally dependent; pairwise independence does NOT imply mutual independence.',
    ],
    blocks: [
      { type: 'h2', text: '1. Conditional probability as updating your universe' },
      {
        type: 'p',
        text: 'Before learning any new evidence, the whole sample space $S$ is alive. The moment you observe that event $B$ occurred (assuming $P(B) > 0$), every outcome outside $B$ becomes impossible, and every outcome inside $B$ keeps the same *relative* proportions — just scaled up by $1 / P(B)$ so the probabilities inside $B$ sum back to $1$:',
      },
      { type: 'math', tex: 'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}' },
      {
        type: 'p',
        text: 'Crucially, for a *fixed* event $B$, the function $A \\mapsto P(A \\mid B)$ obeys **all three Kolmogorov axioms**! That means every theorem from Chapter 1 works inside a conditional world: $P(A^c \\mid B) = 1 - P(A \\mid B)$, inclusion-exclusion holds given $B$, and so on. Just keep the conditioning bar fixed on the right.',
      },
      {
        type: 'p',
        text: 'Multiplying both sides by $P(B)$ yields the **multiplication rule**, which chains cleanly across sequential stages without replacement:',
      },
      {
        type: 'math',
        tex: 'P(A_1 \\cap A_2 \\cap A_3) = P(A_1)\\, P(A_2 \\mid A_1)\\, P(A_3 \\mid A_1 \\cap A_2)',
      },
      { type: 'h2', text: '2. Law of Total Probability (LTP) and Bayes rule' },
      {
        type: 'p',
        text: 'A collection of events $A_1, \\dots, A_k$ is a **partition** of $S$ if they are disjoint and their union equals all of $S$ (every outcome falls in *exactly one* $A_i$). Splitting any event $B$ across that partition gives the **Law of Total Probability**:',
      },
      { type: 'math', tex: 'P(B) = \\sum_{i=1}^k P(B \\cap A_i) = \\sum_{i=1}^k P(A_i)\\, P(B \\mid A_i)' },
      {
        type: 'p',
        text: 'LTP is a weighted average of the conditional probabilities $P(B \\mid A_i)$ weighted by the priors $P(A_i)$. Now combine $P(A_j \\mid B) = P(A_j \\cap B)/P(B)$ with LTP to get **Bayes rule** — the exact formula for flipping the conditioning arrow:',
      },
      {
        type: 'math',
        tex: 'P(A_j \\mid B) = \\frac{P(A_j)\\, P(B \\mid A_j)}{\\sum_{i=1}^k P(A_i)\\, P(B \\mid A_i)}',
      },
      {
        type: 'p',
        text: 'Think of **posterior $\\propto$ prior $\\times$ likelihood**. Often it is even easier to work in **odds form**: for two hypotheses $H$ and $H^c$, $\\frac{P(H|E)}{P(H^c|E)} = \\frac{P(H)}{P(H^c)} \\cdot \\frac{P(E|H)}{P(E|H^c)}$. The denominator $P(E)$ cancels completely!',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1: UC Berkeley Stat 134 random-coin midterm',
        body: [
          'Coin 1 lands Heads with probability $p_1 = 0.2$; Coin 2 lands Heads with probability $p_2 = 0.8$. Pick a coin uniformly ($P(C_1) = P(C_2) = 1/2$) and flip it 3 times. Suppose you see $Y = 2$ heads.',
          '(a) **Find $P(Y = 2)$ via LTP:** Given $C_1$, $P(Y=2 \\mid C_1) = \\binom{3}{2}(0.2)^2(0.8)^1 = 3(0.032) = 0.096$. Given $C_2$, $P(Y=2 \\mid C_2) = \\binom{3}{2}(0.8)^2(0.2)^1 = 3(0.128) = 0.384$. Averaging with weights $1/2$ gives $P(Y = 2) = 0.5(0.096 + 0.384) = 0.240$.',
          '(b) **Find $P(C_1 \\mid Y = 2)$ via Bayes:** $\\frac{0.5 \\cdot 0.096}{0.240} = \\frac{0.096}{0.480} = 0.20$. Notice $\\binom{3}{2}$ and $0.5$ both cancel — only $p_i^2(1-p_i)$ matters!',
          '(c) **Sanity check:** Seeing more heads than tails favors the heads-biased Coin 2, so Coin 1 drops from prior $0.50$ down to posterior $0.20$.',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: urn transfer without replacement',
        body: [
          'Urn 1 holds 3 red, 2 blue. Urn 2 holds 1 red, 4 blue. Transfer one random ball from Urn 1 to Urn 2, then draw one from Urn 2. Find $P(R_2)$.',
          'Partition on the transferred ball ($R_1$ or $B_1$): if $R_1$ (prob $3/5$), Urn 2 now holds 2 red of 6. If $B_1$ (prob $2/5$), Urn 2 holds 1 red of 6.',
          'By LTP: $P(R_2) = \\frac{3}{5}\\cdot\\frac{2}{6} + \\frac{2}{5}\\cdot\\frac{1}{6} = \\frac{8}{30} = \\frac{4}{15}$. Notice we can also reverse-ask $P(R_1 \\mid R_2)$ using Bayes: $\\frac{6/30}{8/30} = \\frac{3}{4}$!',
        ],
      },
      { type: 'h2', text: '3. Independence, disjointness, and subtle traps' },
      {
        type: 'p',
        text: 'Events $A$ and $B$ are **independent** when $P(A \\cap B) = P(A)P(B)$ (equivalently, $P(A \\mid B) = P(A)$ whenever $P(B) > 0$: learning $B$ changes nothing about $A$). Independence automatically extends to complements: if $A \\perp B$, then $A^c \\perp B$, $A \\perp B^c$, and $A^c \\perp B^c$.',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Three traps that cost easy points on Midterm 1',
        body: [
          '1. **Disjoint $\\ne$ independent:** If $A$ and $B$ are disjoint with $P(A), P(B) > 0$, then $P(A \\cap B) = 0 \\ne P(A)P(B)$. Knowing $B$ occurred guarantees $A$ did NOT — maximum dependence!',
          '2. **Pairwise $\\ne$ mutual independence:** Toss two fair coins. Let $A$ = {1st H}, $B$ = {2nd H}, $C$ = {both match}. Every pair has intersection probability $1/4 = (1/2)(1/2)$, so they are pairwise independent. Yet $P(A \\cap B \\cap C) = P(\\{HH\\}) = 1/4 \\ne 1/8 = P(A)P(B)P(C)$!',
          '3. **Conditional independence $\\ne$ marginal independence:** Flip a mystery coin (either fair or double-headed). Given *which* coin you picked, flips 1 and 2 are independent. Marginally, seeing Heads on flip 1 raises your belief it’s double-headed, so Heads on flip 2 becomes *more* likely!',
        ],
      },
      {
        type: 'p',
        text: '**Symmetry shortcut for sequential draws:** Deal a shuffled 52-card deck face down. What is the probability the 17th card is an Ace *without looking at cards 1–16*? Because every permutation of the 52 cards is equally likely, the marginal distribution of the 17th card is identical to the 1st card: $4/52 = 1/13$. Only start conditioning when earlier cards are actually observed!',
      },
    ],
  },

  'ch3-discrete': {
    moduleId: 'ch3-discrete',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 3 (Stat 110 Lectures 7–9). Learn the physical "story" of every distribution so you recognize it immediately in word problems.',
    keyTakeaways: [
      'A random variable $X$ maps outcomes in $S$ to real numbers; $p_X(x) = P(X=x)$ sums to $1$.',
      'CDF $F(x) = P(X \\le x)$ is right-continuous and inclusive — watch strict vs non-strict inequalities at integer jumps!',
      'Binomial draws WITH replacement (independent trials); Hypergeometric draws WITHOUT replacement.',
      'Stat 110 defines $\\text{Geom}(p)$ as failures before 1st hit ($0, 1, \\dots$); Pitman/Stat 134 defines it as total trials ($1, 2, \\dots$).',
    ],
    blocks: [
      { type: 'h2', text: '1. What a random variable actually is (PMF and CDF)' },
      {
        type: 'p',
        text: 'A **random variable (RV)** $X : S \\to \\mathbb{R}$ assigns a numerical measurement to every outcome in the sample space (for instance, the number of Heads in 5 flips). Once defined, $X$ induces a probability distribution on the real line.',
      },
      {
        type: 'p',
        text: 'For a **discrete** RV (one taking finitely or countably many values), its **probability mass function (PMF)** is $p_X(x) = P(X = x)$, satisfying $p_X(x) \\ge 0$ and $\\sum_x p_X(x) = 1$. Its **cumulative distribution function (CDF)** accumulates probability up to and *including* $x$:',
      },
      { type: 'math', tex: 'F_X(x) = P(X \\le x) = \\sum_{t \\le x} p_X(t)' },
      {
        type: 'p',
        text: 'Every CDF is non-decreasing, goes to $0$ as $x \\to -\\infty$, goes to $1$ as $x \\to +\\infty$, and is right-continuous. For an integer-valued RV, memorize these three exact jump formulas so you never drop an endpoint by 1:',
      },
      {
        type: 'math',
        tex: 'P(a < X \\le b) = F(b) - F(a), \\qquad P(X = k) = F(k) - F(k-1), \\qquad P(X \\ge k) = 1 - F(k-1)',
      },
      { type: 'h2', text: '2. The five core discrete distributions (and their stories)' },
      {
        type: 'table',
        headers: ['Distribution', 'Story & support', 'PMF'],
        rows: [
          ['$\\text{Bern}(p)$', '1 trial, $1$ if success else $0$ ($\\{0,1\\}$)', '$p^x(1-p)^{1-x}$'],
          ['$\\text{Bin}(n, p)$', 'Successes in $n$ indep. trials ($0\\dots n$)', '$\\binom{n}{k} p^k (1-p)^{n-k}$'],
          ['$\\text{HGeom}(w, b, n)$', 'White count in $n$ draws w/o replacement', '$\\frac{\\binom{w}{k}\\binom{b}{n-k}}{\\binom{w+b}{n}}$'],
          ['$\\text{Geom}(p)$ (110)', 'Failures before 1st hit ($0, 1, 2, \\dots$)', '$(1-p)^k p$'],
          ['$\\text{FS}(p)$ / $\\text{Geom}_1(p)$', 'Total trials to 1st hit ($1, 2, 3, \\dots$)', '$(1-p)^{k-1} p$'],
          ['$\\text{NBin}(r, p)$ (110)', 'Failures before $r$-th hit ($0, 1, 2, \\dots$)', '$\\binom{k+r-1}{r-1} p^r (1-p)^k$'],
        ],
      },
      {
        type: 'p',
        text: '**Deriving Negative Binomial without memorizing:** Suppose we ask for the probability that the $r$-th success happens on the **$n$-th trial** (total trials convention, $n \\ge r$). That event requires TWO independent things: (1) exactly $r - 1$ successes in the *first* $n - 1$ trials (in $\\binom{n-1}{r-1}$ ways), and (2) the $n$-th trial itself MUST be a success! Multiplying gives $\\binom{n-1}{r-1} p^{r-1}(1-p)^{n-r} \\cdot p = \\binom{n-1}{r-1} p^r(1-p)^{n-r}$. Set $k = n - r$ (number of failures) and you get Stat 110’s exact formula $\\binom{k+r-1}{r-1} p^r (1-p)^k$!',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Critical Stat 110 vs Pitman/Stat 134 trap: the +1 shift',
        body: [
          'In **Stat 110** (Blitzstein & Hwang), $\\text{Geom}(p)$ starts at $0$ (failures before the 1st success, mean $\\frac{1-p}{p}$). Total trials including the success is called **First Success** $\\text{FS}(p)$ (mean $\\frac{1}{p}$).',
          'In **UC Berkeley Stat 134** (Pitman), $\\text{Geometric}(p)$ starts at $1$ (total trials, mean $\\frac{1}{p}$), and $\\text{Negative Binomial}(r, p)$ starts at $r$ (total trials, mean $\\frac{r}{p}$).',
          'Notice that adding a constant ($+1$ or $+r$) shifts the mean up but leaves **variance completely unchanged**: $\\text{Var}(\\text{Geom}) = \\frac{1-p}{p^2}$ and $\\text{Var}(\\text{NBin}) = \\frac{r(1-p)}{p^2}$ under both conventions!',
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example: Binomial vs Hypergeometric intuition',
        body: [
          'A batch of 12 microchips has 4 defective ($p = 4/12 = 1/3$). Draw 3 chips. Find $P(X = 2)$ under both models.',
          'With replacement ($\\text{Bin}(3, 1/3)$): $\\binom{3}{2}(1/3)^2(2/3)^1 = \\frac{6}{27} = \\frac{2}{9} \\approx 0.2222$.',
          'Without replacement ($\\text{HGeom}(4, 8, 3)$): $\\frac{\\binom{4}{2}\\binom{8}{1}}{\\binom{12}{3}} = \\frac{6 \\cdot 8}{220} = \\frac{48}{220} = \\frac{12}{55} \\approx 0.2182$.',
          'When population size $N$ is huge compared to sample size $n$ (say $N = 10{,}000$, $n = 10$), drawing without replacement barely shifts the remaining ratio, so Hypergeometric converges right onto Binomial!',
        ],
      },
      { type: 'h2', text: '3. Independence of random variables and $\\min/\\max$ tricks' },
      {
        type: 'p',
        text: 'Random variables $X$ and $Y$ are **independent** when every event involving $X$ is independent of every event involving $Y$: $P(X = x, Y = y) = P(X = x)P(Y = y)$ for all $(x, y)$. This immediately makes $\\min$ and $\\max$ clean because:',
      },
      {
        type: 'math',
        tex: 'P(\\min(X, Y) \\ge k) = P(X \\ge k)\\, P(Y \\ge k), \\qquad P(\\max(X, Y) \\le k) = P(X \\le k)\\, P(Y \\le k)',
      },
      {
        type: 'p',
        text: 'Apply that to independent $T_1 \\sim \\text{FS}(p_1)$ and $T_2 \\sim \\text{FS}(p_2)$: $P(\\min(T_1, T_2) \\ge k) = (1-p_1)^{k-1}(1-p_2)^{k-1} = (1 - (p_1+p_2-p_1 p_2))^{k-1}$. That proves $\\min(T_1, T_2)$ is itself a First Success RV with combined success probability $p_1 + p_2 - p_1 p_2$!',
      },
    ],
  },
};
