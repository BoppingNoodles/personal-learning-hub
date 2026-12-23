import type { ModuleLecture } from '../../types';

export const LECTURES_CH1_TO_3: Record<string, ModuleLecture> = {
  'ch1-counting': {
    moduleId: 'ch1-counting',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 1 (Stat 110 Lectures 1–3). Take your time with the tiny examples — once the counting instinct clicks, formulas become optional.',
    keyTakeaways: [
      'Stat 134 solves the exact same questions you simulated in Data 8 — just with exact counting instead of running 10,000 loops.',
      'You can only do `# favorable / # total` when every outcome in your list is equally likely.',
      'Every counting problem starts with two plain-English questions: does order matter, and can you repeat items?',
      'Whenever you hear "at least one", flip it immediately to `1 - P(none)`.',
    ],
    blocks: [
      { type: 'h2', text: 'From Data 8 simulation to exact math' },
      {
        type: 'p',
        text: 'In Data 8, whenever you wanted the chance of something — say, rolling a sum of 7 with two dice — you wrote a `for` loop, ran `np.random.choice([1,2,3,4,5,6], 2)` ten thousand times, and saw the answer land near `0.167`. **Stat 134 asks how to get the exact number `1/6` without a computer.**',
      },
      {
        type: 'p',
        text: 'Before touching any formula, let’s decode the shorthand symbols you will see throughout the course:',
      },
      {
        type: 'table',
        headers: ['Symbol', 'How to read it out loud', 'Tiny example'],
        rows: [
          ['$S$', 'All possible outcomes (sample space)', '1 coin flip: $\\{H, T\\}$'],
          ['$A^c$', '"not $A$" (the complement)', 'If $A = \\{\\text{even}\\}$, $A^c = \\{\\text{odd}\\}$'],
          ['$A \\cup B$', '"$A$ or $B$ (or both)"', 'Heart or King'],
          ['$A \\cap B$', '"$A$ and $B$"', 'Heart AND King = King of Hearts'],
          ['$n!$', 'Multiply $n$ down to $1$', '$4! = 4\\cdot 3\\cdot 2\\cdot 1 = 24$ ($0! = 1$)'],
          ['$\\binom{n}{k}$', '"$n$ choose $k$" (unordered subsets)', '$\\binom{3}{2} = 3$ ways to pick 2 of 3'],
        ],
      },
      { type: 'h2', text: '1. The #1 trap with counting: equally likely outcomes' },
      {
        type: 'p',
        text: 'When every single outcome in your list has the exact same chance, probability is just counting:',
      },
      { type: 'math', tex: 'P(A) = \\frac{\\text{number of outcomes in } A}{\\text{total number of outcomes in } S}' },
      {
        type: 'p',
        text: 'Where do beginners get tripped up? **Picking the wrong list of outcomes.** Suppose you roll two dice and want $P(\\text{sum} = 7)$. The possible sums are $\\{2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12\\}$ — 11 numbers. So is the answer $1/11$? No! Rolling a sum of 2 can only happen one way: $(1, 1)$. Rolling a sum of 7 can happen six ways: $(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)$.',
      },
      {
        type: 'p',
        text: 'The **equally likely** list is all $6 \\times 6 = 36$ ordered pairs `(die 1, die 2)`. Out of those 36 pairs, 6 add up to 7, so $P(\\text{sum} = 7) = 6/36 = 1/6 \\approx 0.167$.',
      },
      {
        type: 'check',
        question: 'You flip 2 fair coins and want $P(\\text{exactly one Head})$. Someone says: "There are 3 outcomes (0 heads, 1 head, 2 heads), so the answer is $1/3$." What went wrong, and what is the real answer?',
        hint: 'Write out all 4 ordered flips `(coin 1, coin 2)`.',
        answer: 'The 3 head counts are NOT equally likely! The equally likely outcomes are $HH, HT, TH, TT$. Two of those four have exactly one head, so the real answer is $2/4 = 1/2$.',
      },
      { type: 'h2', text: '2. Counting without losing your mind: the 2x2 table' },
      {
        type: 'p',
        text: 'First, the one common-sense rule behind *everything*: if Step 1 has $a$ options, and **for each option** Step 2 has $b$ options, there are $a \\times b$ combinations total. For example, 3 shirts and 4 pairs of pants give $3 \\times 4 = 12$ outfits.',
      },
      {
        type: 'p',
        text: 'Now imagine picking **2 letters** from the 3 letters $\\{A, B, C\\}$. Literally listing every case shows why there are 4 different formulas:',
      },
      {
        type: 'table',
        headers: ['Case', 'Actual outcomes for $k=2$ from $\\{A,B,C\\}$', 'Count', 'General formula ($k$ from $n$)'],
        rows: [
          ['Ordered, repeats OK', 'AA, AB, AC, BA, BB, BC, CA, CB, CC', '9', '$n^k$'],
          ['Ordered, no repeats', 'AB, AC, BA, BC, CA, CB', '6', '$n(n-1)\\cdots(n-k+1) = \\frac{n!}{(n-k)!}$'],
          ['Unordered, no repeats', '{A,B}, {A,C}, {B,C}', '3', '$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$'],
          ['Unordered, repeats OK', '{A,A}, {A,B}, {A,C}, {B,B}, {B,C}, {C,C}', '6', '$\\binom{n+k-1}{k}$'],
        ],
      },
      {
        type: 'p',
        text: '**Why does row 3 divide by $k!$?** Look at row 2 vs row 3 above. In row 2 (ordered), we got `AB` and `BA` as two separate items. In row 3 (unordered), `{A, B}` is just *one* group — so row 2 counted every group twice ($2! = 2$ times)! When picking 3 letters, row 2 counts every group $3! = 6$ times (`ABC, ACB, BAC, BCA, CAB, CBA`). Dividing by $k!$ erases the order cleanly.',
      },
      {
        type: 'p',
        text: '**How to understand row 4 (unordered WITH repeats) in 30 seconds:** Suppose you walk into a bagel shop with $n = 3$ flavors (Plain, Sesame, Everything) and buy $k = 4$ bagels. Draw each bagel as a star `*`, and draw `|` bars to separate the 3 flavor bins. You need $3 - 1 = 2$ bars:',
      },
      {
        type: 'ul',
        items: [
          '`* * | * | *` means: 2 Plain, 1 Sesame, 1 Everything.',
          '`| * * * * |` means: 0 Plain, 4 Sesame, 0 Everything.',
          '`* | | * * *` means: 1 Plain, 0 Sesame, 3 Everything.',
        ],
      },
      {
        type: 'p',
        text: 'Every possible bagel order is just a string of $k = 4$ stars and $n - 1 = 2$ bars ($6$ slots total). You just choose which 4 slots get stars: $\\binom{4 + 3 - 1}{4} = \\binom{6}{4} = 15$ orders! (This trick is called **stars and bars**.) If every flavor must get *at least 1* bagel, put 1 bagel in each flavor bin first, then distribute the remaining $k - n$ bagels using the same trick — giving $\\binom{k-1}{n-1}$.',
      },
      {
        type: 'check',
        question: 'A club has 5 CS majors and 4 Stats majors. You pick a random committee of 3 people (no president/roles). How many committees have **2 CS majors and 1 Stats major**?',
        hint: 'Does order matter for a committee without roles? No! Pick the CS majors, then pick the Stats major, and multiply.',
        answer: 'Choose 2 from 5 CS majors: $\\binom{5}{2} = 10$. Choose 1 from 4 Stats majors: $\\binom{4}{1} = 4$. Multiply: $10 \\times 4 = 40$ committees. To turn that into a probability, divide by $\\binom{9}{3} = 84$, giving $40/84 = 10/21 \\approx 0.476$.',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'Rule of thumb for probabilities',
        body: [
          'For a **probability** fraction, you may treat items as ordered OR unordered — both give the exact same fraction! Just never mix them (e.g., ordered numerator with unordered denominator).',
        ],
      },
      { type: 'h2', text: '3. Three easy rules: complements, overlaps, and bounds' },
      {
        type: 'p',
        text: 'You already know the **complement rule** from Data 8: $P(\\text{at least one}) = 1 - P(\\text{none})$. For example, rolling a fair die 4 times, $P(\\text{at least one 6}) = 1 - (5/6)^4 \\approx 0.518$. It is way faster than adding up "exactly 1 six + 2 sixes + 3 sixes + 4 sixes".',
      },
      {
        type: 'p',
        text: 'Next, **overlapping events (inclusion-exclusion):** Imagine a class where 60% of students take CS ($A$), 50% take Stats ($B$), and 20% take both ($A \\cap B$). If you simply add $60\\% + 50\\% = 110\\%$, that’s impossible! Why? You counted the 20% overlap **twice** (once inside CS, once inside Stats). Subtract it once:',
      },
      { type: 'math', tex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = 0.60 + 0.50 - 0.20 = 0.90' },
      {
        type: 'p',
        text: 'And the leftover $1 - 0.90 = 0.10$ is the fraction taking **neither** ($A^c \\cap B^c$). What if someone gives you $P(A) = 0.7$ and $P(B) = 0.6$ without telling you the overlap? Since $P(A \\cup B)$ can never exceed $1.0$, rearrange the formula: $P(A \\cap B) = P(A) + P(B) - P(A \\cup B) \\ge 0.7 + 0.6 - 1 = 0.3$. At least 30% *must* be in both!',
      },
      {
        type: 'check',
        question: 'In a row of 5 chairs, 5 friends sit down at random. What is the probability that two specific friends, Maya and Liam, sit right next to each other?',
        hint: 'Glue Maya and Liam together into one double-wide "block"! How many objects are you lining up now?',
        answer: 'Glue Maya+Liam into 1 block, leaving 4 objects total (the block + 3 others). That gives $4! = 24$ lineups, times $2$ because it could be Maya-Liam or Liam-Maya = $48$ favorable lineups. Total lineups = $5! = 120$. Probability = $48/120 = 2/5 = 0.40$.',
      },
      { type: 'h2', text: '4. Classic midterm problem: keys in a bowl (matching)' },
      {
        type: 'p',
        text: 'Suppose $n$ people toss their keys into a bowl and each draws one uniformly at random without replacement. What is the probability that **at least one** person gets their own keys? Let $A_i$ be the event that person $i$ gets their own keys. We want $P(A_1 \\cup A_2 \\cup \\dots \\cup A_n)$.',
      },
      {
        type: 'p',
        text: 'For **more than two events**, inclusion-exclusion follows the same alternating pattern: **add singles, subtract pairs, add triples, subtract groups of 4, ...** all the way to $n$. By symmetry, every single event has the same probability, every pair has the same probability, every triple has the same probability, and so on:',
      },
      {
        type: 'ul',
        items: [
          '**Singles ($k = 1$):** There are $\\binom{n}{1} = n$ people. Person $i$ gets their own keys with probability $\\frac{(n-1)!}{n!} = \\frac{1}{n}$. Sum: $n \\cdot \\frac{1}{n} = \\mathbf{1}$.',
          '**Pairs ($k = 2$):** There are $\\binom{n}{2}$ pairs. Fix 2 people to get their own keys, then permute the other $n - 2$ keys: probability $= \\frac{(n-2)!}{n!} = \\frac{1}{n(n-1)}$. Sum: $\\binom{n}{2} \\cdot \\frac{1}{n(n-1)} = \\mathbf{\\frac{1}{2!}}$.',
          '**Any group of $k$ people:** There are $\\binom{n}{k}$ ways to pick which $k$ people match, and probability $\\frac{(n-k)!}{n!}$ that *at least* those $k$ all get their own keys. Multiply them and $n!$ cancels completely: $\\frac{n!}{k!(n-k)!} \\cdot \\frac{(n-k)!}{n!} = \\mathbf{\\frac{1}{k!}}$.',
        ],
      },
      {
        type: 'p',
        text: 'Plug those sums into inclusion-exclusion (note that every term simplifies cleanly and does not even depend on $n$ except where it stops):',
      },
      { type: 'math', tex: 'P(\\text{at least one match}) = 1 - \\frac{1}{2!} + \\frac{1}{3!} - \\cdots + \\frac{(-1)^{n-1}}{n!} \\approx 1 - \\frac{1}{e}' },
      {
        type: 'p',
        text: 'Check it visually in the **Interactive Lab** tab — even at $n = 5$ or $n = 6$, the answer is already within $0.001$ of $1 - 1/e \\approx 0.6321$.',
      },
      {
        type: 'check',
        question: 'Use the formula for $n = 3$ people, then double-check by listing all $3! = 6$ permutations of `123` (where `123` means everyone matches).',
        hint: 'Stop the alternating sum at $k = 3$. Which permutations have at least one digit in its home spot?',
        answer: 'Formula: $1 - \\frac{1}{2!} + \\frac{1}{3!} = 1 - \\frac{1}{2} + \\frac{1}{6} = \\frac{4}{6} = \\frac{2}{3}$. By hand: out of `123, 132, 213, 231, 312, 321`, **4** have at least one match (`123, 132, 213, 321`) and only **2** (`231, 312`) have zero matches — giving $4/6 = 2/3$!',
      },
      {
        type: 'details',
        title: 'Go deeper (optional): the 3 probability axioms',
        body: [
          '**The 3 official rules (Kolmogorov axioms):** (1) $P(A) \\ge 0$ and $P(\\emptyset) = 0$; (2) $P(S) = 1$; (3) If events do NOT overlap (disjoint), you can add their probabilities directly: $P(A_1 \\cup A_2 \\cup \\dots) = \\sum P(A_i)$.',
        ],
      },
    ],
  },

  'ch2-condprob': {
    moduleId: 'ch2-condprob',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 2 (Stat 110 Lectures 4–6). Open the Interactive Lab tab right alongside Section 2 — seeing Bayes as two colored rectangles makes it click immediately.',
    keyTakeaways: [
      'Think of $P(A \\mid B)$ as doing Data 8 boolean filtering: `df[df.B == True]["A"].mean()`.',
      'Law of Total Probability splits a question into clean "Case 1 / Case 2" branches and takes a weighted average.',
      'Bayes rule just flips the direction from $P(\\text{evidence} \\mid \\text{cause})$ to $P(\\text{cause} \\mid \\text{evidence})$ — never forget the starting frequency (base rate)!',
      'Disjoint ("cannot both happen") is the exact opposite of independent ("knowing one tells you nothing").',
    ],
    blocks: [
      { type: 'h2', text: '1. Conditional probability = filtering a table' },
      {
        type: 'p',
        text: 'In Data 8 and Data 100, you filtered tables constantly. If someone gives you a DataFrame `df` of 1,000 students and asks "among CS majors, what fraction owns a Mac?", you didn’t divide by 1,000 — you ran `cs = df[df["CS"] == True]` and divided the Mac owners inside `cs` by `len(cs)`.',
      },
      {
        type: 'p',
        text: 'That is **literally** conditional probability. Read the vertical bar `|` as **"given that"** (or "filter the universe down to rows where..."):',
      },
      { type: 'math', tex: 'P(A \\mid B) = \\frac{P(A \\text{ and } B)}{P(B)} = \\frac{P(A \\cap B)}{P(B)}' },
      {
        type: 'p',
        text: 'Multiply both sides by $P(B)$ and you get the **multiplication rule**: $P(A \\cap B) = P(B) \\cdot P(A \\mid B)$. It’s great for drawing *without replacement*. Suppose a bag has 3 red and 2 blue balls (5 total). Draw two without putting the first back. What is the chance of Red, then Blue?',
      },
      {
        type: 'ul',
        items: [
          'First draw is Red: $3/5$.',
          'Now the bag only has 2 red and 2 blue (4 total). Given draw 1 was Red, draw 2 is Blue: $2/4$.',
          'Multiply: $\\frac{3}{5} \\times \\frac{2}{4} = \\frac{6}{20} = 0.30$.',
        ],
      },
      {
        type: 'check',
        question: 'A shuffled 52-card deck is dealt face down. Without looking at any cards, what is the probability the **17th card** is an Ace?',
        hint: 'Are you filtering on any information yet?',
        answer: 'Still $4/52 = 1/13$! You haven’t peeked at the first 16 cards, so by symmetry every slot in a random shuffle is equally likely to be any of the 52 cards.',
      },
      { type: 'h2', text: '2. Breaking problems into cases (Law of Total Probability)' },
      {
        type: 'p',
        text: 'Often a question feels messy directly, so you split it into simple scenarios ("Case 1: ... Case 2: ...") and take a weighted average. Imagine two bags of coins: you pick a bag at random, then flip a coin from it. Overall chance of Heads is just:',
      },
      {
        type: 'math',
        tex: 'P(H) = P(\\text{Bag 1})\\,P(H \\mid \\text{Bag 1}) + P(\\text{Bag 2})\\,P(H \\mid \\text{Bag 2})',
      },
      {
        type: 'p',
        text: 'That weighted average is the **Law of Total Probability (LTP)**. You just need your cases to cover every possibility without overlapping (a *partition*).',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 1 (classic Stat 134 Midterm 1): the random coin',
        body: [
          'Coin 1 is biased toward tails ($P(H) = 0.2$). Coin 2 is biased toward heads ($P(H) = 0.8$). You pick one coin at random ($50/50$) and toss it **twice**.',
          'What is the chance of seeing **1 Head and 1 Tail** (order doesn’t matter)?',
          'Case 1 (Coin 1, prob $0.5$): could go $HT$ or $TH$, each with prob $(0.2)(0.8) = 0.16$, so total $0.32$.',
          'Case 2 (Coin 2, prob $0.5$): could go $HT$ or $TH$, each with prob $(0.8)(0.2) = 0.16$, so total $0.32$.',
          'Weighted average: $P(1\\text{ head}) = 0.5(0.32) + 0.5(0.32) = 0.32$.',
        ],
      },
      { type: 'h2', text: '3. Flipping the question around (Bayes rule)' },
      {
        type: 'p',
        text: 'Now suppose **after** running an experiment, someone asks the *backward* question: "You saw a positive test — what is the chance you actually have the disease?" Think of it using **1,000 real people** instead of abstract fractions!',
      },
      {
        type: 'callout',
        variant: 'example',
        title: 'Worked example 2: the 1,000-person trick for medical tests',
        body: [
          'A condition affects **5%** of people. A test detects **90%** of sick people (sensitivity), and falsely flags **10%** of healthy people (false positive). Out of 1,000 people:',
          '• **50 people are sick:** $90\\%$ test positive $\\longrightarrow$ **45 true positives** (and 5 missed).',
          '• **950 people are healthy:** $10\\%$ test positive $\\longrightarrow$ **95 false positives** (and 855 true negatives).',
          'Now filter to everyone who tested positive: $45 + 95 = 140$ people total. Only **45** are actually sick! So $P(\\text{sick} \\mid +) = \\frac{45}{140} \\approx 32.1\\%$ — much lower than 90% because healthy people vastly outnumber sick people!',
        ],
      },
      {
        type: 'p',
        text: 'Bayes rule is simply that exact 1,000-person fraction written with symbols (dividing top and bottom by 1,000):',
      },
      {
        type: 'math',
        tex: 'P(D \\mid +) = \\frac{P(D)\\,P(+ \\mid D)}{P(D)\\,P(+ \\mid D) + P(D^c)\\,P(+ \\mid D^c)} = \\frac{0.05 \\times 0.90}{0.05 \\times 0.90 + 0.95 \\times 0.10} \\approx 0.321',
      },
      {
        type: 'p',
        text: 'Pause and check out the **Interactive Lab** tab for this module — dragging the prior slider makes that `45` vs `95` comparison literally visible as two colored rectangles!',
      },
      {
        type: 'check',
        question: 'Going back to the two coins ($p_1 = 0.2$, $p_2 = 0.8$, picked $50/50$): you toss the chosen coin twice and get **2 Heads ($HH$)**. Intuitively should $P(\\text{Coin 1} \\mid HH)$ be less than $0.5$ or greater than $0.5$? Compute the exact number.',
        hint: 'Coin 1 gets $HH$ with prob $0.2^2 = 0.04$; Coin 2 gets $HH$ with prob $0.8^2 = 0.64$.',
        answer: 'Way less than $0.5$! $P(C_1 \\mid HH) = \\frac{0.5(0.04)}{0.5(0.04) + 0.5(0.64)} = \\frac{0.04}{0.68} = \\frac{1}{17} \\approx 0.059$. Getting two heads is strong evidence you grabbed the heads-biased Coin 2.',
      },
      { type: 'h2', text: '4. Independence vs disjointness (don’t mix these up!)' },
      {
        type: 'p',
        text: 'Two events are **independent** if learning one gives you zero new info about the other: $P(A \\mid B) = P(A)$, or equivalently $P(A \\cap B) = P(A)P(B)$. For example, flipping a fair coin twice: knowing flip 1 was Heads changes nothing about flip 2.',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'The #1 wording trap: disjoint is NOT independent',
        body: [
          'Suppose you roll one die. Let $A = \\{\\text{roll a 1}\\}$ and $B = \\{\\text{roll a 6}\\}$. These are **disjoint** (cannot both happen on the same roll).',
          'Are they independent? No! If I tell you $B$ happened (you rolled a 6), the chance of $A$ drops from $1/6$ straight down to **$0$**. Knowing $B$ gave you *total* information about $A$!',
        ],
      },
      {
        type: 'details',
        title: 'Go deeper (optional): pairwise vs mutual independence',
        body: [
          'With 3 events $A, B, C$, checking every pair ($AB, AC, BC$) is NOT enough! Classic counterexample: flip 2 fair coins. Let $A$ = {1st is H}, $B$ = {2nd is H}, $C$ = {both match}.',
          'Each pair intersects with prob $1/4 = (1/2)(1/2)$, so they are **pairwise** independent. Yet knowing $A$ AND $B$ tells you with 100% certainty that $C$ happened! Indeed, $P(A \\cap B \\cap C) = P(\\{HH\\}) = 1/4 \\ne 1/8$. Mutual independence requires the triple product to match too.',
        ],
      },
    ],
  },

  'ch3-discrete': {
    moduleId: 'ch3-discrete',
    estimatedMinutes: 35,
    stat110LectureNote: 'Pair with Blitzstein & Hwang Ch 3 (Stat 110 Lectures 7–9). Focus on the real-life "story" behind each distribution — exams rarely hand you the name directly.',
    keyTakeaways: [
      'Think of a random variable $X$ as a numeric column you generate in a Data 8 simulation (like `num_heads`).',
      'PMF = bar height at an exact number $P(X = k)$; CDF = running sum up to AND including $k$, $P(X \\le k)$.',
      'Binomial draws WITH replacement; Hypergeometric draws WITHOUT replacement.',
      'Memorize the #1 Stat 110 vs Stat 134 difference: Stat 110 Geometric counts **failures before** the 1st success (starts at 0); Pitman/Stat 134 counts **total trials** (starts at 1).',
    ],
    blocks: [
      { type: 'h2', text: '1. Random variables, PMFs, and CDFs (in Data 8 terms)' },
      {
        type: 'p',
        text: 'In Data 8, you ran a simulation like flipping 5 coins and recorded a number: `num_heads`. Then you drew a **probability histogram** showing what fraction of trials landed at `0, 1, 2, 3, 4, 5`.',
      },
      {
        type: 'p',
        text: 'In Stat 134, that random numeric output is called a **random variable** (written with a capital letter like $X$). The exact bar heights are its **PMF** (probability mass function), $P(X = k)$. All bar heights are $\\ge 0$ and add up to $1$.',
      },
      {
        type: 'p',
        text: 'The **CDF** (cumulative distribution function) is just the **running total from left to right**, written $F(x) = P(X \\le x)$ — **including** $x$! For an integer variable $X$:',
      },
      {
        type: 'table',
        headers: ['What you want', 'Using the CDF $F(x) = P(X \\le x)$', 'Plain-English check'],
        rows: [
          ['$P(X = 3)$', '$F(3) - F(2)$', 'Strip off everything $\\le 2$, leaving just 3'],
          ['$P(X \\ge 3)$', '$1 - F(2)$', 'Opposite of $\\le 2$ (NOT $\\le 3$!)'],
          ['$P(1 < X \\le 4)$', '$F(4) - F(1)$', 'Everything up to 4, minus up to 1'],
        ],
      },
      {
        type: 'check',
        question: 'Suppose $X$ can be $0, 1, 2,$ or $3$, with CDF values $F(0)=0.2, F(1)=0.5, F(2)=0.9, F(3)=1.0$. What are $P(X = 2)$ and $P(X \\ge 2)$?',
        hint: 'Use the table right above — be careful not to subtract $F(2)$ when computing $P(X \\ge 2)$!',
        answer: '$P(X = 2) = F(2) - F(1) = 0.9 - 0.5 = 0.4$. And $P(X \\ge 2) = 1 - F(1) = 1 - 0.5 = 0.5$ (which matches $P(X=2) + P(X=3) = 0.4 + 0.1$).',
      },
      { type: 'h2', text: '2. Meet the 5 discrete distributions (by their stories)' },
      {
        type: 'p',
        text: 'Think of named distributions as reusable templates for common real-world experiments. Instead of memorizing symbols blindly, match the **story**:',
      },
      {
        type: 'table',
        headers: ['Name', 'Real-life story', 'Formula $P(X = k)$'],
        rows: [
          ['Bernoulli: $\\text{Bern}(p)$', '1 single yes/no flip ($1$ = win, $0$ = lose)', '$p$ for $1$, $1-p$ for $0$'],
          ['Binomial: $\\text{Bin}(n, p)$', 'Count wins in **$n$ independent** flips (fixed $n$)', '$\\binom{n}{k}p^k(1-p)^{n-k}$'],
          ['Hypergeometric: $\\text{HGeom}(w, b, n)$', 'Count white balls in $n$ draws **without replacement**', '$\\frac{\\binom{w}{k}\\binom{b}{n-k}}{\\binom{w+b}{n}}$'],
          ['Geometric (Stat 110): $\\text{Geom}(p)$', '**Failures BEFORE** your 1st win ($k = 0,1,2,\\dots$)', '$(1-p)^k p$'],
          ['Geometric (Stat 134): $\\text{FS}(p)$', '**Total flips UNTIL** your 1st win ($k = 1,2,3,\\dots$)', '$(1-p)^{k-1} p$'],
        ],
      },
      {
        type: 'p',
        text: '**One more family — Negative Binomial:** Same idea as Geometric, except you keep flipping until your **$r$-th** win instead of your 1st! What is the chance your 3rd Heads lands on your **5th flip**? Your 5th flip *must* be Heads ($p$), and in the first 4 flips you need *any* 2 Heads and 2 Tails ($\\binom{4}{2} p^2(1-p)^2$). Multiply: $\\binom{4}{2} p^3(1-p)^2$. (Don’t accidentally write $\\binom{5}{3}$ — that would let the 5th flip be a Tail!)',
      },
      {
        type: 'callout',
        variant: 'trap',
        title: 'THE #1 Stat 110 vs Pitman (Stat 134) trap',
        body: [
          'If a coin has $P(H) = 1/6$ (like rolling a 6 on a die), how long until you see a 6?',
          '• **Harvard Stat 110** defines $\\text{Geom}(1/6)$ as **misses before the 6** (can be `0`!). Average = $\\frac{1-p}{p} = 5$ misses.',
          '• **UC Berkeley Stat 134 (Pitman)** defines $\\text{Geometric}(1/6)$ as **total rolls including the 6** (starts at `1`!). Average = $\\frac{1}{p} = 6$ rolls. (Stat 110 calls this **First Success**, $\\text{FS}(p)$.)',
          'Both appear in our quizzes so you practice reading the exact wording! Notice the spread (variance) is identical either way: shifting every value up by $+1$ doesn’t stretch the histogram.',
        ],
      },
      {
        type: 'check',
        question: 'A jar has 10 red and 10 blue marbles. You grab 5 marbles **without putting any back**. Which distribution describes the number of red marbles you grab — Binomial or Hypergeometric?',
        hint: 'Does the probability of red stay at $0.5$ on draw 2 after you already removed a red marble?',
        answer: '**Hypergeometric** $\\text{HGeom}(10, 10, 5)$! Without replacement, every draw changes the remaining mix, so the trials are NOT independent. (When the jar is huge, like 10,000 marbles and you draw 5, it’s *almost* Binomial — check that visually in the Interactive Lab!)',
      },
      { type: 'h2', text: '3. Independent random variables and $\\min$ / $\\max$' },
      {
        type: 'p',
        text: 'Two discrete RVs $X$ and $Y$ are **independent** if $P(X = x, Y = y) = P(X = x)P(Y = y)$ for every pair $(x, y)$. Practically, that lets you split $\\min$ and $\\max$ events into clean products:',
      },
      {
        type: 'ul',
        items: [
          'For $\\min(X, Y) \\ge k$: the *smaller* number is $\\ge k$ only if **BOTH** $X \\ge k$ AND $Y \\ge k$. So multiply: $P(X \\ge k)P(Y \\ge k)$.',
          'For $\\max(X, Y) \\le k$: the *larger* number is $\\le k$ only if **BOTH** $X \\le k$ AND $Y \\le k$. So multiply: $P(X \\le k)P(Y \\le k)$.',
        ],
      },
      {
        type: 'details',
        title: 'Go deeper (optional): why Binomial and Hypergeometric have the same average',
        body: [
          'If you draw 5 marbles from 10 red and 10 blue, whether you replace them or not, each individual draw is still marginally 50/50 red (if you don’t peek at earlier draws). So the expected count of red marbles is $5 \\times 0.5 = 2.5$ in BOTH cases! Chapter 4 proves this in one line with indicator variables.',
        ],
      },
    ],
  },
};
