export interface DistributionRow {
  name: string;
  notation: string;
  kind: 'Discrete' | 'Continuous';
  support: string;
  pmfPdf: string;
  mean: string;
  variance: string;
  mgf: string;
  trapNote?: string;
}

export const DISTRIBUTIONS: DistributionRow[] = [
  {
    name: 'Bernoulli',
    notation: '$\\text{Bern}(p)$',
    kind: 'Discrete',
    support: '$\\{0, 1\\}$',
    pmfPdf: '$p^x (1-p)^{1-x}$',
    mean: '$p$',
    variance: '$p(1-p)$',
    mgf: '$1 - p + pe^t$',
  },
  {
    name: 'Binomial',
    notation: '$\\text{Bin}(n, p)$',
    kind: 'Discrete',
    support: '$0, 1, \\dots, n$',
    pmfPdf: '$\\binom{n}{k} p^k (1-p)^{n-k}$',
    mean: '$np$',
    variance: '$np(1-p)$',
    mgf: '$(1 - p + pe^t)^n$',
    trapNote: 'Sum of $n$ i.i.d. $\\text{Bern}(p)$. Needs independence (with replacement).',
  },
  {
    name: 'Hypergeometric',
    notation: '$\\text{HGeom}(w, b, n)$',
    kind: 'Discrete',
    support: '$\\max(0, n-b) \\le k \\le \\min(n, w)$',
    pmfPdf: '$\\frac{\\binom{w}{k}\\binom{b}{n-k}}{\\binom{w+b}{n}}$',
    mean: '$n \\frac{w}{w+b}$',
    variance: '$n p q \\frac{N-n}{N-1}$',
    mgf: '— (messy)',
    trapNote: 'Same mean as Binomial! Variance shrinks by finite population factor $\\frac{N-n}{N-1}$.',
  },
  {
    name: 'Geometric (Stat 110)',
    notation: '$\\text{Geom}(p)$',
    kind: 'Discrete',
    support: '$0, 1, 2, \\dots$ (failures before 1st hit)',
    pmfPdf: '$(1-p)^k p$',
    mean: '$\\frac{1-p}{p}$',
    variance: '$\\frac{1-p}{p^2}$',
    mgf: '$\\frac{p}{1 - (1-p)e^t}$',
    trapNote: 'TRAP: Pitman/Stat 134 defines Geometric as trials including the 1st success! Blitzstein calls that $\\text{FS}(p)$.',
  },
  {
    name: 'Geometric (Pitman / 134)',
    notation: '$\\text{FS}(p)$ / $\\text{Geom}_1(p)$',
    kind: 'Discrete',
    support: '$1, 2, 3, \\dots$ (trials to 1st hit)',
    pmfPdf: '$(1-p)^{k-1} p$',
    mean: '$\\frac{1}{p}$',
    variance: '$\\frac{1-p}{p^2}$',
    mgf: '$\\frac{pe^t}{1 - (1-p)e^t}$',
    trapNote: 'Mean shifts up by $+1$; variance is identical to the failures version!',
  },
  {
    name: 'Negative Binomial (110)',
    notation: '$\\text{NBin}(r, p)$',
    kind: 'Discrete',
    support: '$0, 1, 2, \\dots$ (failures before $r$-th hit)',
    pmfPdf: '$\\binom{k+r-1}{r-1} p^r (1-p)^k$',
    mean: '$\\frac{r(1-p)}{p}$',
    variance: '$\\frac{r(1-p)}{p^2}$',
    mgf: '$\\left(\\frac{p}{1-(1-p)e^t}\\right)^r$',
    trapNote: 'Pitman shifts support to $r, r+1, \\dots$ (total trials), mean $r/p$, same variance.',
  },
  {
    name: 'Poisson',
    notation: '$\\text{Pois}(\\lambda)$',
    kind: 'Discrete',
    support: '$0, 1, 2, \\dots$',
    pmfPdf: '$\\frac{e^{-\\lambda}\\lambda^k}{k!}$',
    mean: '$\\lambda$',
    variance: '$\\lambda$',
    mgf: '$\\exp(\\lambda(e^t - 1))$',
    trapNote: 'Independent Poisson sums stay Poisson: add the rates.',
  },
  {
    name: 'Uniform',
    notation: '$\\text{Unif}(a, b)$',
    kind: 'Continuous',
    support: '$(a, b)$',
    pmfPdf: '$\\frac{1}{b-a}$',
    mean: '$\\frac{a+b}{2}$',
    variance: '$\\frac{(b-a)^2}{12}$',
    mgf: '$\\frac{e^{tb}-e^{ta}}{t(b-a)}$',
  },
  {
    name: 'Exponential (rate)',
    notation: '$\\text{Exp}(\\lambda)$',
    kind: 'Continuous',
    support: '$x > 0$',
    pmfPdf: '$\\lambda e^{-\\lambda x}$',
    mean: '$\\frac{1}{\\lambda}$',
    variance: '$\\frac{1}{\\lambda^2}$',
    mgf: '$\\frac{\\lambda}{\\lambda - t},\\ t < \\lambda$',
    trapNote: 'Both Stat 110 and Pitman use RATE $\\lambda$ (not scale $1/\\lambda$). Always verify on outside resources.',
  },
  {
    name: 'Normal',
    notation: '$\\mathcal{N}(\\mu, \\sigma^2)$',
    kind: 'Continuous',
    support: '$\\mathbb{R}$',
    pmfPdf: '$\\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}$',
    mean: '$\\mu$',
    variance: '$\\sigma^2$',
    mgf: '$\\exp(\\mu t + \\frac{1}{2}\\sigma^2 t^2)$',
    trapNote: '2nd parameter is VARIANCE $\\sigma^2$, though we divide by SD $\\sigma$ when standardizing.',
  },
  {
    name: 'Gamma (shape, rate)',
    notation: '$\\text{Gamma}(r, \\lambda)$',
    kind: 'Continuous',
    support: '$x > 0$',
    pmfPdf: '$\\frac{\\lambda^r}{\\Gamma(r)} x^{r-1} e^{-\\lambda x}$',
    mean: '$\\frac{r}{\\lambda}$',
    variance: '$\\frac{r}{\\lambda^2}$',
    mgf: '$\\left(\\frac{\\lambda}{\\lambda - t}\\right)^r,\\ t < \\lambda$',
    trapNote: 'Pitman often writes $(r, \\lambda)$; Stat 110 writes $(a, \\lambda)$. Same order: shape first, rate second.',
  },
  {
    name: 'Beta',
    notation: '$\\text{Beta}(a, b)$',
    kind: 'Continuous',
    support: '$(0, 1)$',
    pmfPdf: '$\\frac{\\Gamma(a+b)}{\\Gamma(a)\\Gamma(b)} x^{a-1}(1-x)^{b-1}$',
    mean: '$\\frac{a}{a+b}$',
    variance: '$\\frac{ab}{(a+b)^2(a+b+1)}$',
    mgf: '— (moments easy via $B$)',
    trapNote: '$\\text{Beta}(1,1) = \\text{Unif}(0,1)$; $U_{(k)}$ of $n$ uniforms is $\\text{Beta}(k, n-k+1)$.',
  },
];

