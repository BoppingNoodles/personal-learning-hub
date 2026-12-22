import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import type { SqlProblem } from '../types/hub';

let sqlPromise: Promise<SqlJsStatic> | null = null;

export function getSqlEngine(wasmBinary?: ArrayBuffer): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs(
      wasmBinary
        ? { wasmBinary }
        : { locateFile: () => './sql-wasm.wasm' }
    );
  }
  return sqlPromise;
}

export interface QueryResultTable {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
}

export interface SqlRunResult {
  ok: boolean;
  table: QueryResultTable | null;
  error?: string;
  durationMs: number;
}

export function execQueryOnSeed(
  SQL: SqlJsStatic,
  schemaSql: string,
  seedSql: string,
  querySql: string
): SqlRunResult {
  const start = performance.now();
  let db: Database | null = null;
  try {
    db = new SQL.Database();
    db.exec(schemaSql);
    db.exec(seedSql);
    const trimmed = querySql.trim();
    if (!trimmed) {
      return { ok: false, table: null, error: 'Write a SELECT query before running.', durationMs: 0 };
    }
    const results = db.exec(trimmed);
    const durationMs = Math.max(0, Math.round(performance.now() - start));
    if (results.length === 0) {
      return { ok: true, table: { columns: [], values: [] }, durationMs };
    }
    const last = results[results.length - 1];
    return {
      ok: true,
      table: { columns: last.columns, values: last.values },
      durationMs,
    };
  } catch (err) {
    const durationMs = Math.max(0, Math.round(performance.now() - start));
    return {
      ok: false,
      table: null,
      error: err instanceof Error ? err.message : String(err),
      durationMs,
    };
  } finally {
    db?.close();
  }
}

export function previewTableRows(
  SQL: SqlJsStatic,
  schemaSql: string,
  seedSql: string,
  tableName: string,
  limit = 6
): QueryResultTable {
  const res = execQueryOnSeed(SQL, schemaSql, seedSql, `SELECT * FROM ${tableName} LIMIT ${limit};`);
  if (!res.ok || !res.table) return { columns: [], values: [] };
  return res.table;
}

function normalizeCell(v: string | number | null | Uint8Array): string {
  if (v === null || v === undefined) return '__NULL__';
  if (typeof v === 'number') {
    if (Number.isInteger(v)) return `N:${v}`;
    return `F:${Number(v.toFixed(4))}`;
  }
  if (v instanceof Uint8Array) return `B:${v.length}`;
  return `S:${String(v).trim()}`;
}

function cellEqual(
  a: string | number | null | Uint8Array,
  b: string | number | null | Uint8Array
): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  if (typeof a === 'number' && typeof b === 'number') {
    if (Math.abs(a - b) <= 1e-3) return true;
    const scale = Math.max(1, Math.abs(b));
    return Math.abs(a - b) / scale <= 1e-3;
  }
  return normalizeCell(a) === normalizeCell(b);
}

export function compareResultTables(
  actual: QueryResultTable,
  expected: QueryResultTable,
  orderSensitive: boolean
): { match: boolean; reason?: string } {
  if (actual.columns.length !== expected.columns.length) {
    return {
      match: false,
      reason: `Expected ${expected.columns.length} column(s) (${expected.columns.join(', ')}), got ${actual.columns.length} (${actual.columns.join(', ') || 'none'}).`,
    };
  }
  if (actual.values.length !== expected.values.length) {
    return {
      match: false,
      reason: `Expected ${expected.values.length} row(s), got ${actual.values.length}.`,
    };
  }
  const sortRows = (rows: (string | number | null | Uint8Array)[][]) =>
    rows
      .slice()
      .sort((r1, r2) =>
        r1.map(normalizeCell).join('\x1f').localeCompare(r2.map(normalizeCell).join('\x1f'))
      );

  const aRows = orderSensitive ? actual.values : sortRows(actual.values);
  const eRows = orderSensitive ? expected.values : sortRows(expected.values);

  for (let i = 0; i < eRows.length; i++) {
    for (let j = 0; j < eRows[i].length; j++) {
      if (!cellEqual(aRows[i][j], eRows[i][j])) {
        return {
          match: false,
          reason: `Row ${i + 1}, column ${j + 1} (${actual.columns[j]}) differed: got "${aRows[i][j] ?? 'NULL'}", expected "${eRows[i][j] ?? 'NULL'}".`,
        };
      }
    }
  }
  return { match: true };
}

