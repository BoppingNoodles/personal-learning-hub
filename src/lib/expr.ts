import { choose, factorial, stdNormalCdf } from './math';

// Safe recursive-descent math expression evaluator (no eval / new Function).
// Supports: + - * / ^ !, parentheses, constants pi & e,
// functions sqrt, exp, ln, log, abs, Phi, choose/C/binom, implicit multiplication.

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' };

function tokenize(input: string): Token[] {
  const s = input
    .trim()
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/Φ/g, 'Phi');

  const tokens: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      if (j < s.length && (s[j] === 'e' || s[j] === 'E') && /[0-9+\-]/.test(s[j + 1] ?? '')) {
        // Scientific notation like 1.5e-3 (not Euler's e if followed by ^ or *)
        const nextIdx = s[j + 1] === '+' || s[j + 1] === '-' ? j + 2 : j + 1;
        if (nextIdx < s.length && /[0-9]/.test(s[nextIdx])) {
          j = nextIdx;
          while (j < s.length && /[0-9]/.test(s[j])) j++;
        }
      }
      const val = Number(s.slice(i, j));
      if (!Number.isFinite(val)) throw new Error(`Invalid number "${s.slice(i, j)}"`);
      tokens.push({ type: 'num', value: val });
      i = j;
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i;
      while (j < s.length && /[a-zA-Z_0-9]/.test(s[j])) j++;
      tokens.push({ type: 'id', value: s.slice(i, j) });
      i = j;
      continue;
    }
    if ('+-*/^!'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }
    if (ch === '%') {
      tokens.push({ type: 'op', value: '/' });
      tokens.push({ type: 'num', value: 100 });
      i++;
      continue;
    }
    throw new Error(`Unexpected character "${ch}"`);
  }
  return tokens;
}

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
};

const FUNCS_1: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log,
  abs: Math.abs,
  phi: stdNormalCdf,
};

const FUNCS_2: Record<string, (a: number, b: number) => number> = {
  choose,
  c: choose,
  binom: choose,
};

function canEndValue(tok: Token | undefined): boolean {
  if (!tok) return false;
  return (
    tok.type === 'num' ||
    tok.type === 'rparen' ||
    (tok.type === 'op' && tok.value === '!') ||
    (tok.type === 'id' && tok.value.toLowerCase() in CONSTANTS)
  );
}

function canStartValue(tok: Token | undefined): boolean {
  if (!tok) return false;
  return tok.type === 'num' || tok.type === 'lparen' || tok.type === 'id';
}

export function evaluateExpression(raw: string): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: 'Enter a number or expression.' };

  let tokens: Token[];
  try {
    const rawTokens = tokenize(trimmed);
    // Insert implicit '*' between e.g. 2pi, 2(3+1), (1/2)(1/3), 2Phi(1)
    tokens = [];
    for (let i = 0; i < rawTokens.length; i++) {
      const prev = rawTokens[i - 1];
      const curr = rawTokens[i];
      if (canEndValue(prev) && canStartValue(curr)) {
        tokens.push({ type: 'op', value: '*' });
      }
      tokens.push(curr);
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid syntax.' };
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpr(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && ((peek() as { value: string }).value === '+' || (peek() as { value: string }).value === '-')) {
      const op = (consume() as { value: string }).value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseUnary();
    while (peek()?.type === 'op' && ((peek() as { value: string }).value === '*' || (peek() as { value: string }).value === '/')) {
      const op = (consume() as { value: string }).value;
      const right = parseUnary();
      if (op === '/' && right === 0) throw new Error('Division by zero.');
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && (peek() as { value: string }).value === '-') {
      consume();
      return -parseUnary();
    }
    if (peek()?.type === 'op' && (peek() as { value: string }).value === '+') {
      consume();
      return parseUnary();
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePostfix();
    if (peek()?.type === 'op' && (peek() as { value: string }).value === '^') {
      consume();
      const exp = parseUnary(); // right-associative, allows e^-2
      return Math.pow(base, exp);
    }
    return base;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'op' && (peek() as { value: string }).value === '!') {
      consume();
      if (val < 0 || !Number.isInteger(val) || val > 170) {
        throw new Error('Factorial requires a non-negative integer ≤ 170.');
      }
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of expression.');
    if (tok.type === 'num') {
      consume();
      return tok.value;
    }
    if (tok.type === 'lparen') {
      consume();
      const val = parseExpr();
      if (peek()?.type !== 'rparen') throw new Error('Missing closing parenthesis.');
      consume();
      return val;
    }
    if (tok.type === 'id') {
      consume();
      const lower = tok.value.toLowerCase();
      if (lower in CONSTANTS && peek()?.type !== 'lparen') {
        return CONSTANTS[lower];
      }
      if (peek()?.type === 'lparen') {
        consume();
        const args: number[] = [];
        if (peek()?.type !== 'rparen') {
          args.push(parseExpr());
          while (peek()?.type === 'comma') {
            consume();
            args.push(parseExpr());
          }
        }
        if (peek()?.type !== 'rparen') throw new Error(`Missing ")" after ${tok.value}(...).`);
        consume();
        if (lower in FUNCS_1 && args.length === 1) {
          return FUNCS_1[lower](args[0]);
        }
        if (lower in FUNCS_2 && args.length === 2) {
          return FUNCS_2[lower](args[0], args[1]);
        }
        if (lower === 'fact' && args.length === 1) {
          return factorial(args[0]);
        }
        throw new Error(`Unknown function "${tok.value}" or wrong argument count.`);
      }
      throw new Error(`Unknown symbol "${tok.value}".`);
    }
    throw new Error('Invalid expression syntax.');
  }

  try {
    const value = parseExpr();
    if (pos < tokens.length) throw new Error('Extra unexpected tokens at end of expression.');
    if (!Number.isFinite(value)) return { ok: false, error: 'Expression did not produce a finite number.' };
    return { ok: true, value };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid syntax.' };
  }
}