export const NOTATION_TRAPS = [
  {
    topic: 'Geometric & Neg. Binomial',
    stat110: '$\\text{Geom}(p)$ = failures before 1st success (starts at $0$, mean $\\frac{q}{p}$). $\\text{FS}(p)$ starts at $1$.',
    stat134: 'Geometric$(p)$ = trials including 1st success (starts at $1$, mean $\\frac{1}{p}$). Always read the wording!',
  },
  {
    topic: 'Exponential & Gamma',
    stat110: 'Rate parameterization: $\\text{Exp}(\\lambda)$ has mean $1/\\lambda$, $\\text{Gamma}(a,\\lambda)$ has mean $a/\\lambda$.',
    stat134: 'Pitman also uses rate $\\lambda$: $\\text{Gamma}(r, \\lambda)$. Watch out for Python `scipy.stats` which uses scale $1/\\lambda$.',
  },
  {
    topic: 'Law of Total Expectation',
    stat110: 'Called **Adam\'s Law**: $E[E[Y \\mid X]] = E[Y]$.',
    stat134: 'Called **Tower Property** or **Iterated Expectation** (same formula!).',
  },
  {
    topic: 'Law of Total Variance',
    stat110: 'Called **Eve\'s Law**: $\\text{Var}(Y) = E[\\text{Var}(Y \\mid X)] + \\text{Var}(E[Y \\mid X])$.',
    stat134: 'Called **Law of Total Variance** (EV + VE is a great mnemonic!).',
  },
  {
    topic: 'Indicator variables',
    stat110: 'Written $I_A$ (Blitzstein & Hwang emphasize symmetry and fundamental bridge $E[I_A]=P(A)$).',
    stat134: 'Often written $I(A)$ or $\\mathbf{1}_A$ in Pitman. Huge focus on Berkeley midterms & finals!',
  },
  {
    topic: 'Normal CDF & tail',
    stat110: '$\\Phi(z) = P(Z \\le z)$, $\\mathcal{N}(\\mu, \\sigma^2)$ with variance second.',
    stat134: 'Same $\\Phi(z)$; exams frequently ask for answers left unsimplified in terms of $\\Phi(\\cdot)$!',
  },
];

export const EXAM_ARCHIVE_LINKS = [
  {
    title: 'Tau Beta Pi UC Berkeley — Stat 134 Exam Archive',
    url: 'https://membrane.tbp.berkeley.edu/courses/stat_134',
    note: 'Real historical midterms, finals, and solutions from Pitman, Sly, Ibser, Stoyanov, Lucas, and others.',
  },
  {
    title: 'Official UC Berkeley Stat 134 Course Hub',
    url: 'https://stat134.org',
    note: 'Semester schedules, reading guides aligned to Pitman, section worksheets, and practice reviews.',
  },
  {
    title: 'Introduction to Probability (Blitzstein & Hwang, 2nd Ed.)',
    url: 'https://probabilitybook.net/',
    note: 'Official free online companion textbook for Harvard Stat 110, plus R code and animations.',
  },
  {
    title: 'Harvard Stat 110 Lectures (YouTube Playlist)',
    url: 'https://www.youtube.com/playlist?list=PL2SOU6wwxB0uwwH80KTQ6ht66KWxbzTIo',
    note: 'Joe Blitzstein’s complete video lectures matching the chapters in this study plan.',
  },
];
