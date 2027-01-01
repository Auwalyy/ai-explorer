// Runs learner Python in its own thread. next.config.ts gives this file a policy that blocks every outside address.
import { loadPyodide } from '/pyodide/pyodide.mjs';

const SETUP = `
import sys, io, json, re, ast, random, builtins
for _m in ('js', 'pyodide_js', 'pyodide.http', 'pyodide.code', 'pyodide.ffi', '_pyodide', 'pyodide', 'micropip'):
    sys.modules[_m] = None

class NeedInput(BaseException): pass
class Limited(io.StringIO):
    def write(self, s):
        if self.tell() > 20000: raise RuntimeError('Your program printed too much. Is a loop running more often than you meant?')
        return super().write(s)

def _run(code, inputs, seed):
    given = iter(inputs)
    asked = []
    out = Limited()
    def ask(prompt=''):
        print(prompt, end='')
        try: v = next(given)
        except StopIteration:
            asked.append(str(prompt)); raise NeedInput()
        print(v)
        return v
    ns = {'__name__': '__main__', 'input': ask}
    err = None
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    random.seed(seed)
    try:
        exec(compile(code, 'your program', 'exec'), ns)
    except NeedInput: pass
    except SystemExit: pass
    except BaseException as e:
        line = getattr(e, 'lineno', None) if isinstance(e, SyntaxError) else None
        tb = e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == 'your program': line = tb.tb_lineno
            tb = tb.tb_next
        err = {'type': type(e).__name__, 'message': str(e.msg if isinstance(e, SyntaxError) else e), 'line': line}
    finally:
        sys.stdout, sys.stderr = old
    return ns, out.getvalue(), err, (asked[0] if asked else None)

def _job(raw):
    j = json.loads(raw)
    if j['kind'] == 'run':
        _, out, err, asked = _run(j['code'], j['inputs'], j['seed'])
        return json.dumps({'output': out, 'error': err, 'asks': asked})
    res = []
    for t in j['tests']:
        if t['kind'] == 'source':
            res.append({'ok': bool(re.search(t['pattern'], j['code'], re.M))}); continue
        ns, out, err, asked = _run(j['code'], t.get('inputs', []), j['seed'])
        if err: res.append({'ok': False, 'error': err}); continue
        if asked is not None: res.append({'ok': False, 'note': 'Your program asked for more answers than this check gives it.'}); continue
        if t['kind'] == 'output':
            res.append({'ok': all(c.lower() in out.lower() for c in t['contains']), 'output': out[-400:]}); continue
        old = sys.stdout; sys.stdout = io.StringIO()
        try: got = repr(eval(t['expression'], ns))
        except BaseException as e: got = type(e).__name__ + ': ' + str(e)
        finally: sys.stdout = old
        res.append({'ok': got == t['equals'], 'got': got[:200], 'wanted': t['equals']})
    return json.dumps({'tests': res})
`;
const ready = (async () => {
  const py = await loadPyodide({ indexURL: '/pyodide/' });
  py.runPython(SETUP);
  const job = py.globals.get('_job');
  // Nothing of value is stored in this origin's databases, and learner code has no route to them either way.
  for (const k of ['indexedDB', 'caches', 'BroadcastChannel', 'WebSocket', 'EventSource', 'XMLHttpRequest', 'fetch']) { try { Object.defineProperty(self, k, { value: undefined }); } catch { /* read-only in this browser; the policy still applies */ } }
  return job;
})();
ready.then(() => postMessage({ type: 'ready' }), (e) => postMessage({ type: 'broken', message: String(e) }));
onmessage = async (e) => {
  const job = await ready;
  postMessage({ type: 'started', id: e.data.id });
  postMessage({ type: 'result', id: e.data.id, result: JSON.parse(job(JSON.stringify(e.data))) });
};