export interface SqlHiddenCaseResult {
  label: string;
  match: boolean;
  reason?: string;
  error?: string;
}

export interface SqlGradeReport {
  passed: boolean;
  visible: { ok: boolean; table: QueryResultTable | null; expected: QueryResultTable | null; error?: string; match: boolean; reason?: string };
  hidden: { match: boolean; reason?: string; error?: string };
  hiddenCases: SqlHiddenCaseResult[];
  hiddenPassed: number;
  hiddenTotal: number;
}

export function gradeSqlProblem(
  SQL: SqlJsStatic,
  problem: SqlProblem,
  studentSql: string
): SqlGradeReport {
  const hiddenSeeds: { label: string; seedSql: string }[] = [
    { label: 'Hidden case 1', seedSql: problem.hiddenSeedSql },
    ...(problem.extraHiddenSeeds ?? []).map((s, i) => ({
      label: s.label || `Hidden case ${i + 2}`,
      seedSql: s.seedSql,
    })),
  ];

  const visActual = execQueryOnSeed(SQL, problem.schemaSql, problem.seedSql, studentSql);
  const visExpected = execQueryOnSeed(SQL, problem.schemaSql, problem.seedSql, problem.solutionSql);

  if (!visActual.ok || !visActual.table) {
    return {
      passed: false,
      visible: { ok: false, table: null, expected: visExpected.table, error: visActual.error, match: false, reason: visActual.error },
      hidden: { match: false, reason: 'Skipped hidden tests due to SQL error.' },
      hiddenCases: hiddenSeeds.map((s) => ({ label: s.label, match: false, reason: 'Skipped due to SQL error.' })),
      hiddenPassed: 0,
      hiddenTotal: hiddenSeeds.length,
    };
  }
  if (!visExpected.ok || !visExpected.table) {
    return {
      passed: false,
      visible: { ok: false, table: visActual.table, expected: null, error: 'Reference solution failed.', match: false },
      hidden: { match: false, reason: 'Reference solution failed.' },
      hiddenCases: hiddenSeeds.map((s) => ({ label: s.label, match: false, reason: 'Reference solution failed.' })),
      hiddenPassed: 0,
      hiddenTotal: hiddenSeeds.length,
    };
  }

  const visCmp = compareResultTables(visActual.table, visExpected.table, problem.orderSensitive);

  const hiddenCases: SqlHiddenCaseResult[] = hiddenSeeds.map((seed) => {
    const hidActual = execQueryOnSeed(SQL, problem.schemaSql, seed.seedSql, studentSql);
    const hidExpected = execQueryOnSeed(SQL, problem.schemaSql, seed.seedSql, problem.solutionSql);
    if (!hidActual.ok || !hidActual.table || !hidExpected.table) {
      return { label: seed.label, match: false, error: hidActual.error, reason: hidActual.error ?? 'Hidden test failed.' };
    }
    const cmp = compareResultTables(hidActual.table, hidExpected.table, problem.orderSensitive);
    return { label: seed.label, match: cmp.match, reason: cmp.reason };
  });

  const hiddenPassed = hiddenCases.filter((c) => c.match).length;
  const firstFailedHidden = hiddenCases.find((c) => !c.match);
  const hidCmp = firstFailedHidden
    ? {
        match: false,
        reason: `${firstFailedHidden.label}: ${firstFailedHidden.reason ?? 'Mismatch.'}`,
        error: firstFailedHidden.error,
      }
    : { match: true };

  return {
    passed: visCmp.match && hiddenPassed === hiddenCases.length,
    visible: {
      ok: true,
      table: visActual.table,
      expected: visExpected.table,
      match: visCmp.match,
      reason: visCmp.reason,
    },
    hidden: hidCmp,
    hiddenCases,
    hiddenPassed,
    hiddenTotal: hiddenCases.length,
  };
}
