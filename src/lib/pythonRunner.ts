import type { PythonProblem } from '../types/hub';

interface PyodideInstance {
  loadPackage(packages: string | string[]): Promise<void>;
  runPythonAsync(code: string): Promise<unknown>;
  setStdout(opts: { batched: (line: string) => void }): void;
  setStderr(opts: { batched: (line: string) => void }): void;
}

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/';
let pyodidePromise: Promise<PyodideInstance> | null = null;
const loadedPackages = new Set<string>();

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (window.loadPyodide) resolve();
      else existing.addEventListener('load', () => resolve(), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load Python runtime (Pyodide) from CDN. Check your internet connection.'));
    document.head.appendChild(script);
  });
}

export async function ensurePyodide(
  needs: { pandas?: boolean; numpy?: boolean },
  onStatus?: (msg: string) => void
): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    onStatus?.('Downloading Python runtime (first run only, cached by browser)...');
    pyodidePromise = (async () => {
      await loadScript(`${PYODIDE_INDEX}pyodide.js`);
      if (!window.loadPyodide) {
        throw new Error('Pyodide loader did not initialize.');
      }
      return await window.loadPyodide({ indexURL: PYODIDE_INDEX });
    })().catch((err) => {
      pyodidePromise = null;
      throw err;
    });
  }
  const py = await pyodidePromise;
  const pkgsToLoad: string[] = [];
  if (needs.numpy && !loadedPackages.has('numpy')) pkgsToLoad.push('numpy');
  if (needs.pandas && !loadedPackages.has('pandas')) pkgsToLoad.push('pandas');
  if (pkgsToLoad.length > 0) {
    onStatus?.(`Loading ${pkgsToLoad.join(' & ')}...`);
    await py.loadPackage(pkgsToLoad);
    pkgsToLoad.forEach((p) => loadedPackages.add(p));
  }
  return py;
}

export interface PythonTestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export interface PythonRunReport {
  ok: boolean;
  stdout: string;
  error?: string;
  tests: PythonTestResult[];
  allPassed: boolean;
}

export async function runPythonCode(
  code: string,
  needs: { pandas?: boolean; numpy?: boolean },
  onStatus?: (msg: string) => void
): Promise<{ ok: boolean; stdout: string; error?: string }> {
  let py: PyodideInstance;
  try {
    py = await ensurePyodide(needs, onStatus);
  } catch (err) {
    return { ok: false, stdout: '', error: err instanceof Error ? err.message : String(err) };
  }
  const out: string[] = [];
  py.setStdout({ batched: (line) => out.push(line) });
  py.setStderr({ batched: (line) => out.push(line) });
  try {
    await py.runPythonAsync(code);
    return { ok: true, stdout: out.join('\n') };
  } catch (err) {
    return { ok: false, stdout: out.join('\n'), error: err instanceof Error ? err.message : String(err) };
  }
}

export async function gradePythonProblem(
  problem: PythonProblem,
  studentCode: string,
  onStatus?: (msg: string) => void
): Promise<PythonRunReport> {
  let py: PyodideInstance;
  try {
    py = await ensurePyodide({ pandas: problem.needsPandas, numpy: problem.needsNumpy }, onStatus);
  } catch (err) {
    return {
      ok: false,
      stdout: '',
      error: err instanceof Error ? err.message : String(err),
      tests: [],
      allPassed: false,
    };
  }

  const out: string[] = [];
  py.setStdout({ batched: (line) => out.push(line) });
  py.setStderr({ batched: (line) => out.push(line) });

  // Reset clean namespace per run by executing inside an isolated dict via Python helper
  const payload = JSON.stringify({
    code: studentCode,
    tests: problem.tests,
  });

  const harness = `
import json, traceback
_payload = json.loads(${JSON.stringify(payload)})
_ns = {}
_results = []
_compile_err = None
try:
    exec(_payload["code"], _ns)
except Exception as _e:
    _compile_err = traceback.format_exc(limit=3)
if _compile_err is None:
    for _t in _payload["tests"]:
        try:
            exec(_t["code"], _ns)
            _results.append({"name": _t["name"], "passed": True, "error": None})
        except Exception as _e:
            _results.append({"name": _t["name"], "passed": False, "error": str(_e) or type(_e).__name__})
json.dumps({"compile_err": _compile_err, "results": _results})
`;

  try {
    const raw = String(await py.runPythonAsync(harness));
    const parsed = JSON.parse(raw) as {
      compile_err: string | null;
      results: PythonTestResult[];
    };
    if (parsed.compile_err) {
      return {
        ok: false,
        stdout: out.join('\n'),
        error: parsed.compile_err,
        tests: [],
        allPassed: false,
      };
    }
    const allPassed = parsed.results.length > 0 && parsed.results.every((r) => r.passed);
    return {
      ok: true,
      stdout: out.join('\n'),
      tests: parsed.results,
      allPassed,
    };
  } catch (err) {
    return {
      ok: false,
      stdout: out.join('\n'),
      error: err instanceof Error ? err.message : String(err),
      tests: [],
      allPassed: false,
    };
  }
}
