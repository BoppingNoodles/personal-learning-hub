import type { ModuleLecture } from '../../types';

export const LECTURES_CH4_TO_6: Record<string, ModuleLecture> = {
  'ch4-expectation': {
    moduleId: 'ch4-expectation',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 4 (Stat 110 Lectures 10–13). If you only master ONE superpower for UC Berkeley Stat 134, make it Indicator Variables + Linearity!',
    keyTakeaways: [
      'Expectation $E[X]$ is the exact long-run version of `np.mean(simulated_values)` from Data 8.',
      'Linearity $E[X + Y] = E[X] + E[Y]$ holds ALWAYS — even when $X$ and $Y$ are deeply entangled.',
      'An indicator variable $I_A$ is just a 0/1 one-hot column from Data 100, and its average is $P(A)$.',
      'Variance measures spread around the mean; independent variances ADD even when subtracting ($\\text{Var}(X - Y) = \\text{Var}(X) + \\text{Var}(Y)$).',
    ],
    blocks: [
      { type: 'h2', text: '1. Expectation = exact balance point (no simulation needed)' },
      {
        type: 'p',
        text: 'In Data 8, if you rolled a fair die 10,000 times and took `np.mean(rolls)`, you got something right around `3.5`. **Expected value** $E[X]$ is that exact theoretical average: multiply each possible value by its probability and add them up:',
      },
      { type: 'math', tex: 'E[X] = \\sum_x x \\cdot P(X = x)' },
      {
        type: 'p',
        text: 'For a fair die, $E[X] = 1(1/6) + 2(1/6) + 3(1/6) + 4(1/6) + 5(1/6) + 6(1/6) = 3.5$. Notice $E[X]$ does not have to be a value the die can actually roll — it is the physical balance point (center of mass) of the probability histogram.',
      },
      { type: 'h2', text: '2. The Stat 134 superpower: Indicators + Linearity' },
      {
        type: 'p',
        text: 'In Data 100, you created binary `0/1` indicator (one-hot) columns all the time — e.g., `1` if a row is "San Francisco", `0` otherwise. When you take `.mean()` of a `0/1` column, you get the *proportion* of 1s. Same exact fact here: define $I_A = 1$ if event $A$ happens and $0$ otherwise. Then:',
      },
      { type: 'math', tex: 'E[I_A] = 1 \\cdot P(A) + 0 \\cdot P(A^c) = P(A)' },
      {
        type: 'p',
        text: 'Now pair that with **linearity of expectation**: $E[X + Y] = E[X] + E[Y]$ is **always true, even when $X$ and $Y$ are NOT independent**. This turns nightmares into 2-line answers:',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example: 5 people grab random hats — expected matches?',
        body: [
          'Computing the full PMF for 0, 1, 2, 3, 4, 5 matches would take a whole page of counting. Instead, make 5 indicator variables: let $I_i = 1$ if person $i$ gets their own hat, else $0$.',
          'Total matches = $I_1 + I_2 + I_3 + I_4 + I_5$.',
          'Are the $I_i$ independent? No! If 4 people already got their own hats, the 5th person *must* get theirs too. Does linearity care? **Not at all!**',
          'Each person’s individual chance of matching is $P(I_i = 1) = 1/5$. So $E[\\text{matches}] = \\frac{1}{5} + \\frac{1}{5} + \\frac{1}{5} + \\frac{1}{5} + \\frac{1}{5} = 1$!',
        ],
      },
      {
        type: 'check',
        question: 'You toss 4 balls independently into 3 bins (equally likely). What is the expected number of **empty** bins?',
        hint: 'Make 3 indicator variables $I_1, I_2, I_3$ where $I_j = 1$ if bin $j$ is empty. What is the chance all 4 balls miss bin 1?',
        answer: 'Each ball misses bin 1 with prob $2/3$, so all 4 miss with prob $(2/3)^4 = 16/81$. By linearity across all 3 bins: $E[\\text{empty}] = 3 \\times \\frac{16}{81} = \\frac{16}{27} \\approx 0.593$ bins.',
      },
      {
        type: 'p',
        text: '**Coupon Collector (another classic):** Suppose a cereal brand puts 1 of 4 random stickers inside each box. How many boxes do you expect to buy to collect all 4? Break it into stages:',
      },
      {
        type: 'ul',
        items: [
          'Stage 1 (get your 1st new sticker): guaranteed on box 1 $\\longrightarrow$ average **1** box.',
          'Stage 2 (get a 2nd different one): $3/4$ chance each box is new $\\longrightarrow$ average **$4/3$** boxes.',
          'Stage 3 (get a 3rd): $2/4$ chance each box is new $\\longrightarrow$ average **$4/2 = 2$** boxes.',
          'Stage 4 (get the last one): $1/4$ chance each box is new $\\longrightarrow$ average **$4/1 = 4$** boxes.',
        ],
      },
      {
        type: 'p',
        text: 'Add them up: $1 + 4/3 + 2 + 4 = 8.33$ boxes! In general, for $n$ stickers, $E[T] = n\\left(1 + \\frac{1}{2} + \\dots + \\frac{1}{n}\\right)$.',
      },
      { type: 'h2', text: '3. Transforming values (LOTUS) and measuring spread (Variance)' },
      {
        type: 'p',
        text: 'If you want $E[X^2]$, just replace $x$ with $x^2$ inside the sum: $E[X^2] = \\sum_x x^2 P(X = x)$ (this shortcut is nicknamed **LOTUS**). Watch out: $E[X^2]$ is **NOT** $(E[X])^2$! In fact, the difference between them is the exact formula for **variance** (the theoretical version of Data 8’s `np.var`):',
      },
      {
        type: 'math',
        tex: '\\text{Var}(X) = E[(X - \\mu)^2] = E[X^2] - (E[X])^2, \\qquad \\text{SD}(X) = \\sqrt{\\text{Var}(X)}',
      },
      {
        type: 'p',
        text: 'Three rules for variance you will use every single week:',
      },
      {
        type: 'ul',
        items: [
          '**Adding a constant does nothing to spread:** $\\text{Var}(X + 10) = \\text{Var}(X)$.',
          '**Multiplying squares the variance:** $\\text{Var}(3X) = 9\\,\\text{Var}(X)$ (SD triples, variance multiplies by $3^2$).',
          '**Independent variances ALWAYS add (even when subtracting!):** If $X \\perp Y$, $\\text{Var}(aX - bY) = a^2\\text{Var}(X) + b^2\\text{Var}(Y)$. Subtracting two random noises still makes the result *more* noisy, not less!',
        ],
      },
      {
        type: 'check',
        question: 'Independent $X$ and $Y$ have $\\text{Var}(X) = 2$ and $\\text{Var}(Y) = 5$. What is $\\text{Var}(3X - 2Y + 7)$?',
        hint: 'Drop the constant $7$, square BOTH coefficients (including $-2$), and add!',
        answer: '$3^2(2) + (-2)^2(5) + 0 = 9(2) + 4(5) = 18 + 20 = 38$.',
      },
      { type: 'h2', text: '4. The Poisson distribution (counting rare random events)' },
      {
        type: 'p',
        text: 'Suppose you get emails randomly throughout an hour at an average rate of $\\lambda = 4$ per hour. You could chop the hour into 3,600 seconds and model each second as a tiny $\\text{Bern}(4/3600)$ trial — giving $\\text{Bin}(3600, 4/3600)$. When $n$ gets huge and $p$ gets tiny with average $\\lambda = np$ fixed, the Binomial histogram locks right onto the **Poisson** distribution (test this in the Interactive Lab tab!):',
      },
      {
        type: 'math',
        tex: 'P(X = k) = \\frac{e^{-\\lambda} \\lambda^k}{k!}, \\qquad E[X] = \\lambda, \\qquad \\text{Var}(X) = \\lambda',
      },
      {
        type: 'p',
        text: 'Two super helpful Poisson facts for Stat 134 exams: (1) adding two independent Poissons gives another Poisson with added rates ($\\lambda_1 + \\lambda_2$); (2) if $N \\sim \\text{Pois}(\\mu)$ letters are tossed randomly into $k$ bins, each bin independently behaves like $\\text{Pois}(\\mu / k)$ — so the chance a bin is empty is $e^{-\\mu/k}$, and expected empty bins = $k e^{-\\mu/k}$!',
      },
      {
        type: 'details',
        title: 'Go deeper (optional): Poisson conditioning & Hypergeometric variance',
        body: [
          '**Binomial given a Poisson sum:** For independent $X \\sim \\text{Pois}(\\lambda_1)$ and $Y \\sim \\text{Pois}(\\lambda_2)$, if someone tells you $X + Y = n$, then $X \\mid (X+Y=n) \\sim \\text{Bin}\\!\\left(n, \\frac{\\lambda_1}{\\lambda_1+\\lambda_2}\\right)$ — every arrival independently came from stream 1 with probability $\\lambda_1/(\\lambda_1+\\lambda_2)$.',
          '**Hypergeometric variance:** Drawing $n$ balls without replacement from $N$ total shrinks the Binomial variance slightly by the finite-population correction: $\\text{Var}(X) = np(1-p) \\cdot \\frac{N-n}{N-1}$.',
        ],
      },
    ],
  },

  'ch5-continuous': {
    moduleId: 'ch5-continuous',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 5 (Stat 110 Lectures 14–16). This connects directly to Data 8’s density histograms — probability is now AREA, not bar height!',
    keyTakeaways: [
      'Just like Data 8 density histograms, probability for a continuous RV is **area under the curve** (an integral).',
      'Height $f(x)$ CAN exceed 1! And the chance of landing on one exact number $P(X = c)$ is always $0$.',
      'Exponential is memoryless: waiting 5 extra minutes feels identical whether you waited 0 minutes or 100 minutes.',
      'In $\\mathcal{N}(\\mu, \\sigma^2)$, the second number is **variance** — divide by SD $\\sigma = \\sqrt{\\sigma^2}$ when converting to $Z$!',
    ],
    blocks: [
      { type: 'h2', text: '1. Density curves = smooth Data 8 histograms' },
      {
        type: 'p',
        text: 'Remember Data 8’s strict rule for density histograms? **The area of a bar — not its height — equals the percent of data inside it.** Continuous random variables are the exact same idea with infinitely thin bars, turning the histogram into a smooth **PDF** (probability density function) $f(x)$ whose total area equals $1$:',
      },
      {
        type: 'math',
        tex: 'P(a < X < b) = \\int_a^b f(x)\\,dx = F(b) - F(a), \\qquad f(x) = F\'(x)',
      },
      {
        type: 'p',
        text: 'Two instant consequences: (1) **$f(x)$ can be taller than 1** (a flat uniform curve on $[0, 0.5]$ has height $2$ so that width $\\times$ height $= 0.5 \\times 2 = 1$). (2) The area of a single zero-width line is $0$, so $P(X = 3) = 0$ — which means $<$ and $\\le$ give the *exact same* answer for continuous RVs! (No more worrying about off-by-1 endpoints like in Chapter 3!)',
      },
      {
        type: 'p',
        text: 'Expectation and variance simply swap `sum` for `integral`: $E[X] = \\int x f(x)\\,dx$ and $E[g(X)] = \\int g(x) f(x)\\,dx$. The **median** $m$ is the point that cuts the area in half: $F(m) = 1/2$.',
      },
      {
        type: 'check',
        question: 'Suppose $X$ has density $f(x) = c x$ on the interval $[0, 2]$ (a right triangle) and $0$ everywhere else. What constant $c$ makes the total area equal $1$?',
        hint: 'Area of a triangle is $\\frac{1}{2} \\times \\text{base} \\times \\text{height}$, or integrate $\\int_0^2 cx\\,dx = 1$.',
        answer: 'Base = $2$, height at $x=2$ is $2c$. Area = $\\frac{1}{2}(2)(2c) = 2c = 1 \\implies c = \\frac{1}{2}$. (Calculus check: $\\left[\\frac{c}{2}x^2\\right]_0^2 = 2c = 1$.)',
      },
      { type: 'h2', text: '2. Uniform and Exponential (waiting times)' },
      {
        type: 'p',
        text: '**Uniform** $\\text{Unif}(a, b)$ is a flat rectangle on $(a, b)$: height $\\frac{1}{b-a}$, average $\\frac{a+b}{2}$, variance $\\frac{(b-a)^2}{12}$.',
      },
      {
        type: 'p',
        text: '**Exponential** $\\text{Exp}(\\lambda)$ models the continuous *waiting time* until the next random Poisson event (like waiting for the next email or bus). Parameter $\\lambda$ is the **rate** (events per unit time) — higher rate means shorter waits:',
      },
      {
        type: 'math',
        tex: 'f(x) = \\lambda e^{-\\lambda x}, \\quad P(X > x) = e^{-\\lambda x}, \\quad E[X] = \\frac{1}{\\lambda}, \\quad \\text{Var}(X) = \\frac{1}{\\lambda^2}',
      },
      {
        type: 'p',
        text: 'Its signature party trick is **memorylessness**: if a bus arrives at rate $\\lambda$ and you’ve already waited 10 minutes, the chance you wait *another* 5 minutes is the exact same as starting fresh: $P(X > 15 \\mid X > 10) = P(X > 5) = e^{-5\\lambda}$. (Check the Interactive Lab tab to slice an Exp curve and watch it match itself!)',
      },
      {
        type: 'p',
        text: '**Competing clocks:** Suppose two independent servers fail at times $T_1 \\sim \\text{Exp}(\\lambda_1)$ and $T_2 \\sim \\text{Exp}(\\lambda_2)$. The **first** failure happens at rate $\\lambda_1 + \\lambda_2$ (average wait $\\frac{1}{\\lambda_1 + \\lambda_2}$), and Server 1 fails first with probability $\\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}$ — simply its share of the total rate!',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Rate vs scale warning',
        body: [
          'Both **Stat 110** and **Stat 134 (Pitman)** write $\\text{Exp}(\\lambda)$ using the **rate** $\\lambda$ (mean $1/\\lambda$). Watch out if you check answers in Python `scipy.stats.expon`, which uses **scale** $= 1/\\lambda$.',
        ],
      },
      { type: 'h2', text: '3. Normal curves, standard units ($Z$), and $\\Phi(z)$' },
      {
        type: 'p',
        text: 'In Data 8 you converted any Normal curve into **standard units**: $z = \\frac{x - \\text{average}}{\\text{SD}}$. In Stat 134, we write the standard Normal CDF (area to the left of $z$) with the Greek letter **$\\Phi(z)$** (pronounced "fee of z"): $\\Phi(z) = P(Z \\le z)$.',
      },
      {
        type: 'ul',
        items: [
          'Area between $a$ and $b$: $P(a < X < b) = \\Phi\\!\\left(\\frac{b-\\mu}{\\sigma}\\right) - \\Phi\\!\\left(\\frac{a-\\mu}{\\sigma}\\right)$.',
          'Symmetry around $0$: $\\Phi(-z) = 1 - \\Phi(z)$ (e.g., $\\Phi(0) = 0.5$, $\\Phi(1) \\approx 0.84$, $\\Phi(2) \\approx 0.977$).',
          'Watch out: **Stat 134 writes $\\mathcal{N}(\\mu, \\sigma^2)$ with variance second**, so for $\\mathcal{N}(10, 16)$ the SD is $\\sigma = \\sqrt{16} = 4$ (NOT $16$!).',
        ],
      },
      {
        type: 'p',
        text: 'When approximating an integer-valued Binomial $X \\sim \\text{Bin}(n, p)$ with a smooth Normal curve, widen the interval by $0.5$ on each side so you capture the entire bars for the endpoints (**continuity correction**): $P(10 \\le X \\le 15) \\approx P(9.5 < Y < 15.5)$.',
      },
      {
        type: 'details',
        title: 'Go deeper (optional): heavy-tailed Pareto & simulating from Unif(0, 1)',
        body: [
          '**Heavy tails:** The density $f(z) = 1/z^2$ for $z \\ge 1$ integrates to $1$ and has a completely normal median ($m = 2$), yet its expected value $\\int_1^\\infty z \\cdot (1/z^2)\\,dz = \\int_1^\\infty (1/z)\\,dz = \\infty$! Always check convergence on infinite supports.',
          '**Universality of the Uniform:** For any continuous CDF $F$ and $U \\sim \\text{Unif}(0, 1)$, $F^{-1}(U)$ has distribution $F$. For Exponential, solving $1 - e^{-\\lambda x} = u$ gives $x = -\\ln(1-u)/\\lambda$ — that is literally how Python generates random exponential numbers under the hood!',
        ],
      },
    ],
  },

  'ch6-mgf': {
    moduleId: 'ch6-mgf',
    estimatedMinutes: 30,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 6 (Stat 110 Lectures 17–18). Think of an MGF as a "fingerprint" of a distribution — you don’t need to love calculus to master the 3 exam tricks here!',
    keyTakeaways: [
      'The MGF $M_X(t) = E[e^{tX}]$ is a "fingerprint" function whose derivatives at $t = 0$ spit out $E[X], E[X^2], E[X^3], \\dots$.',
      'Always watch the $2!$ when reading a Taylor series: if $M(t) = 1 + at + bt^2 + \\dots$, then $E[X^2] = 2b$, NOT $b$!',
      'Multiplying MGFs of independent RVs gives the MGF of their sum — bypassing ugly integrals.',
      'Two distributions with the same MGF near $t = 0$ MUST be the exact same distribution.',
    ],
    blocks: [
      { type: 'h2', text: '1. What on earth is an MGF (in plain English)?' },
      {
        type: 'p',
        text: 'Nothing like this appeared in Data 8, so let’s motivate it simply. Computing $E[X^2]$, $E[X^3]$, and sums of two random variables by hand can take pages of algebra. A **moment generating function (MGF)** is a clever trick that packs *every single moment* ($E[X], E[X^2], E[X^3], \\dots$) into one single function of a dummy variable $t$:',
      },
      {
        type: 'math',
        tex: 'M_X(t) = E[e^{tX}] = 1 + E[X]\\,t + \\frac{E[X^2]}{2!}\\,t^2 + \\frac{E[X^3]}{3!}\\,t^3 + \\cdots',
      },
      {
        type: 'p',
        text: 'Here $t$ is just a placeholder variable (like $x$ in a Taylor series from calculus). Take the 1st derivative and plug in $t = 0$: every term with $t$ disappears, leaving **$M_X\'(0) = E[X]$**! Take the 2nd derivative at $t = 0$: **$M_X\'\'(0) = E[X^2]$**! (Try moving the slider in the Interactive Lab tab — the slope of the tangent line right at $(0, 1)$ is literally $E[X]$!)',
      },
      {
        type: 'check',
        question: 'Suppose someone hands you an MGF whose expansion near $0$ is $M_X(t) = 1 + 3t + 8t^2 + \\dots$. What are $E[X]$, $E[X^2]$, and $\\text{Var}(X)$?',
        hint: 'Match $8t^2$ against $\\frac{E[X^2]}{2!}t^2$ — don’t forget to multiply by $2! = 2$!',
        answer: '$E[X] = 3$. Since $\\frac{E[X^2]}{2} = 8$, we get $E[X^2] = 16$. Therefore $\\text{Var}(X) = 16 - 3^2 = 7$.',
      },
      { type: 'h2', text: '2. The two superpowers: fingerprints and adding independent RVs' },
      {
        type: 'p',
        text: 'Think of an MGF as a **unique barcode**: if two random variables have the same MGF near $t = 0$, they MUST have the exact same distribution (no extra proof needed!). And when you add two **independent** random variables $X + Y$, exponent rules turn addition into multiplication: $e^{t(X+Y)} = e^{tX}e^{tY}$, so:',
      },
      {
        type: 'math',
        tex: 'M_{X+Y}(t) = M_X(t) \\cdot M_Y(t), \\qquad M_{aX+b}(t) = e^{bt} M_X(at)',
      },
      {
        type: 'p',
        text: 'Memorize just these 4 core barcodes — they cover almost every Stat 134 Midterm 2 MGF question:',
      },
      {
        type: 'table',
        headers: ['Distribution', 'MGF barcode $M_X(t)$', 'Spotting tip'],
        rows: [
          ['$\\text{Bin}(n, p)$', '$(1 - p + pe^t)^n$', 'Power of $n$ around $1 - p + pe^t$'],
          ['$\\text{Pois}(\\lambda)$', '$e^{\\lambda(e^t - 1)}$', 'An $e$ inside an $e$!'],
          ['$\\text{Gamma}(r, \\lambda)$', '$\\left(\\frac{\\lambda}{\\lambda - t}\\right)^r$ ($t < \\lambda$)', 'Fraction with $\\lambda - t$ in denominator ($r=1$ is Exp)'],
          ['$\\mathcal{N}(\\mu, \\sigma^2)$', '$e^{\\mu t + \\frac{1}{2}\\sigma^2 t^2}$', 'Quadratic in $t$ — double the $t^2$ coeff for $\\sigma^2$!'],
        ],
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example: why independent Normals add cleanly',
        body: [
          'Suppose $X \\sim \\mathcal{N}(2, 9)$ and $Y \\sim \\mathcal{N}(5, 16)$ are independent. Multiply their MGFs:',
          '$M_{X+Y}(t) = e^{2t + 4.5t^2} \\cdot e^{5t + 8t^2} = e^{(2+5)t + (4.5+8)t^2} = e^{7t + 12.5t^2}$.',
          'Match the barcode: mean $= 7$, and $\\frac{1}{2}\\sigma^2 = 12.5 \\implies \\sigma^2 = 25$. So $X + Y \\sim \\mathcal{N}(7, 25)$ — proved in two lines of high-school exponent rules!',
        ],
      },
      {
        type: 'details',
        title: 'Go deeper (optional): deriving the Exponential MGF & domain limits',
        body: [
          'For $X \\sim \\text{Exp}(\\lambda)$: $M_X(t) = \\int_0^\\infty e^{tx}\\lambda e^{-\\lambda x}\\,dx = \\lambda \\int_0^\\infty e^{-(\\lambda - t)x}\\,dx$.',
          'That integral only converges to a finite number if the exponent is negative — i.e., **if $t < \\lambda$**. Evaluating gives $\\frac{\\lambda}{\\lambda - t}$. Raise that to the power $r$ (adding $r$ independent Exponentials) and you instantly discover the $\\text{Gamma}(r, \\lambda)$ MGF!',
        ],
      },
    ],
  },
};
