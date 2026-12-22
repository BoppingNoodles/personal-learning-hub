import {
  binomialPmf,
  choose,
  derangementProb,
  fmt,
  formatFraction,
  hypergeomPmf,
  perm,
  poissonPmf,
  stdNormalCdf,
} from '../lib/math';
import { buildMcq, buildNumeric, type GeneratorSpec } from './helpers';

export const CH1_TO_5_GENERATORS: GeneratorSpec[] = [
  // =========================================================================
  // CHAPTER 1: PROBABILITY & COUNTING
  // =========================================================================
  {
    templateId: 'ch1-sampling-table',
    subskillId: 'ch1-sampling',
    moduleId: 'ch1-counting',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const mode = rng.pick(['ordered-with', 'ordered-without', 'unordered-without', 'unordered-with'] as const);
      const n = rng.int(5, 9);
      const k = difficulty === 1 ? rng.int(2, 3) : rng.int(3, 5);
      const scenarios: Record<typeof mode, { text: string; correct: string; why: string }> = {
        'ordered-with': {
          text: `You form a ${k}-letter password using an alphabet of ${n} allowed symbols, where repeats are allowed and order matters. How many passwords exist?`,
          correct: `$${n}^{${k}} = ${Math.pow(n, k)}$`,
          why: `Each of the ${k} slots independently has ${n} choices (ordered, with replacement).`,
        },
        'ordered-without': {
          text: `From ${n} runners, you assign gold, silver, and ${k === 3 ? 'bronze' : `top ${k} ranked`} medals (no runner wins twice). How many outcomes are possible?`,
          correct: `$\\frac{${n}!}{(${n}-${k})!} = ${perm(n, k)}$`,
          why: `Order matters (ranks differ) and repetition is forbidden (without replacement): $${n} \\cdot ${n - 1} \\cdots ${n - k + 1}$.`,
        },
        'unordered-without': {
          text: `You choose a study group of ${k} students from a section of ${n} students (no roles, no duplicates). How many groups exist?`,
          correct: `$\\binom{${n}}{${k}} = ${choose(n, k)}$`,
          why: `Order does not matter and selection is without replacement, giving the binomial coefficient $\\binom{n}{k}$.`,
        },
        'unordered-with': {
          text: `You buy ${k} indistinguishable bagels from a shop offering ${n} distinct flavors (repeats allowed, order does not matter). How many orders are possible?`,
          correct: `$\\binom{${n + k - 1}}{${k}} = ${choose(n + k - 1, k)}$`,
          why: `Unordered sampling with replacement uses stars and bars (Bose-Einstein): $\\binom{n + k - 1}{k}$.`,
        },
      };
      const picked = scenarios[mode];
      const allOptions = [
        `$${n}^{${k}} = ${Math.pow(n, k)}$`,
        `$\\frac{${n}!}{(${n}-${k})!} = ${perm(n, k)}$`,
        `$\\binom{${n}}{${k}} = ${choose(n, k)}$`,
        `$\\binom{${n + k - 1}}{${k}} = ${choose(n + k - 1, k)}$`,
      ];
      const distractors = allOptions.filter((x) => x !== picked.correct);
      return buildMcq(
        {
          id: `ch1-sampling-table-${seed}`,
          moduleId: 'ch1-counting',
          subskillId: 'ch1-sampling',
          templateId: 'ch1-sampling-table',
          difficulty,
          examTag: 'Stat 110 core',
          prompt: picked.text,
          hint: 'Ask two questions: Does order matter? Are repeats allowed? Place the scenario into the 2x2 sampling table.',
          solutionSteps: [
            picked.why,
            `Matching the 2x2 sampling table formula gives ${picked.correct}.`,
          ],
          answerDisplay: picked.correct,
        },
        rng,
        picked.correct,
        distractors
      );
    },
  },
  {
    templateId: 'ch1-stars-bars-num',
    subskillId: 'ch1-sampling',
    moduleId: 'ch1-counting',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const n = rng.int(3, 5);
      const positive = difficulty === 3;
      const k = positive ? rng.int(n + 2, n + 6) : rng.int(4, 7);
      const val = positive ? choose(k - 1, n - 1) : choose(n + k - 1, k);
      return buildNumeric({
        id: `ch1-stars-bars-num-${seed}`,
        moduleId: 'ch1-counting',
        subskillId: 'ch1-sampling',
        templateId: 'ch1-stars-bars-num',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: positive
          ? `How many **positive** integer solutions $(x_1, \\dots, x_{${n}})$ satisfy $x_1 + \\dots + x_{${n}} = ${k}$ (each $x_i \\ge 1$)?`
          : `How many **non-negative** integer solutions $(x_1, \\dots, x_{${n}})$ satisfy $x_1 + \\dots + x_{${n}} = ${k}$ (each $x_i \\ge 0$)?`,
        hint: positive
          ? `Think of ${k} stars in a row with ${k - 1} internal gaps; choose ${n - 1} gaps for dividers.`
          : `Use stars and bars: place ${k} indistinguishable stars and ${n - 1} dividers.`,
        correctValue: val,
        tolerance: 0.01,
        formatNote: 'Exact integer (e.g. 35 or choose(7,3))',
        answerDisplay: `${val}`,
        solutionSteps: positive
          ? [
              `Substitute $y_i = x_i - 1 \\ge 0$, so $\\sum y_i = ${k - n}$, OR place ${n - 1} dividers among the ${k - 1} gaps between ${k} stars.`,
              `Count: $\\binom{${k}-1}{${n}-1} = \\binom{${k - 1}}{${n - 1}} = ${val}$.`,
            ]
          : [
              `With ${k} indistinguishable units and ${n} distinct variables, we arrange ${k} stars and ${n - 1} bars.`,
              `Count: $\\binom{${k}+${n}-1}{${n}-1} = \\binom{${k + n - 1}}{${n - 1}} = ${val}$.`,
            ],
      });
    },
  },
  {
    templateId: 'ch1-committee-prob',
    subskillId: 'ch1-comb',
    moduleId: 'ch1-counting',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const a = rng.int(4, 7);
      const b = rng.int(4, 7);
      const total = a + b;
      const r = difficulty === 1 ? 3 : rng.int(3, 4);
      const wantExact = rng.int(1, Math.min(a, r - 1));
      const num = choose(a, wantExact) * choose(b, r - wantExact);
      const den = choose(total, r);
      const prob = num / den;
      return buildNumeric({
        id: `ch1-committee-prob-${seed}`,
        moduleId: 'ch1-counting',
        subskillId: 'ch1-comb',
        templateId: 'ch1-committee-prob',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `A club has ${a} Statistics majors and ${b} Math majors. A random committee of ${r} students is chosen without replacement. What is the probability that **exactly ${wantExact}** ${wantExact === 1 ? 'is a Statistics major' : 'are Statistics majors'}?`,
        hint: 'Use naive probability: (ways to pick Statistics majors)(ways to pick Math majors) divided by total committees.',
        correctValue: prob,
        tolerance: 0.002,
        formatNote: 'Fraction (e.g. 12/35) or decimal to 3+ places',
        answerDisplay: `${formatFraction(num, den)} \\approx ${fmt(prob)}`,
        solutionSteps: [
          `Total equally likely committees: $\\binom{${total}}{${r}} = ${den}$.`,
          `Favorable committees: choose ${wantExact} from ${a} Stats majors and ${r - wantExact} from ${b} Math majors: $\\binom{${a}}{${wantExact}}\\binom{${b}}{${r - wantExact}} = ${choose(a, wantExact)} \\cdot ${choose(b, r - wantExact)} = ${num}$.`,
          `Probability: $${formatFraction(num, den)} \\approx ${fmt(prob)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch1-adjacent-seating',
    subskillId: 'ch1-comb',
    moduleId: 'ch1-counting',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const n = rng.int(5, 9);
      const circular = difficulty === 3;
      const prob = circular ? 2 / (n - 1) : 2 / n;
      const num = circular ? 2 : 2;
      const den = circular ? n - 1 : n;
      return buildNumeric({
        id: `ch1-adjacent-seating-${seed}`,
        moduleId: 'ch1-counting',
        subskillId: 'ch1-comb',
        templateId: 'ch1-adjacent-seating',
        difficulty,
        examTag: 'Pitman classic',
        prompt: circular
          ? `${n} friends sit uniformly at random around a **round table**. What is the probability that two specific friends, Maya and Liam, sit right next to each other?`
          : `${n} friends line up uniformly at random in a **single row**. What is the probability that two specific friends, Maya and Liam, stand right next to each other?`,
        hint: circular
          ? 'Seat Maya anywhere first; then count how many of the remaining seats are adjacent to her.'
          : 'Glue Maya and Liam into one block (2 internal orders), or count adjacent seat pairs.',
        correctValue: prob,
        tolerance: 0.002,
        formatNote: 'Fraction (e.g. 2/7) or decimal',
        answerDisplay: `${formatFraction(num, den)} \\approx ${fmt(prob)}`,
        solutionSteps: circular
          ? [
              `Fix Maya's chair to break rotational symmetry.`,
              `Liam is equally likely to take any of the remaining $${n - 1}$ chairs, and exactly $2$ of them (left and right) are adjacent to Maya.`,
              `Hence $P = ${formatFraction(2, n - 1)} \\approx ${fmt(prob)}$.`,
            ]
          : [
              `Treat Maya and Liam as a single block: there are $(${n}-1)!$ ways to arrange the block and the other ${n - 2} people, and $2!$ orders inside the block.`,
              `Dividing by $${n}!$ total lineups gives $\\frac{2(${n - 1})!}{${n}!} = ${formatFraction(2, n)} \\approx ${fmt(prob)}$.`,
            ],
      });
    },
  },
  {
    templateId: 'ch1-inclexcl-two',
    subskillId: 'ch1-inclexcl',
    moduleId: 'ch1-counting',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const pA = rng.int(3, 6) / 10;
      const pB = rng.int(3, 6) / 10;
      const maxInt = Math.min(pA, pB);
      const minInt = Math.max(0.05, +(pA + pB - 0.9).toFixed(2));
      const pInt = +(minInt + rng.next() * (maxInt - minInt) * 0.7).toFixed(2);
      const pUnion = +(pA + pB - pInt).toFixed(2);
      const askNeither = difficulty >= 2 && rng.next() < 0.5;
      const ans = askNeither ? +(1 - pUnion).toFixed(2) : pUnion;
      return buildNumeric({
        id: `ch1-inclexcl-two-${seed}`,
        moduleId: 'ch1-counting',
        subskillId: 'ch1-inclexcl',
        templateId: 'ch1-inclexcl-two',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Suppose $P(A) = ${fmt(pA, 2)}$, $P(B) = ${fmt(pB, 2)}$, and $P(A \\cap B) = ${fmt(pInt, 2)}$. Compute $${askNeither ? 'P(A^c \\cap B^c)' : 'P(A \\cup B)'}$.`,
        hint: askNeither
          ? 'Use De Morgan: $A^c \\cap B^c = (A \\cup B)^c$, then apply inclusion-exclusion.'
          : 'Recall $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.',
        correctValue: ans,
        tolerance: 0.005,
        answerDisplay: fmt(ans, 2),
        solutionSteps: [
          `By inclusion-exclusion, $P(A \\cup B) = ${fmt(pA, 2)} + ${fmt(pB, 2)} - ${fmt(pInt, 2)} = ${fmt(pUnion, 2)}$.`,
          ...(askNeither
            ? [`By De Morgan's law, $P(A^c \\cap B^c) = 1 - P(A \\cup B) = 1 - ${fmt(pUnion, 2)} = ${fmt(ans, 2)}$.`]
            : []),
        ],
      });
    },
  },
  {
    templateId: 'ch1-matching-ie',
    subskillId: 'ch1-inclexcl',
    moduleId: 'ch1-counting',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const n = rng.int(3, 6);
      const askNoMatch = difficulty === 3 && rng.next() < 0.5;
      const pNoMatch = derangementProb(n);
      const ans = askNoMatch ? pNoMatch : 1 - pNoMatch;
      return buildNumeric({
        id: `ch1-matching-ie-${seed}`,
        moduleId: 'ch1-counting',
        subskillId: 'ch1-inclexcl',
        templateId: 'ch1-matching-ie',
        difficulty,
        examTag: 'Pitman classic',
        prompt: `${n} people toss their keys into a bowl and each draws one uniformly at random without replacement. Find the exact probability that ${askNoMatch ? '**nobody** gets their own keys (a derangement)' : '**at least one** person gets their own keys'}.`,
        hint: `Apply inclusion-exclusion to $A_i = \\{\\text{person } i \\text{ matches}\\}$: $P(A_{i_1} \\cap \\dots \\cap A_{i_k}) = \\frac{(n-k)!}{n!}$.`,
        correctValue: ans,
        tolerance: 0.002,
        formatNote: 'Decimal (e.g. 0.625) or fraction',
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `By de Montmort's matching formula, $P(\\bigcup_{i=1}^{${n}} A_i) = \\sum_{k=1}^{${n}} (-1)^{k-1} \\frac{1}{k!} = ${fmt(1 - pNoMatch, 5)}$.`,
          ...(askNoMatch
            ? [`Taking the complement gives $P(\\text{no match}) = 1 - ${fmt(1 - pNoMatch, 5)} = ${fmt(pNoMatch, 5)}$ (already close to $1/e \\approx 0.3679$!).`]
            : [`Notice how rapidly this approaches $1 - 1/e \\approx 0.6321$.`]),
        ],
      });
    },
  },
  {
    templateId: 'ch1-at-least-one',
    subskillId: 'ch1-axioms',
    moduleId: 'ch1-counting',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const sides = rng.pick([6, 8, 10, 12]);
      const k = rng.int(2, 5);
      const numTarget = difficulty === 1 ? 1 : rng.int(1, 2);
      const pMiss = (sides - numTarget) / sides;
      const ans = 1 - Math.pow(pMiss, k);
      return buildNumeric({
        id: `ch1-at-least-one-${seed}`,
        moduleId: 'ch1-counting',
        subskillId: 'ch1-axioms',
        templateId: 'ch1-at-least-one',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `A fair ${sides}-sided die is rolled ${k} times independently. What is the probability of rolling a number $\\le ${numTarget}$ **at least once**?`,
        hint: 'Take the complement: "at least once" is the opposite of "never in all rolls".',
        correctValue: ans,
        tolerance: 0.002,
        formatNote: 'Expression like 1 - (5/6)^3 or decimal',
        answerDisplay: `1 - \\left(\\frac{${sides - numTarget}}{${sides}}\\right)^{${k}} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `On each roll, missing the target has probability $\\frac{${sides - numTarget}}{${sides}}$.`,
          `By independence, missing on all ${k} rolls has probability $\\left(\\frac{${sides - numTarget}}{${sides}}\\right)^{${k}} = ${fmt(Math.pow(pMiss, k), 4)}$.`,
          `Complement: $P(\\text{at least one}) = 1 - ${fmt(Math.pow(pMiss, k), 4)} = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch1-bonferroni',
    subskillId: 'ch1-axioms',
    moduleId: 'ch1-counting',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const pA = rng.int(6, 9) / 10;
      const pB = rng.int(5, 8) / 10;
      const lb = Math.max(0, +(pA + pB - 1).toFixed(2));
      const ub = Math.min(pA, pB);
      const askMin = rng.next() < 0.7;
      const ans = askMin ? lb : ub;
      return buildNumeric({
        id: `ch1-bonferroni-${seed}`,
        moduleId: 'ch1-counting',
        subskillId: 'ch1-axioms',
        templateId: 'ch1-bonferroni',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `Without knowing whether $A$ and $B$ are independent, suppose $P(A) = ${fmt(pA, 2)}$ and $P(B) = ${fmt(pB, 2)}$. What is the **${askMin ? 'smallest' : 'largest'}** possible value of $P(A \\cap B)$?`,
        hint: askMin
          ? 'Since $P(A \\cup B) \\le 1$, plug into inclusion-exclusion.'
          : 'Since $A \\cap B \\subseteq A$ and $A \\cap B \\subseteq B$, monotonicity bounds $P(A \\cap B)$.',
        correctValue: ans,
        tolerance: 0.005,
        answerDisplay: fmt(ans, 2),
        solutionSteps: askMin
          ? [
              `$P(A \\cap B) = P(A) + P(B) - P(A \\cup B) \\ge P(A) + P(B) - 1 = ${fmt(pA + pB - 1, 2)}$.`,
              `Because probabilities are non-negative, the sharp lower bound is $\\max(0, ${fmt(pA + pB - 1, 2)}) = ${fmt(lb, 2)}$.`,
            ]
          : [
              `By monotonicity, $P(A \\cap B) \\le P(A)$ and $P(A \\cap B) \\le P(B)$.`,
              `The sharp upper bound is $\\min(${fmt(pA, 2)}, ${fmt(pB, 2)}) = ${fmt(ub, 2)}$ (attained when one event sits inside the other).`,
            ],
      });
    },
  },

  // =========================================================================
  // CHAPTER 2: CONDITIONAL PROBABILITY & BAYES
  // =========================================================================
  {
    templateId: 'ch2-two-coin-ltp',
    subskillId: 'ch2-ltp',
    moduleId: 'ch2-condprob',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const p1 = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
      const p2 = rng.pick([0.6, 0.7, 0.75, 0.8, 0.9]);
      const n = difficulty === 1 ? 2 : rng.int(2, 3);
      const k = rng.int(1, n);
      const w1 = difficulty === 3 ? rng.pick([0.25, 0.4, 0.6]) : 0.5;
      const w2 = 1 - w1;
      const l1 = binomialPmf(k, n, p1);
      const l2 = binomialPmf(k, n, p2);
      const ans = w1 * l1 + w2 * l2;
      return buildNumeric({
        id: `ch2-two-coin-ltp-${seed}`,
        moduleId: 'ch2-condprob',
        subskillId: 'ch2-ltp',
        templateId: 'ch2-two-coin-ltp',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `Coin 1 lands heads with probability $${p1}$, and Coin 2 lands heads with probability $${p2}$. You select Coin 1 with probability $${w1}$ (Coin 2 with probability $${fmt(w2, 2)}$), and toss the chosen coin **${n} times**. Let $Y$ be the number of heads. Find $P(Y = ${k})$.`,
        hint: 'Condition on which coin was chosen using the Law of Total Probability: $P(Y=k) = P(C_1)P(Y=k|C_1) + P(C_2)P(Y=k|C_2)$.',
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `Given Coin 1, $Y \\sim \\text{Bin}(${n}, ${p1})$, so $P(Y=${k}|C_1) = \\binom{${n}}{${k}}(${p1})^{${k}}(${fmt(1 - p1, 2)})^{${n - k}} = ${fmt(l1, 4)}$.`,
          `Given Coin 2, $Y \\sim \\text{Bin}(${n}, ${p2})$, so $P(Y=${k}|C_2) = \\binom{${n}}{${k}}(${p2})^{${k}}(${fmt(1 - p2, 2)})^{${n - k}} = ${fmt(l2, 4)}$.`,
          `By LTP (note: inspired by a past UC Berkeley Stat 134 midterm!): $P(Y=${k}) = ${w1}(${fmt(l1, 4)}) + ${fmt(w2, 2)}(${fmt(l2, 4)}) = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch2-urn-transfer',
    subskillId: 'ch2-ltp',
    moduleId: 'ch2-condprob',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const r1 = rng.int(2, 5);
      const b1 = rng.int(2, 5);
      const r2 = rng.int(1, 5);
      const b2 = rng.int(1, 5);
      const n1 = r1 + b1;
      const n2 = r2 + b2;
      const num = r1 * (r2 + 1) + b1 * r2;
      const den = n1 * (n2 + 1);
      const ans = num / den;
      return buildNumeric({
        id: `ch2-urn-transfer-${seed}`,
        moduleId: 'ch2-condprob',
        subskillId: 'ch2-ltp',
        templateId: 'ch2-urn-transfer',
        difficulty,
        examTag: 'Pitman classic',
        prompt: `Urn 1 contains ${r1} red and ${b1} blue balls. Urn 2 contains ${r2} red and ${b2} blue balls. One ball is drawn uniformly from Urn 1 and dropped into Urn 2; then one ball is drawn from Urn 2. What is the probability the ball from Urn 2 is **red**?`,
        hint: 'Condition on the color of the transferred ball (Red or Blue).',
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: `${formatFraction(num, den)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `If the transferred ball is red (prob $\\frac{${r1}}{${n1}}$), Urn 2 has ${r2 + 1} red out of ${n2 + 1}.`,
          `If the transferred ball is blue (prob $\\frac{${b1}}{${n1}}$), Urn 2 has ${r2} red out of ${n2 + 1}.`,
          `By LTP: $\\frac{${r1}}{${n1}} \\cdot \\frac{${r2 + 1}}{${n2 + 1}} + \\frac{${b1}}{${n1}} \\cdot \\frac{${r2}}{${n2 + 1}} = ${formatFraction(num, den)} \\approx ${fmt(ans)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch2-two-coin-bayes',
    subskillId: 'ch2-bayes',
    moduleId: 'ch2-condprob',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const p1 = rng.pick([0.2, 0.25, 0.3, 0.4]);
      const p2 = rng.pick([0.5, 0.6, 0.75, 0.8]);
      const n = difficulty === 1 ? 2 : rng.int(2, 4);
      const k = rng.int(1, n);
      const w1 = difficulty === 3 ? rng.pick([0.25, 0.3, 0.4]) : 0.5;
      const w2 = 1 - w1;
      const num = w1 * binomialPmf(k, n, p1);
      const den = num + w2 * binomialPmf(k, n, p2);
      const ans = num / den;
      return buildNumeric({
        id: `ch2-two-coin-bayes-${seed}`,
        moduleId: 'ch2-condprob',
        subskillId: 'ch2-bayes',
        templateId: 'ch2-two-coin-bayes',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `Coin 1 has $P(H) = ${p1}$ and Coin 2 has $P(H) = ${p2}$. Coin 1 is picked with prior probability $${w1}$ (otherwise Coin 2) and tossed ${n} times. **Given that you saw exactly ${k} heads**, what is the probability you picked **Coin 1**?`,
        hint: 'Use Bayes rule: put the Coin 1 joint term $P(C_1)P(Y=k|C_1)$ over the total $P(Y=k)$ (note $\\binom{n}{k}$ cancels!).',
        correctValue: ans,
        tolerance: 0.003,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `Numerator (Coin 1 and ${k} heads): $${w1} \\cdot \\binom{${n}}{${k}}(${p1})^{${k}}(${fmt(1 - p1, 2)})^{${n - k}} = ${fmt(num, 5)}$.`,
          `Total $P(Y=${k})$: $${fmt(num, 5)} + ${fmt(w2, 2)} \\cdot \\binom{${n}}{${k}}(${p2})^{${k}}(${fmt(1 - p2, 2)})^{${n - k}} = ${fmt(den, 5)}$.`,
          `Posterior: $P(C_1 \\mid Y=${k}) = \\frac{${fmt(num, 5)}}{${fmt(den, 5)}} = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch2-medical-bayes',
    subskillId: 'ch2-bayes',
    moduleId: 'ch2-condprob',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const prevPct = rng.pick([1, 2, 5, 10]);
      const sensPct = rng.pick([90, 95, 98, 99]);
      const fpPct = rng.pick([2, 4, 5, 8, 10]);
      const prev = prevPct / 100;
      const sens = sensPct / 100;
      const fp = fpPct / 100;
      const num = prev * sens;
      const den = num + (1 - prev) * fp;
      const ans = num / den;
      return buildNumeric({
        id: `ch2-medical-bayes-${seed}`,
        moduleId: 'ch2-condprob',
        subskillId: 'ch2-bayes',
        templateId: 'ch2-medical-bayes',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `A condition affects ${prevPct}% of a population. A test detects it with ${sensPct}% sensitivity ($P(+ \\mid D) = ${fmt(sens, 2)}$) and has a ${fpPct}% false-positive rate ($P(+ \\mid D^c) = ${fmt(fp, 2)}$). If someone tests positive, what is $P(D \\mid +)$?`,
        hint: 'Watch the base rate! Compute $P(+) = P(D)P(+|D) + P(D^c)P(+|D^c)$ first.',
        correctValue: ans,
        tolerance: 0.003,
        formatNote: 'Decimal between 0 and 1 (e.g. 0.161)',
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `True positive joint probability: $${fmt(prev, 2)} \\times ${fmt(sens, 2)} = ${fmt(num, 5)}$.`,
          `False positive joint probability: $${fmt(1 - prev, 2)} \\times ${fmt(fp, 2)} = ${fmt((1 - prev) * fp, 5)}$.`,
          `By Bayes rule: $P(D \\mid +) = \\frac{${fmt(num, 5)}}{${fmt(den, 5)}} = ${fmt(ans, 4)}$ (${fmt(ans * 100, 1)}%).`,
        ],
      });
    },
  },
  {
    templateId: 'ch2-indep-concept',
    subskillId: 'ch2-indep',
    moduleId: 'ch2-condprob',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const variants = [
        {
          prompt: `Suppose $A$ and $B$ are **disjoint** events with $P(A) = 0.3$ and $P(B) = 0.4$. Which statement must be true?`,
          correct: '$A$ and $B$ are dependent because $P(A \\cap B) = 0 \\ne P(A)P(B)$.',
          wrong: [
            '$A$ and $B$ are independent because disjointness means no overlap.',
            '$P(A \\mid B) = P(A) = 0.3$.',
            '$A$ and $B$ are independent only if $P(A) + P(B) = 1$.',
          ],
          steps: [
            'Disjoint means $A \\cap B = \\emptyset$, so $P(A \\cap B) = 0$.',
            'Here $P(A)P(B) = 0.12 \\ne 0$, so knowing $B$ happened rules out $A$ completely — maximum dependence!',
          ],
        },
        {
          prompt: `If two events $A$ and $B$ are independent with $P(A) = p$ and $P(B) = q$, which of the following is NOT necessarily true?`,
          correct: '$P(A \\cup B) = p + q$',
          wrong: [
            '$A^c$ and $B$ are independent.',
            '$A^c$ and $B^c$ are independent.',
            '$P(A \\cup B) = 1 - (1-p)(1-q)$.',
          ],
          steps: [
            'Independence implies $P(A \\cap B) = pq$, NOT $0$.',
            'Thus $P(A \\cup B) = p + q - pq$, which differs from $p + q$ whenever $p, q > 0$.',
          ],
        },
        {
          prompt: `Flip two fair coins. Let $A$ = {1st is H}, $B$ = {2nd is H}, $C$ = {both flips match}. Are $A, B, C$ independent?`,
          correct: 'They are **pairwise** independent, but NOT mutually independent.',
          wrong: [
            'They are mutually independent because every pair is independent.',
            'None of the pairs are independent because $C$ depends on both coins.',
            'They are mutually independent, with $P(A \\cap B \\cap C) = 1/8$.',
          ],
          steps: [
            'Check pairs: $P(A\\cap B)=P(A\\cap C)=P(B\\cap C)=1/4$, each matching $1/2 \\cdot 1/2$.',
            'Check the triple: $A \\cap B \\cap C = \\{HH\\}$ has probability $1/4 \\ne 1/8 = P(A)P(B)P(C)$.',
          ],
        },
      ];
      const v = rng.pick(variants);
      return buildMcq(
        {
          id: `ch2-indep-concept-${seed}`,
          moduleId: 'ch2-condprob',
          subskillId: 'ch2-indep',
          templateId: 'ch2-indep-concept',
          difficulty,
          examTag: 'Stat 110 core',
          prompt: v.prompt,
          hint: 'Check the exact mathematical definition $P(A \\cap B) = P(A)P(B)$ (and $P(A \\cap B \\cap C) = P(A)P(B)P(C)$ for three events).',
          solutionSteps: v.steps,
          answerDisplay: v.correct,
        },
        rng,
        v.correct,
        v.wrong
      );
    },
  },
  {
    templateId: 'ch2-parallel-system',
    subskillId: 'ch2-indep',
    moduleId: 'ch2-condprob',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const p = rng.pick([0.6, 0.7, 0.8, 0.9]);
      const parallel = difficulty === 1 ? rng.next() < 0.6 : true;
      const prob = parallel ? 1 - (1 - p) * (1 - p * p) : p * p;
      return buildNumeric({
        id: `ch2-parallel-system-${seed}`,
        moduleId: 'ch2-condprob',
        subskillId: 'ch2-indep',
        templateId: 'ch2-parallel-system',
        difficulty,
        examTag: 'Pitman classic',
        prompt: parallel
          ? `A server stays online if component $A$ works, **OR** if both backup components $B$ and $C$ work. Each component works independently with probability $${p}$. What is the probability the server stays online?`
          : `A circuit requires both independent relays $A$ and $B$ to work. Each works with probability $${p}$. Find $P(\\text{circuit works})$.`,
        hint: parallel
          ? 'Use the complement: fail means $A$ fails AND $(B \\cap C)$ fails.'
          : 'Series connection multiplies probabilities.',
        correctValue: prob,
        tolerance: 0.002,
        answerDisplay: fmt(prob, 4),
        solutionSteps: parallel
          ? [
              `$P(B \\cap C) = ${p}^2 = ${fmt(p * p, 4)}$, so the backup pair fails with probability $1 - ${fmt(p * p, 4)} = ${fmt(1 - p * p, 4)}$.`,
              `By independence, the whole system fails with probability $(1 - ${p})(1 - ${p}^2) = ${fmt((1 - p) * (1 - p * p), 4)}$.`,
              `Therefore $P(\\text{online}) = 1 - ${fmt((1 - p) * (1 - p * p), 4)} = ${fmt(1 - (1 - p) * (1 - p * p), 4)}$.`,
            ]
          : [`By independence, $P(A \\cap B) = ${p} \\cdot ${p} = ${fmt(p * p, 4)}$.`],
      });
    },
  },
  {
    templateId: 'ch2-seq-urn',
    subskillId: 'ch2-seq',
    moduleId: 'ch2-condprob',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const r = rng.int(3, 6);
      const b = rng.int(3, 6);
      const total = r + b;
      // Probability of drawing Red, Blue, Red in that exact order without replacement
      const num = r * b * (r - 1);
      const den = total * (total - 1) * (total - 2);
      const ans = num / den;
      return buildNumeric({
        id: `ch2-seq-urn-${seed}`,
        moduleId: 'ch2-condprob',
        subskillId: 'ch2-seq',
        templateId: 'ch2-seq-urn',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `A bag holds ${r} red and ${b} blue marbles. Draw 3 marbles **without replacement**. Find the probability that the **ordered sequence** is Red, then Blue, then Red.`,
        hint: 'Use the multiplication rule: $P(R_1)P(B_2 \\mid R_1)P(R_3 \\mid R_1, B_2)$.',
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: `${formatFraction(num, den)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `$P(R_1) = \\frac{${r}}{${total}}$.`,
          `Given $R_1$, ${b} of ${total - 1} left are blue: $P(B_2 \\mid R_1) = \\frac{${b}}{${total - 1}}$.`,
          `Given $R_1, B_2$, ${r - 1} of ${total - 2} left are red: $P(R_3 \\mid R_1, B_2) = \\frac{${r - 1}}{${total - 2}}$.`,
          `Product: $\\frac{${r} \\cdot ${b} \\cdot ${r - 1}}{${total} \\cdot ${total - 1} \\cdot ${total - 2}} = ${formatFraction(num, den)} \\approx ${fmt(ans)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch2-symmetry-card',
    subskillId: 'ch2-seq',
    moduleId: 'ch2-condprob',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const k = rng.int(2, 52);
      const rank = rng.pick(['Ace', 'King', 'Heart', 'face card (J, Q, K)']);
      const favorable = rank === 'Heart' ? 13 : rank === 'face card (J, Q, K)' ? 12 : 4;
      const prob = favorable / 52;
      return buildNumeric({
        id: `ch2-symmetry-card-${seed}`,
        moduleId: 'ch2-condprob',
        subskillId: 'ch2-seq',
        templateId: 'ch2-symmetry-card',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `A standard 52-card deck is shuffled thoroughly and dealt face down. Without peeking at the first ${k - 1} cards, what is the probability that the **${k}th card** is a ${rank}?`,
        hint: 'By symmetry, every position in a random permutation is marginally identical to position 1!',
        correctValue: prob,
        tolerance: 0.002,
        answerDisplay: `${formatFraction(favorable, 52)} \\approx ${fmt(prob)}`,
        solutionSteps: [
          `Because we have not observed any earlier cards, the ${k}th card is uniformly distributed over all 52 cards.`,
          `Thus $P(\\text{${k}th card is } ${rank}) = \\frac{${favorable}}{52} = ${formatFraction(favorable, 52)} \\approx ${fmt(prob)}$.`,
        ],
      });
    },
  },

  // =========================================================================
  // CHAPTER 3: DISCRETE RANDOM VARIABLES
  // =========================================================================
  {
    templateId: 'ch3-cdf-reading',
    subskillId: 'ch3-pmfcdf',
    moduleId: 'ch3-discrete',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const p0 = rng.int(1, 3) / 10;
      const p1 = rng.int(2, 3) / 10;
      const p2 = rng.int(1, 3) / 10;
      const p3 = +(1 - p0 - p1 - p2).toFixed(2);
      const F0 = +p0.toFixed(2);
      const F1 = +(p0 + p1).toFixed(2);
      const F2 = +(p0 + p1 + p2).toFixed(2);
      const mode = rng.pick(['strict-between', 'ge-2', 'exact-2'] as const);
      const ans = mode === 'strict-between' ? p1 + p2 : mode === 'ge-2' ? p2 + p3 : p2;
      const qText =
        mode === 'strict-between'
          ? '$P(0 < X \\le 2)$'
          : mode === 'ge-2'
          ? '$P(X \\ge 2)$'
          : '$P(X = 2)$';
      return buildNumeric({
        id: `ch3-cdf-reading-${seed}`,
        moduleId: 'ch3-discrete',
        subskillId: 'ch3-pmfcdf',
        templateId: 'ch3-cdf-reading',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `Discrete RV $X$ takes values in $\\{0, 1, 2, 3\\}$ with CDF values $F(0) = ${F0}$, $F(1) = ${F1}$, $F(2) = ${F2}$, $F(3) = 1$. Compute ${qText}.`,
        hint: 'Remember $F(x) = P(X \\le x)$ (inclusive!). For discrete RVs, watch strict vs non-strict inequalities carefully.',
        correctValue: ans,
        tolerance: 0.005,
        answerDisplay: fmt(ans, 2),
        solutionSteps:
          mode === 'strict-between'
            ? [`$P(0 < X \\le 2) = F(2) - F(0) = ${F2} - ${F0} = ${fmt(ans, 2)}$.`]
            : mode === 'ge-2'
            ? [
                `$\\{X \\ge 2\\}$ is the complement of $\\{X \\le 1\\}$ (NOT $\\{X \\le 2\\}$!).`,
                `$P(X \\ge 2) = 1 - F(1) = 1 - ${F1} = ${fmt(ans, 2)}$.`,
              ]
            : [`$P(X = 2) = F(2) - F(1) = ${F2} - ${F1} = ${fmt(ans, 2)}$.`],
      });
    },
  },
  {
    templateId: 'ch3-pmf-constant',
    subskillId: 'ch3-pmfcdf',
    moduleId: 'ch3-discrete',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const m = rng.int(3, 5);
      const sumK = (m * (m + 1)) / 2;
      const askProb = difficulty >= 2;
      const cutoff = rng.int(2, m - 1);
      const tailSum = sumK - ((cutoff - 1) * cutoff) / 2;
      const ans = askProb ? tailSum / sumK : 1 / sumK;
      return buildNumeric({
        id: `ch3-pmf-constant-${seed}`,
        moduleId: 'ch3-discrete',
        subskillId: 'ch3-pmfcdf',
        templateId: 'ch3-pmf-constant',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Suppose $P(X = k) = c k$ for $k = 1, 2, \\dots, ${m}$ (and $0$ otherwise). Find ${askProb ? `$P(X \\ge ${cutoff})$` : 'the normalizing constant $c$'}.`,
        hint: `Sum the PMF over $k = 1, \\dots, ${m}$ and set equal to $1$.`,
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: askProb
          ? `${formatFraction(tailSum, sumK)} \\approx ${fmt(ans)}`
          : `${formatFraction(1, sumK)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `$\\sum_{k=1}^{${m}} c k = c \\cdot \\frac{${m}(${m}+1)}{2} = ${sumK} c = 1 \\implies c = \\frac{1}{${sumK}}$.`,
          ...(askProb
            ? [`$P(X \\ge ${cutoff}) = \\frac{${Array.from({ length: m - cutoff + 1 }, (_, i) => cutoff + i).join('+')}}{${sumK}} = ${formatFraction(tailSum, sumK)} \\approx ${fmt(ans)}$.`]
            : []),
        ],
      });
    },
  },
  {
    templateId: 'ch3-bin-exact',
    subskillId: 'ch3-binhyp',
    moduleId: 'ch3-discrete',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const n = rng.int(4, 7);
      const p = rng.pick([0.2, 0.25, 0.3, 0.4, 0.5]);
      const k = rng.int(1, Math.min(n - 1, 3));
      const ans = binomialPmf(k, n, p);
      return buildNumeric({
        id: `ch3-bin-exact-${seed}`,
        moduleId: 'ch3-discrete',
        subskillId: 'ch3-binhyp',
        templateId: 'ch3-bin-exact',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Let $X \\sim \\text{Bin}(${n}, ${p})$. Compute $P(X = ${k})$.`,
        hint: `Use $P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}$. You can type expressions like choose(${n},${k})*${p}^${k}*${fmt(1 - p, 2)}^${n - k}.`,
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `$P(X = ${k}) = \\binom{${n}}{${k}} (${p})^{${k}} (${fmt(1 - p, 2)})^{${n - k}}$.`,
          `Since $\\binom{${n}}{${k}} = ${choose(n, k)}$, this equals $${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch3-hgeom-exact',
    subskillId: 'ch3-binhyp',
    moduleId: 'ch3-discrete',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const w = rng.int(4, 7);
      const b = rng.int(4, 7);
      const n = rng.int(3, 5);
      const k = rng.int(Math.max(1, n - b), Math.min(w, n - 1));
      const ans = hypergeomPmf(k, w + b, w, n);
      const num = choose(w, k) * choose(b, n - k);
      const den = choose(w + b, n);
      return buildNumeric({
        id: `ch3-hgeom-exact-${seed}`,
        moduleId: 'ch3-discrete',
        subskillId: 'ch3-binhyp',
        templateId: 'ch3-hgeom-exact',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `A lot contains ${w} defective and ${b} working microchips. You inspect ${n} chips **without replacement**. Let $X$ be the number of defective chips found. Compute $P(X = ${k})$.`,
        hint: `This is Hypergeometric, NOT Binomial! $P(X=k) = \\frac{\\binom{w}{k}\\binom{b}{n-k}}{\\binom{w+b}{n}}$.`,
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: `${formatFraction(num, den)} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `Identify $X \\sim \\text{HGeom}(w=${w}, b=${b}, n=${n})$.`,
          `$P(X = ${k}) = \\frac{\\binom{${w}}{${k}}\\binom{${b}}{${n - k}}}{\\binom{${w + b}}{${n}}} = \\frac{${choose(w, k)} \\cdot ${choose(b, n - k)}}{${den}} = ${formatFraction(num, den)} \\approx ${fmt(ans)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch3-geom-trap',
    subskillId: 'ch3-geonb',
    moduleId: 'ch3-discrete',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const pDen = rng.pick([4, 5, 6, 8]);
      const isPitman = rng.next() < 0.5;
      if (isPitman) {
        return buildMcq(
          {
            id: `ch3-geom-trap-${seed}`,
            moduleId: 'ch3-discrete',
            subskillId: 'ch3-geonb',
            templateId: 'ch3-geom-trap',
            difficulty,
            examTag: 'Pitman classic',
            prompt: `**Notation check (Stat 110 vs Pitman/Stat 134):** Let $T$ be the **total number of flips** needed to see the first Heads using a coin with $P(H) = 1/${pDen}$. What is $E[T]$ and its Stat 110 name?`,
            hint: 'Total flips INCLUDES the successful flip ($T \\ge 1$). Subtract 1 to get failures before first success.',
            answerDisplay: `$E[T] = ${pDen}$, called $\\text{FS}(1/${pDen})$ in Stat 110`,
            solutionSteps: [
              `Since $T \\in \\{1, 2, 3, \\dots\\}$ counts the winning flip too, $E[T] = \\frac{1}{p} = ${pDen}$.`,
              `In Blitzstein & Hwang (Stat 110), this is First Success $\\text{FS}(p)$; in Pitman (Stat 134), it is called $\\text{Geometric}(p)$!`,
            ],
          },
          rng,
          `$E[T] = ${pDen}$ — called $\\text{FS}(1/${pDen})$ in Stat 110`,
          [
            `$E[T] = ${pDen - 1}$ — called $\\text{FS}(1/${pDen})$ in Stat 110`,
            `$E[T] = ${pDen - 1}$ — called $\\text{Geom}(1/${pDen})$ in Stat 110`,
            `$E[T] = ${pDen}$ — called $\\text{Geom}(1/${pDen})$ in Stat 110`,
          ]
        );
      }
      return buildMcq(
        {
          id: `ch3-geom-trap-${seed}`,
          moduleId: 'ch3-discrete',
          subskillId: 'ch3-geonb',
          templateId: 'ch3-geom-trap',
          difficulty,
          examTag: 'Stat 110 core',
          prompt: `Let $X$ be the number of **Tails before** the first Heads on a coin with $P(H) = 1/${pDen}$. What is $E[X]$ and its support?`,
          hint: 'Here you can get 0 tails before the first head! That shifts the mean down by 1 compared to total flips.',
          answerDisplay: `$E[X] = ${pDen - 1}$, support $\\{0, 1, 2, \\dots\\}$`,
          solutionSteps: [
            `This is Stat 110's $\\text{Geom}(p)$ (failures before 1st success): $X = T - 1$.`,
            `$E[X] = \\frac{1 - p}{p} = \\frac{1}{p} - 1 = ${pDen - 1}$, with support $\\{0, 1, 2, \\dots\\}$.`,
          ],
        },
        rng,
        `$E[X] = ${pDen - 1}$, support $\\{0, 1, 2, \\dots\\}$`,
        [
          `$E[X] = ${pDen}$, support $\\{1, 2, 3, \\dots\\}$`,
          `$E[X] = ${pDen}$, support $\\{0, 1, 2, \\dots\\}$`,
          `$E[X] = ${pDen - 1}$, support $\\{1, 2, 3, \\dots\\}$`,
        ]
      );
    },
  },
  {
    templateId: 'ch3-negbin-prob',
    subskillId: 'ch3-geonb',
    moduleId: 'ch3-discrete',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const r = rng.int(2, 3);
      const n = r + rng.int(1, 4);
      const p = rng.pick([0.25, 0.3, 0.4, 0.5]);
      const ans = choose(n - 1, r - 1) * Math.pow(p, r) * Math.pow(1 - p, n - r);
      return buildNumeric({
        id: `ch3-negbin-prob-${seed}`,
        moduleId: 'ch3-discrete',
        subskillId: 'ch3-geonb',
        templateId: 'ch3-negbin-prob',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `You shoot free throws independently with make probability $${p}$. What is the probability that your **${r}th make occurs on your ${n}th shot**?`,
        hint: `Shot ${n} MUST be a make, and among the first ${n - 1} shots you need exactly ${r - 1} makes.`,
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `Do NOT use $\\binom{${n}}{${r}}$! Fix the last shot (${n}) as a success.`,
          `Choose where the earlier ${r - 1} successes occur among the first ${n - 1} shots: $\\binom{${n - 1}}{${r - 1}} = ${choose(n - 1, r - 1)}$.`,
          `Multiply by $p^{${r}}(1-p)^{${n - r}} = (${p})^{${r}}(${fmt(1 - p, 2)})^{${n - r}}$ to get $${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch3-story-match',
    subskillId: 'ch3-story',
    moduleId: 'ch3-discrete',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const stories = [
        {
          prompt: `A pond holds 40 tagged fish and 60 untagged fish. You net 12 fish **without replacement**. Which distribution models the count of tagged fish?`,
          correct: '$\\text{HGeom}(40, 60, 12)$',
          wrong: ['$\\text{Bin}(12, 0.4)$', '$\\text{NBin}(12, 0.4)$', '$\\text{Pois}(4.8)$'],
          why: 'Counting successes in a fixed sample drawn WITHOUT replacement from a finite population is Hypergeometric.',
        },
        {
          prompt: `Emails arrive randomly at an average rate of 4 per hour. Which distribution models the number of emails arriving in the next 30 minutes?`,
          correct: '$\\text{Pois}(2)$',
          wrong: ['$\\text{Pois}(4)$', '$\\text{Exp}(2)$', '$\\text{Bin}(30, 4/60)$'],
          why: 'Scale the rate linearly with time: $4 \\text{ hr}^{-1} \\times 0.5 \\text{ hr} = 2$. Count of arrivals is Poisson; waiting time is Exponential.',
        },
        {
          prompt: `You roll a fair die until you see 3 sixes. Which distribution models the **number of non-sixes** you rolled before finishing?`,
          correct: '$\\text{NBin}(3, 1/6)$ (Stat 110 definition)',
          wrong: ['$\\text{Bin}(3, 1/6)$', '$\\text{HGeom}(3, 5, 6)$', '$\\text{Pois}(1/2)$'],
          why: 'Counting independent failures before the $r$-th success is Negative Binomial (Stat 110 convention).',
        },
      ];
      const s = rng.pick(stories);
      return buildMcq(
        {
          id: `ch3-story-match-${seed}`,
          moduleId: 'ch3-discrete',
          subskillId: 'ch3-story',
          templateId: 'ch3-story-match',
          difficulty,
          examTag: 'Stat 110 core',
          prompt: s.prompt,
          hint: 'Check: fixed $n$ or fixed $r$? With or without replacement? Count or waiting time?',
          solutionSteps: [s.why],
          answerDisplay: s.correct,
        },
        rng,
        s.correct,
        s.wrong
      );
    },
  },
  {
    templateId: 'ch3-min-geom',
    subskillId: 'ch3-story',
    moduleId: 'ch3-discrete',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const p1 = rng.pick([0.2, 0.25, 0.4]);
      const p2 = rng.pick([0.3, 0.5, 0.2]);
      const k = rng.int(2, 4);
      const ans = Math.pow((1 - p1) * (1 - p2), k - 1);
      return buildNumeric({
        id: `ch3-min-geom-${seed}`,
        moduleId: 'ch3-discrete',
        subskillId: 'ch3-story',
        templateId: 'ch3-min-geom',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `Alice and Bob flip coins independently every minute ($P_A(H)=${p1}$, $P_B(H)=${p2}$). Let $T_A, T_B$ be the **trial numbers** ($\\ge 1$) of their first heads. Find $P(\\min(T_A, T_B) \\ge ${k})$.`,
        hint: '$\\min(T_A, T_B) \\ge k$ holds iff BOTH $T_A \\ge k$ AND $T_B \\ge k$ (no heads in the first $k-1$ minutes).',
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `By independence, $P(\\min(T_A, T_B) \\ge ${k}) = P(T_A \\ge ${k}) P(T_B \\ge ${k})$.`,
          `$P(T_A \\ge ${k}) = (1 - ${p1})^{${k - 1}}$ and $P(T_B \\ge ${k}) = (1 - ${p2})^{${k - 1}}$.`,
          `Product: $(${fmt((1 - p1) * (1 - p2), 3)})^{${k - 1}} = ${fmt(ans, 4)}$. (Bonus: $\\min$ is itself Geometric with $p = p_1 + p_2 - p_1 p_2$!)`,
        ],
      });
    },
  },

  // =========================================================================
  // CHAPTER 4: EXPECTATION, VARIANCE & POISSON
  // =========================================================================
  {
    templateId: 'ch4-empty-bins-ind',
    subskillId: 'ch4-indicators',
    moduleId: 'ch4-expectation',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const m = rng.int(4, 10);
      const n = rng.int(4, 12);
      const askOccupied = difficulty === 3 && rng.next() < 0.5;
      const eEmpty = m * Math.pow((m - 1) / m, n);
      const ans = askOccupied ? m - eEmpty : eEmpty;
      return buildNumeric({
        id: `ch4-empty-bins-ind-${seed}`,
        moduleId: 'ch4-expectation',
        subskillId: 'ch4-indicators',
        templateId: 'ch4-empty-bins-ind',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `${n} balls are dropped independently and uniformly at random into ${m} bins. Using indicator variables, find the expected number of **${askOccupied ? 'occupied (non-empty)' : 'empty'}** bins.`,
        hint: `Let $I_j = 1$ if bin $j$ is empty. Linearity gives $E[\\sum I_j] = ${m} \\cdot P(\\text{bin } 1 \\text{ empty})$.`,
        correctValue: ans,
        tolerance: 0.01,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `For each bin $j \\in \\{1, \\dots, ${m}\\}$, let $I_j$ indicate that bin $j$ receives 0 balls.`,
          `Each ball misses bin $j$ with probability $\\frac{${m - 1}}{${m}}$, so $E[I_j] = \\left(\\frac{${m - 1}}{${m}}\\right)^{${n}} = ${fmt(Math.pow((m - 1) / m, n), 4)}$.`,
          `By linearity, $E[\\text{empty}] = ${m} \\left(\\frac{${m - 1}}{${m}}\\right)^{${n}} = ${fmt(eEmpty, 4)}$.`,
          ...(askOccupied ? [`Occupied bins = $${m} - \\text{empty}$, so $E[\\text{occupied}] = ${m} - ${fmt(eEmpty, 4)} = ${fmt(ans, 4)}$.`] : []),
        ],
      });
    },
  },
  {
    templateId: 'ch4-adjacent-pairs-ind',
    subskillId: 'ch4-indicators',
    moduleId: 'ch4-expectation',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const r = rng.int(3, 6);
      const b = rng.int(3, 6);
      const n = r + b;
      // Linear lineup of r red, b blue: expected number of adjacent (R, B) or (B, R) color switches
      const pSwitch = (2 * r * b) / (n * (n - 1));
      const ans = (n - 1) * pSwitch;
      return buildNumeric({
        id: `ch4-adjacent-pairs-ind-${seed}`,
        moduleId: 'ch4-expectation',
        subskillId: 'ch4-indicators',
        templateId: 'ch4-adjacent-pairs-ind',
        difficulty,
        examTag: 'Pitman classic',
        prompt: `${r} red books and ${b} blue books are shuffled randomly on a shelf. Let $X$ be the number of **adjacent pairs of different colors** (a red next to a blue). Find $E[X]$.`,
        hint: `Write $X = \\sum_{i=1}^{${n - 1}} I_i$ where $I_i = 1$ if positions $i$ and $i+1$ have opposite colors. Linearity ignores dependence!`,
        correctValue: ans,
        tolerance: 0.01,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `There are $${n - 1}$ adjacent pairs on a shelf.`,
          `For any single pair $(i, i+1)$, $P(\\text{different colors}) = \\frac{2 \\cdot ${r} \\cdot ${b}}{${n}(${n}-1)} = ${fmt(pSwitch, 4)}$.`,
          `Even though the indicators overlap and depend on each other, linearity holds: $E[X] = (${n - 1}) \\cdot ${fmt(pSwitch, 4)} = \\frac{2 \\cdot ${r} \\cdot ${b}}{${n}} = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch4-var-linear',
    subskillId: 'ch4-variance',
    moduleId: 'ch4-expectation',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const a = rng.int(2, 4);
      const b = rng.int(2, 5);
      const c = rng.int(3, 12);
      const vX = rng.int(2, 6);
      const vY = rng.int(2, 6);
      const ans = a * a * vX + b * b * vY;
      return buildNumeric({
        id: `ch4-var-linear-${seed}`,
        moduleId: 'ch4-expectation',
        subskillId: 'ch4-variance',
        templateId: 'ch4-var-linear',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Independent RVs $X$ and $Y$ satisfy $\\text{Var}(X) = ${vX}$ and $\\text{Var}(Y) = ${vY}$. Compute $\\text{Var}(${a}X - ${b}Y + ${c})$.`,
        hint: 'Constants vanish, coefficients get squared, and independent variances ADD even with a minus sign!',
        correctValue: ans,
        tolerance: 0.01,
        answerDisplay: `${ans}`,
        solutionSteps: [
          `$\\text{Var}(${a}X - ${b}Y + ${c}) = ${a}^2 \\text{Var}(X) + (-${b})^2 \\text{Var}(Y) + 0$.`,
          `$= ${a * a}(${vX}) + ${b * b}(${vY}) = ${a * a * vX} + ${b * b * vY} = ${ans}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch4-hgeom-var',
    subskillId: 'ch4-variance',
    moduleId: 'ch4-expectation',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const N = rng.pick([10, 12, 16, 20]);
      const w = rng.int(3, N - 3);
      const n = rng.int(3, 6);
      const p = w / N;
      const fpc = (N - n) / (N - 1);
      const ans = n * p * (1 - p) * fpc;
      return buildNumeric({
        id: `ch4-hgeom-var-${seed}`,
        moduleId: 'ch4-expectation',
        subskillId: 'ch4-variance',
        templateId: 'ch4-hgeom-var',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `Draw $n = ${n}$ balls **without replacement** from an urn with ${w} white and ${N - w} black balls ($N = ${N}$). Let $X$ be the white count. Compute $\\text{Var}(X)$.`,
        hint: 'Multiply the Binomial variance $np(1-p)$ by the finite population correction factor $\\frac{N-n}{N-1}$.',
        correctValue: ans,
        tolerance: 0.01,
        answerDisplay: fmt(ans, 4),
        solutionSteps: [
          `Here $p = \\frac{${w}}{${N}} = ${fmt(p, 3)}$.`,
          `Finite population correction: $\\frac{${N}-${n}}{${N}-1} = \\frac{${N - n}}{${N - 1}} = ${fmt(fpc, 4)}$.`,
          `$\\text{Var}(X) = ${n}(${fmt(p, 3)})(${fmt(1 - p, 3)})\\left(\\frac{${N - n}}{${N - 1}}\\right) = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch4-lotus-pois',
    subskillId: 'ch4-lotus',
    moduleId: 'ch4-expectation',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const lam = rng.int(1, 3);
      const base = rng.pick([2, 3]);
      const ans = Math.exp(lam * (base - 1));
      return buildNumeric({
        id: `ch4-lotus-pois-${seed}`,
        moduleId: 'ch4-expectation',
        subskillId: 'ch4-lotus',
        templateId: 'ch4-lotus-pois',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `Let $X \\sim \\text{Pois}(${lam})$. Use LOTUS (and the Taylor series of $e^x$) to compute $E[${base}^X]$.`,
        hint: `$E[${base}^X] = \\sum_{k=0}^\\infty ${base}^k e^{-${lam}} \\frac{${lam}^k}{k!} = e^{-${lam}} \\sum_{k=0}^\\infty \\frac{(${base * lam})^k}{k!}$.`,
        correctValue: ans,
        tolerance: 0.02,
        formatNote: `Expression like e^${lam * (base - 1)} or decimal`,
        answerDisplay: `e^{${lam * (base - 1)}} \\approx ${fmt(ans, 3)}`,
        solutionSteps: [
          `By LOTUS, $E[${base}^X] = e^{-${lam}} \\sum_{k=0}^\\infty \\frac{(${base}\\cdot ${lam})^k}{k!}$.`,
          `The sum is $e^{${base * lam}}$, so $E[${base}^X] = e^{-${lam}} e^{${base * lam}} = e^{${lam * (base - 1)}} \\approx ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch4-coupon-collector',
    subskillId: 'ch4-lotus',
    moduleId: 'ch4-expectation',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const n = rng.int(4, 7);
      let H = 0;
      for (let k = 1; k <= n; k++) H += 1 / k;
      const ans = n * H;
      return buildNumeric({
        id: `ch4-coupon-collector-${seed}`,
        moduleId: 'ch4-expectation',
        subskillId: 'ch4-lotus',
        templateId: 'ch4-coupon-collector',
        difficulty,
        examTag: 'Pitman classic',
        prompt: `Every cereal box contains one of ${n} distinct stickers chosen uniformly at random. What is the expected number of boxes you must buy to collect **all ${n} stickers**?`,
        hint: `Break into stages: $T = T_1 + T_2 + \\dots + T_{${n}}$ where $T_j \\sim \\text{FS}\\left(\\frac{${n}-j+1}{${n}}\\right)$.`,
        correctValue: ans,
        tolerance: 0.02,
        answerDisplay: `${n} H_{${n}} \\approx ${fmt(ans, 3)}`,
        solutionSteps: [
          `Once you have $j-1$ stickers, the probability the next box is new is $\\frac{${n}-j+1}{${n}}$, so the expected wait (including the winning box) is $\\frac{${n}}{${n}-j+1}$.`,
          `Summing by linearity: $E[T] = ${n}\\left(1 + \\frac{1}{2} + \\dots + \\frac{1}{${n}}\\right) = ${n} \\cdot ${fmt(H, 4)} = ${fmt(ans, 3)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch4-poisson-sum-cond',
    subskillId: 'ch4-poisson',
    moduleId: 'ch4-expectation',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const l1 = rng.int(2, 5);
      const l2 = rng.int(2, 5);
      const askCond = difficulty === 3;
      if (askCond) {
        const n = rng.int(3, 5);
        const k = rng.int(1, n - 1);
        const p = l1 / (l1 + l2);
        const ans = binomialPmf(k, n, p);
        return buildNumeric({
          id: `ch4-poisson-sum-cond-${seed}`,
          moduleId: 'ch4-expectation',
          subskillId: 'ch4-poisson',
          templateId: 'ch4-poisson-sum-cond',
          difficulty,
          examTag: 'Final Exam style',
          prompt: `Independent $X \\sim \\text{Pois}(${l1})$ and $Y \\sim \\text{Pois}(${l2})$. Compute $P(X = ${k} \\mid X + Y = ${n})$.`,
          hint: `Given $X + Y = n$, the conditional distribution of $X$ is $\\text{Bin}\\left(n, \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}\\right)$!`,
          correctValue: ans,
          tolerance: 0.002,
          answerDisplay: fmt(ans, 4),
          solutionSteps: [
            `Because $X + Y \\sim \\text{Pois}(${l1 + l2})$, Bayes rule yields $X \\mid (X+Y=${n}) \\sim \\text{Bin}\\left(${n}, \\frac{${l1}}{${l1 + l2}}\\right)$.`,
            `$P(X=${k} \\mid X+Y=${n}) = \\binom{${n}}{${k}}\\left(\\frac{${l1}}{${l1 + l2}}\\right)^{${k}}\\left(\\frac{${l2}}{${l1 + l2}}\\right)^{${n - k}} = ${fmt(ans, 4)}$.`,
          ],
        });
      }
      const k = rng.int(2, 5);
      const ans = poissonPmf(k, l1 + l2);
      return buildNumeric({
        id: `ch4-poisson-sum-cond-${seed}`,
        moduleId: 'ch4-expectation',
        subskillId: 'ch4-poisson',
        templateId: 'ch4-poisson-sum-cond',
        difficulty,
        examTag: 'Midterm 1 style',
        prompt: `Independent $X \\sim \\text{Pois}(${l1})$ and $Y \\sim \\text{Pois}(${l2})$. Compute $P(X + Y = ${k})$.`,
        hint: 'Sum of independent Poissons is Poisson with rate $\\lambda_1 + \\lambda_2$.',
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: `e^{-${l1 + l2}}\\frac{${l1 + l2}^{${k}}}{${k}!} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `$X + Y \\sim \\text{Pois}(${l1} + ${l2}) = \\text{Pois}(${l1 + l2})$.`,
          `$P(X + Y = ${k}) = e^{-${l1 + l2}} \\frac{${l1 + l2}^{${k}}}{${k}!} = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch4-poisson-empty-bins',
    subskillId: 'ch4-poisson',
    moduleId: 'ch4-expectation',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const mu = rng.int(4, 12);
      const k = rng.int(3, 6);
      const ans = k * Math.exp(-mu / k);
      return buildNumeric({
        id: `ch4-poisson-empty-bins-${seed}`,
        moduleId: 'ch4-expectation',
        subskillId: 'ch4-poisson',
        templateId: 'ch4-poisson-empty-bins',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `A post office receives $N \\sim \\text{Pois}(${mu})$ letters and routes each independently and uniformly to one of ${k} bins. Find the exact expected number of **empty** bins.`,
        hint: 'Poisson thinning! Each bin independently receives a $\\text{Pois}(\\mu / k)$ count of letters.',
        correctValue: ans,
        tolerance: 0.01,
        formatNote: `Expression like ${k}*e^(-${mu}/${k}) or decimal`,
        answerDisplay: `${k} e^{-${formatFraction(mu, k)}} \\approx ${fmt(ans, 3)}`,
        solutionSteps: [
          `This is a classic UC Berkeley Stat 134 final exam problem! By Poisson thinning, bin $j$ receives $N_j \\sim \\text{Pois}(${mu}/${k})$.`,
          `$P(\\text{bin } j \\text{ is empty}) = P(N_j = 0) = e^{-${mu}/${k}} = ${fmt(Math.exp(-mu / k), 4)}$.`,
          `By linearity over ${k} indicator variables, $E[\\text{empty bins}] = ${k} e^{-${mu}/${k}} = ${fmt(ans, 3)}$.`,
        ],
      });
    },
  },

  // =========================================================================
  // CHAPTER 5: CONTINUOUS RANDOM VARIABLES
  // =========================================================================
  {
    templateId: 'ch5-pdf-poly',
    subskillId: 'ch5-pdfcdf',
    moduleId: 'ch5-continuous',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const m = rng.int(1, 3);
      const a = rng.int(2, 4);
      const cDen = Math.pow(a, m + 1);
      const cNum = m + 1;
      const askMedian = difficulty === 3;
      if (askMedian) {
        const med = a * Math.pow(0.5, 1 / (m + 1));
        return buildNumeric({
          id: `ch5-pdf-poly-${seed}`,
          moduleId: 'ch5-continuous',
          subskillId: 'ch5-pdfcdf',
          templateId: 'ch5-pdf-poly',
          difficulty,
          examTag: 'Midterm 2 style',
          prompt: `Let $X$ have PDF $f(x) = c x^{${m}}$ on $[0, ${a}]$ (and $0$ elsewhere). Find the **median** $m$ of $X$ (where $F(m) = 1/2$).`,
          hint: `First solve $\\int_0^{${a}} c x^{${m}} dx = 1$ to get $F(x) = (x/${a})^{${m + 1}}$, then set $F(m) = 1/2$.`,
          correctValue: med,
          tolerance: 0.01,
          answerDisplay: `${a} \\cdot 2^{-1/${m + 1}} \\approx ${fmt(med, 3)}`,
          solutionSteps: [
            `$F(x) = \\left(\\frac{x}{${a}}\\right)^{${m + 1}}$ on $[0, ${a}]$.`,
            `Set $\\left(\\frac{m}{${a}}\\right)^{${m + 1}} = \\frac{1}{2} \\implies m = ${a} \\cdot (1/2)^{1/${m + 1}} = ${fmt(med, 4)}$.`,
          ],
        });
      }
      return buildNumeric({
        id: `ch5-pdf-poly-${seed}`,
        moduleId: 'ch5-continuous',
        subskillId: 'ch5-pdfcdf',
        templateId: 'ch5-pdf-poly',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Suppose $f(x) = c x^{${m}}$ for $0 \\le x \\le ${a}$, and $0$ otherwise. Find the normalizing constant $c$ so that $f$ is a valid PDF.`,
        hint: `Integrate $c x^{${m}}$ from $0$ to ${a} and set equal to $1$.`,
        correctValue: cNum / cDen,
        tolerance: 0.002,
        answerDisplay: `${formatFraction(cNum, cDen)} \\approx ${fmt(cNum / cDen)}`,
        solutionSteps: [
          `$\\int_0^{${a}} c x^{${m}} \\, dx = c \\cdot \\frac{${a}^{${m + 1}}}{${m + 1}} = c \\cdot \\frac{${cDen}}{${cNum}} = 1$.`,
          `Thus $c = ${formatFraction(cNum, cDen)} \\approx ${fmt(cNum / cDen)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch5-pareto-tail',
    subskillId: 'ch5-pdfcdf',
    moduleId: 'ch5-continuous',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const alpha = rng.int(1, 3);
      const b = rng.int(2, 5);
      const ans = Math.pow(b, -alpha);
      const k = alpha + 1;
      return buildNumeric({
        id: `ch5-pareto-tail-${seed}`,
        moduleId: 'ch5-continuous',
        subskillId: 'ch5-pdfcdf',
        templateId: 'ch5-pareto-tail',
        difficulty,
        examTag: 'Midterm 2 style',
        prompt: `Let $Z$ have PDF $f(z) = \\frac{${alpha}}{z^{${k}}}$ for $z \\ge 1$ (and $0$ for $z < 1$). Compute $P(Z > ${b})$.`,
        hint: `Integrate $f(z)$ from ${b} to $\\infty$.`,
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: `${formatFraction(1, Math.pow(b, alpha))} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `$P(Z > ${b}) = \\int_{${b}}^{\\infty} ${alpha} z^{-${k}} \\, dz = \\left[ -z^{-${alpha}} \\right]_{${b}}^{\\infty} = ${b}^{-${alpha}} = ${formatFraction(1, Math.pow(b, alpha))} \\approx ${fmt(ans)}$.`,
          `(Note: for $\\alpha = 1$, this is the exact heavy-tailed density $1/z^2$ featured in past Berkeley Stat 134 Midterm 2 reviews!)`,
        ],
      });
    },
  },
  {
    templateId: 'ch5-exp-memoryless',
    subskillId: 'ch5-unifexp',
    moduleId: 'ch5-continuous',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const lam = rng.pick([0.5, 1, 2, 3]);
      const s = rng.int(2, 6);
      const t = rng.int(1, 3);
      const ans = Math.exp(-lam * t);
      return buildNumeric({
        id: `ch5-exp-memoryless-${seed}`,
        moduleId: 'ch5-continuous',
        subskillId: 'ch5-unifexp',
        templateId: 'ch5-exp-memoryless',
        difficulty,
        examTag: 'Stat 110 core',
        prompt: `Let $X \\sim \\text{Exp}(${lam})$ (rate parameterization, mean $1/${lam}$). Compute $P(X > ${s + t} \\mid X > ${s})$.`,
        hint: 'Use the memoryless property of the Exponential: $P(X > s + t \\mid X > s) = P(X > t)$.',
        correctValue: ans,
        tolerance: 0.002,
        formatNote: `Expression like e^(-${lam * t}) or decimal`,
        answerDisplay: `e^{-${fmt(lam * t, 2)}} \\approx ${fmt(ans)}`,
        solutionSteps: [
          `By memorylessness, waiting past $s = ${s}$ resets the clock: $P(X > ${s + t} \\mid X > ${s}) = P(X > ${t})$.`,
          `$P(X > ${t}) = e^{-${lam} \\cdot ${t}} = e^{-${fmt(lam * t, 2)}} = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch5-competing-exp',
    subskillId: 'ch5-unifexp',
    moduleId: 'ch5-continuous',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const l1 = rng.int(1, 5);
      const l2 = rng.int(1, 5);
      const askMinMean = difficulty === 3 && rng.next() < 0.5;
      const ans = askMinMean ? 1 / (l1 + l2) : l1 / (l1 + l2);
      return buildNumeric({
        id: `ch5-competing-exp-${seed}`,
        moduleId: 'ch5-continuous',
        subskillId: 'ch5-unifexp',
        templateId: 'ch5-competing-exp',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `Two independent servers have failure times $T_1 \\sim \\text{Exp}(${l1})$ and $T_2 \\sim \\text{Exp}(${l2})$ (rates per hour). Find ${askMinMean ? '$E[\\min(T_1, T_2)]$' : '$P(T_1 < T_2)$'}.`,
        hint: askMinMean
          ? '$\\min(T_1, T_2) \\sim \\text{Exp}(\\lambda_1 + \\lambda_2)$.'
          : 'Competing exponentials: $P(T_1 < T_2) = \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2}$.',
        correctValue: ans,
        tolerance: 0.002,
        answerDisplay: askMinMean
          ? `${formatFraction(1, l1 + l2)} \\approx ${fmt(ans)}`
          : `${formatFraction(l1, l1 + l2)} \\approx ${fmt(ans)}`,
        solutionSteps: askMinMean
          ? [
              `$P(\\min(T_1, T_2) > t) = P(T_1 > t)P(T_2 > t) = e^{-(${l1}+${l2})t}$, so $\\min(T_1, T_2) \\sim \\text{Exp}(${l1 + l2})$.`,
              `Mean: $\\frac{1}{${l1 + l2}} = ${fmt(ans, 4)}$ hours.`,
            ]
          : [
              `By integration (or competing risks), $P(T_1 < T_2) = \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2} = ${formatFraction(l1, l1 + l2)} \\approx ${fmt(ans)}$.`,
            ],
      });
    },
  },
  {
    templateId: 'ch5-normal-std',
    subskillId: 'ch5-normal',
    moduleId: 'ch5-continuous',
    minDifficulty: 1,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const mu = rng.int(10, 50);
      const sigma = rng.pick([2, 4, 5, 10]);
      const z1 = rng.pick([-1.5, -1, 0, 0.5]);
      const z2 = rng.pick([1, 1.5, 2]);
      const a = mu + z1 * sigma;
      const b = mu + z2 * sigma;
      const ans = stdNormalCdf(z2) - stdNormalCdf(z1);
      return buildNumeric({
        id: `ch5-normal-std-${seed}`,
        moduleId: 'ch5-continuous',
        subskillId: 'ch5-normal',
        templateId: 'ch5-normal-std',
        difficulty,
        examTag: 'Midterm 2 style',
        prompt: `Let $X \\sim \\mathcal{N}(${mu}, ${sigma * sigma})$ (note: **variance** is ${sigma * sigma}!). Compute $P(${a} < X < ${b})$.`,
        hint: `Divide by SD $\\sigma = ${sigma}$, NOT variance ${sigma * sigma}! You can even type \`Phi(${z2}) - Phi(${z1})\`.`,
        correctValue: ans,
        tolerance: 0.004,
        formatNote: `Supports Phi(z) directly! e.g. Phi(${z2})-Phi(${z1})`,
        answerDisplay: `\\Phi(${z2}) - \\Phi(${z1}) \\approx ${fmt(ans)}`,
        solutionSteps: [
          `Extract SD: $\\sigma = \\sqrt{${sigma * sigma}} = ${sigma}$.`,
          `Standardize endpoints: $z_1 = \\frac{${a} - ${mu}}{${sigma}} = ${z1}$, $z_2 = \\frac{${b} - ${mu}}{${sigma}} = ${z2}$.`,
          `$P(${a} < X < ${b}) = \\Phi(${z2}) - \\Phi(${z1}) \\approx ${fmt(stdNormalCdf(z2), 4)} - ${fmt(stdNormalCdf(z1), 4)} = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
  {
    templateId: 'ch5-normal-phi-mcq',
    subskillId: 'ch5-normal',
    moduleId: 'ch5-continuous',
    minDifficulty: 1,
    maxDifficulty: 2,
    generate(rng, seed, difficulty) {
      const k = rng.pick([1.2, 1.5, 1.8, 2.0, 2.5]);
      const mu = rng.int(5, 20);
      const sigma = rng.pick([2, 3, 4]);
      return buildMcq(
        {
          id: `ch5-normal-phi-mcq-${seed}`,
          moduleId: 'ch5-continuous',
          subskillId: 'ch5-normal',
          templateId: 'ch5-normal-phi-mcq',
          difficulty,
          examTag: 'Final Exam style',
          prompt: `Let $X \\sim \\mathcal{N}(${mu}, ${sigma * sigma})$. Which expression equals $P(|X - ${mu}| \\le ${fmt(k * sigma, 2)})$?`,
          hint: 'Rewrite $|Z| \\le k$ as $\\Phi(k) - \\Phi(-k)$, then apply symmetry $\\Phi(-k) = 1 - \\Phi(k)$.',
          answerDisplay: `$2\\Phi(${k}) - 1$`,
          solutionSteps: [
            `$P(|X - ${mu}| \\le ${fmt(k * sigma, 2)}) = P\\left(|Z| \\le \\frac{${fmt(k * sigma, 2)}}{${sigma}}\\right) = P(-${k} \\le Z \\le ${k})$.`,
            `By symmetry, $\\Phi(${k}) - (1 - \\Phi(${k})) = 2\\Phi(${k}) - 1$.`,
          ],
        },
        rng,
        `$2\\Phi(${k}) - 1$`,
        [
          `$1 - \\Phi(${k})$`,
          `$2\\Phi(${fmt(k / sigma, 2)}) - 1$`,
          `$2(1 - \\Phi(${k}))$`,
        ]
      );
    },
  },
  {
    templateId: 'ch5-cont-corr',
    subskillId: 'ch5-contcorr',
    moduleId: 'ch5-continuous',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const n = rng.pick([100, 144, 400]);
      const p = 0.5;
      const mu = n * p;
      const sd = Math.sqrt(n * p * (1 - p));
      const a = mu + 2;
      const b = mu + 8;
      return buildMcq(
        {
          id: `ch5-cont-corr-${seed}`,
          moduleId: 'ch5-continuous',
          subskillId: 'ch5-contcorr',
          templateId: 'ch5-cont-corr',
          difficulty,
          examTag: 'Midterm 2 style',
          prompt: `For $X \\sim \\text{Bin}(${n}, 0.5)$ ($\\mu = ${mu}, \\sigma = ${sd}$), which expression applies the **continuity correction** correctly to approximate $P(${a} \\le X \\le ${b})$?`,
          hint: 'Expand integer interval $[a, b]$ to $[a - 0.5, b + 0.5]$ so the entire bars for $a$ and $b$ are included.',
          answerDisplay: `$\\Phi\\!\\left(\\frac{${b + 0.5 - mu}}{${sd}}\\right) - \\Phi\\!\\left(\\frac{${a - 0.5 - mu}}{${sd}}\\right)$`,
          solutionSteps: [
            `Each integer $k$ occupies $[k - 0.5, k + 0.5]$ in the histogram.`,
            `To include both ${a} and ${b}, integrate from $${a - 0.5}$ to $${b + 0.5}$, standardizing with $\\mu = ${mu}, \\sigma = ${sd}$.`,
          ],
        },
        rng,
        `$\\Phi\\!\\left(\\frac{${b + 0.5 - mu}}{${sd}}\\right) - \\Phi\\!\\left(\\frac{${a - 0.5 - mu}}{${sd}}\\right)$`,
        [
          `$\\Phi\\!\\left(\\frac{${b - 0.5 - mu}}{${sd}}\\right) - \\Phi\\!\\left(\\frac{${a + 0.5 - mu}}{${sd}}\\right)$`,
          `$\\Phi\\!\\left(\\frac{${b - mu}}{${sd}}\\right) - \\Phi\\!\\left(\\frac{${a - mu}}{${sd}}\\right)$`,
          `$\\Phi\\!\\left(\\frac{${b + 0.5 - mu}}{${sd * sd}}\\right) - \\Phi\\!\\left(\\frac{${a - 0.5 - mu}}{${sd * sd}}\\right)$`,
        ]
      );
    },
  },
  {
    templateId: 'ch5-normal-diff',
    subskillId: 'ch5-contcorr',
    moduleId: 'ch5-continuous',
    minDifficulty: 2,
    maxDifficulty: 3,
    generate(rng, seed, difficulty) {
      const m1 = rng.int(10, 20);
      const m2 = m1 - rng.int(2, 5);
      const v1 = rng.pick([9, 12, 16]);
      const v2 = rng.pick([9, 13, 16]);
      const diffMean = m1 - m2;
      const diffSd = Math.sqrt(v1 + v2);
      const z = diffMean / diffSd;
      const ans = stdNormalCdf(z);
      return buildNumeric({
        id: `ch5-normal-diff-${seed}`,
        moduleId: 'ch5-continuous',
        subskillId: 'ch5-contcorr',
        templateId: 'ch5-normal-diff',
        difficulty,
        examTag: 'Final Exam style',
        prompt: `Independent $X \\sim \\mathcal{N}(${m1}, ${v1})$ and $Y \\sim \\mathcal{N}(${m2}, ${v2})$. Compute $P(X > Y)$.`,
        hint: 'Define $D = X - Y$. Find $E[D]$ and $\\text{Var}(D) = \\text{Var}(X) + \\text{Var}(Y)$, then compute $P(D > 0)$.',
        correctValue: ans,
        tolerance: 0.004,
        answerDisplay: `\\Phi(${fmt(z, 3)}) \\approx ${fmt(ans)}`,
        solutionSteps: [
          `$D = X - Y \\sim \\mathcal{N}(${m1} - ${m2}, ${v1} + ${v2}) = \\mathcal{N}(${diffMean}, ${v1 + v2})$.`,
          `$P(D > 0) = P\\left(Z > \\frac{0 - ${diffMean}}{\\sqrt{${v1 + v2}}}\\right) = \\Phi\\left(\\frac{${diffMean}}{\\sqrt{${v1 + v2}}}\\right) = ${fmt(ans, 4)}$.`,
        ],
      });
    },
  },
];
