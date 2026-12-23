import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SQL_PROBLEMS } from '../data/sql';
import { PYTHON_PROBLEMS } from '../data/python/problems';
import { CASE_STUDIES } from '../data/cases/cases';
import { ROADMAP_PHASES } from '../data/roadmap';
import { ALL_CONCEPTS } from '../data/curriculum';
import { execQueryOnSeed, getSqlEngine, gradeSqlProblem } from '../lib/sqlRunner';
import { countSolved, createInitialHubState } from '../lib/hubStore';

describe('SQL Interview Studio (real sql.js WASM execution)', () => {
  it('loads all 50 unique SQL problems and grades every reference solution as PASS on visible + hidden DBs', async () => {
    const wasmPath = resolve(process.cwd(), 'public/sql-wasm.wasm');
    const wasmBuf = readFileSync(wasmPath);
    const SQL = await getSqlEngine(wasmBuf.buffer.slice(wasmBuf.byteOffset, wasmBuf.byteOffset + wasmBuf.byteLength));

    expect(SQL_PROBLEMS.length).toBe(50);
    const ids = new Set(SQL_PROBLEMS.map((p) => p.id));
    expect(ids.size).toBe(50);

    for (const p of SQL_PROBLEMS) {
      const report = gradeSqlProblem(SQL, p, p.solutionSql);
      expect(report.hiddenTotal, `${p.id} should have 3 hidden DBs`).toBe(3);
      expect(report.visible.ok, `${p.id} visible failed: ${report.visible.error}`).toBe(true);
      expect(report.visible.match, `${p.id} visible mismatch: ${report.visible.reason}`).toBe(true);
      expect(report.hiddenPassed, `${p.id} hidden mismatch: ${report.hidden.reason}`).toBe(report.hiddenTotal);
      expect(report.hidden.match, `${p.id} hidden mismatch: ${report.hidden.reason}`).toBe(true);
      expect(report.passed, `${p.id} failed overall`).toBe(true);

      // Every table declared in schema must preview rows without errors
      for (const tbl of p.tables) {
        const preview = execQueryOnSeed(SQL, p.schemaSql, p.seedSql, `SELECT * FROM ${tbl.name} LIMIT 5;`);
        expect(preview.ok, `${p.id} preview ${tbl.name}: ${preview.error}`).toBe(true);
        expect(preview.table?.columns.length).toBe(tbl.columns.length);
      }

      // Wrong query must fail grading
      const bad = gradeSqlProblem(SQL, p, 'SELECT 99999 AS wrong_col;');
      expect(bad.passed, `${p.id} accepted wrong query`).toBe(false);
    }
  });
});

describe('Python, Case Studies, Roadmap & Hub State integrity', () => {
  it('ships valid unique problem, case, and roadmap IDs', () => {
    expect(PYTHON_PROBLEMS.length).toBe(50);
    expect(new Set(PYTHON_PROBLEMS.map((p) => p.id)).size).toBe(50);
    for (const p of PYTHON_PROBLEMS) {
      expect(p.tests.length, `${p.id} should have at least 2 tests`).toBeGreaterThanOrEqual(2);
    }

    expect(CASE_STUDIES.length).toBe(20);
    expect(new Set(CASE_STUDIES.map((c) => c.id)).size).toBe(20);
    for (const c of CASE_STUDIES) {
      expect(c.rubric.length).toBeGreaterThanOrEqual(3);
      expect(c.sampleAnswer.length).toBeGreaterThanOrEqual(2);
    }

    const allTaskIds = ROADMAP_PHASES.flatMap((ph) => ph.tasks.map((t) => t.id));
    expect(new Set(allTaskIds).size).toBe(allTaskIds.length);
  });

  it('maps every SQL, Python, and Case problem to exactly one curriculum concept', () => {
    const allRefs = ALL_CONCEPTS.flatMap((c) => c.items);
    const keys = allRefs.map((r) => `${r.kind}:${r.id}`);
    expect(new Set(keys).size).toBe(keys.length);

    const expectedSql = new Set(SQL_PROBLEMS.map((p) => `sql:${p.id}`));
    const expectedPy = new Set(PYTHON_PROBLEMS.map((p) => `python:${p.id}`));
    const expectedCase = new Set(CASE_STUDIES.map((c) => `case:${c.id}`));

    const gotSql = new Set(keys.filter((k) => k.startsWith('sql:')));
    const gotPy = new Set(keys.filter((k) => k.startsWith('python:')));
    const gotCase = new Set(keys.filter((k) => k.startsWith('case:')));

    expect(gotSql).toEqual(expectedSql);
    expect(gotPy).toEqual(expectedPy);
    expect(gotCase).toEqual(expectedCase);
    expect(allRefs.length).toBe(120);
  });

  it('tracks solved counts accurately in HubState', () => {
    const st = createInitialHubState();
    st.sqlSolved[SQL_PROBLEMS[0].id] = true;
    st.sqlSolved['stale-id'] = true;
    expect(countSolved(st.sqlSolved, SQL_PROBLEMS.map((p) => p.id))).toBe(1);
  });
});
