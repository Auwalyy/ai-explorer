import { spawn } from 'node:child_process';
import type { Block, Lesson, PythonTest, Quiz } from '@aen/shared';
import { ART_KEYS, isInteractive, lessonSchema, PROJECT_SLUGS, quizSchema, STAGES } from '@aen/shared';
import { countBlocks, gradeSimulation, runProgram, solveSimulation } from '@aen/engine';
import { build, type LessonSource } from './define';
import { LEVELS } from './outline';

type Issue = string;
const wordCount = (v: unknown): number =>
  typeof v === 'string' ? v.split(/\s+/).filter(Boolean).length : Array.isArray(v) ? v.reduce<number>((n, x) => n + wordCount(x), 0) : v && typeof v === 'object' ? Object.entries(v).reduce((n, [k, x]) => n + (['id', 'type', 'stage', 'src'].includes(k) ? 0 : wordCount(x)), 0) : 0;
const dupes = <T>(l: T[]) => [...new Set(l.filter((x, i) => l.indexOf(x) !== i))];

function checkQuestion(q: Block | Quiz['questions'][number], at: string, out: Issue[]) {
  if (q.type === 'multipleChoice') {
    if (!q.options.some((o) => o.id === q.answer)) out.push(`${at}: answer "${q.answer}" is not one of the options`);
    if (dupes(q.options.map((o) => o.id)).length || dupes(q.options.map((o) => o.text)).length) out.push(`${at}: duplicate options`);
  }
  if (q.type === 'matching' && (dupes(q.pairs.map((p) => p.right)).length || dupes(q.pairs.map((p) => p.left)).length)) out.push(`${at}: matching pairs must be unique on both sides`);
  if (q.type === 'ordering' && dupes(q.items).length) out.push(`${at}: ordering items must be unique`);
  if (q.type === 'dragDrop') {
    const cats = new Set(q.categories.map((c) => c.id));
    for (const i of q.items) if (!cats.has(i.category)) out.push(`${at}: item "${i.id}" has unknown category "${i.category}"`);
    for (const c of cats) if (!q.items.some((i) => i.category === c)) out.push(`${at}: category "${c}" has no items`);
    if (dupes(q.items.map((i) => i.id)).length) out.push(`${at}: duplicate item ids`);
  }
}

function checkSimulation(b: Extract<Block, { type: 'simulation' }>, at: string, out: Issue[]) {
  const s = b.setup;
  const need = (ok: boolean, m: string) => { if (!ok) out.push(`${at}: ${m}`); };
  if (s.simulation === 'pattern') for (const q of s.config.sequences) need(q.options.includes(q.answer), `pattern answer "${q.answer}" missing from options`);
  if (s.simulation === 'speech') for (const c of s.config.clips) need(s.config.words.some((w) => w.word === c.word), `clip word "${c.word}" is unknown`);
  if (s.simulation === 'data-labelling') for (const i of s.config.items) need(s.config.labels.includes(i.label), `label "${i.label}" is unknown`);
  if (s.simulation === 'agent-tools') for (const t of s.config.tasks) need(s.config.tools.some((x) => x.name === t.tool), `tool "${t.tool}" is unknown`);
  if (s.simulation === 'prompt-compare') need(s.config.best < s.config.prompts.length, 'best is out of range');
  if (s.simulation === 'image-recognition') need(s.config.templates.some((t) => t.name === s.config.target), 'target is not a template');
  if (s.simulation === 'hallucination') need(s.config.sentences.some((x) => x.invented) && s.config.sentences.some((x) => !x.invented), 'needs both true and invented sentences');
  if (out.some((x) => x.startsWith(at))) return;
  const r = solveSimulation(s);
  need(r !== null && gradeSimulation(s, r).success, `simulation "${s.simulation}" cannot be completed with these settings`);
}

/** Runs Python with input() answers supplied, then the tests. Authored code only; never learner code. */
const HARNESS = `
import sys, json, io, contextlib
job = json.load(sys.stdin)
import re
def run(code, inputs):
    it = iter(inputs)
    def fake_input(prompt=''):
        print(prompt, end='')
        try: v = next(it)
        except StopIteration: raise EOFError('The program asked for more answers than expected')
        print(v); return v
    ns = {'__name__': '__main__', 'input': fake_input}
    buf = io.StringIO()
    err = None
    with contextlib.redirect_stdout(buf):
        try: exec(compile(code, 'lesson', 'exec'), ns)
        except BaseException as e: err = type(e).__name__ + ': ' + str(e)
    return ns, buf.getvalue(), err
def check(code, t):
    if t['kind'] == 'source': return bool(re.search(t['pattern'], code, re.M)), 'pattern not found'
    ns, out, err = run(code, t.get('inputs', []))
    if err: return False, err
    if t['kind'] == 'output':
        miss = [c for c in t['contains'] if c.lower() not in out.lower()]
        return not miss, 'missing ' + repr(miss) + ' in ' + repr(out[:200])
    try:
        with contextlib.redirect_stdout(io.StringIO()): v = repr(eval(t['expression'], ns))
    except BaseException as e: return False, type(e).__name__ + ': ' + str(e)
    return v == t['equals'], v + ' != ' + t['equals']
res = []
for j in job:
    sol = [check(j['solution'], t) for t in j['tests']]
    st = [check(j['starter'], t)[0] for t in j['tests']]
    _, _, sample = run(j['solution'], j['sampleInputs'])
    res.append({'at': j['at'], 'bad': [str(i) + ': ' + m for i, (ok, m) in enumerate(sol) if not ok], 'starterPasses': all(st), 'sampleError': sample})
sys.stdout.write(json.dumps(res))
`;
interface PyJob { at: string; solution: string; starter: string; sampleInputs: string[]; tests: PythonTest[] }
function runPython(jobs: PyJob[]): Promise<{ at: string; bad: string[]; starterPasses: boolean; sampleError: string | null }[]> {
  return new Promise((resolve, reject) => {
    const p = spawn(process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3'), ['-I', '-c', HARNESS], { timeout: 50_000, env: { ...process.env, PYTHONUTF8: '1' } });
    let out = '', err = '';
    p.stdout.on('data', (d: Buffer) => (out += d)); p.stderr.on('data', (d: Buffer) => (err += d));
    p.on('error', reject);
    p.on('close', (c) => { if (c !== 0) reject(new Error(`Python check failed: ${err || 'timed out'}`)); else resolve(JSON.parse(out)); });
    p.stdin.end(JSON.stringify(jobs));
  });
}

export interface ValidateOptions { /** Only check these lesson numbers, and skip whole-course counts. */ range?: [number, number]; python?: boolean }
export async function validateCurriculum(all: LessonSource[], opts: ValidateOptions = {}): Promise<{ issues: Issue[]; stats: Record<string, number> }> {
  const out: Issue[] = [];
  const sources = opts.range ? all.filter((s) => s.number >= opts.range![0] && s.number <= opts.range![1]) : all;
  const lessons: Lesson[] = [], quizzes: Quiz[] = [];
  const jobs: PyJob[] = [];
  const seenText = new Map<string, string>();
  const stats: Record<string, number> = { lessons: 0, quizQuestions: 0, words: 0 };

  for (const src of sources) {
    const at = `Lesson ${src.number}`;
    if (src.number < 1 || src.number > 100) { out.push(`${at}: number out of range`); continue; }
    const b = build(src);
    const l = lessonSchema.safeParse(b.lesson), q = quizSchema.safeParse(b.quiz);
    for (const r of [l, q]) if (!r.success) for (const i of r.error.issues) out.push(`${at}: ${i.path.join('.')}: ${i.message}`);
    if (!l.success || !q.success) continue;
    const lesson = l.data, quiz = q.data;
    lessons.push(lesson); quizzes.push(quiz);

    const ids = lesson.blocks.map((x) => x.id);
    if (dupes(ids).length) out.push(`${at}: duplicate block ids ${dupes(ids).join(', ')}`);
    for (const o of src.optional ?? []) if (!ids.includes(o)) out.push(`${at}: optional id "${o}" does not exist`);
    for (const r of lesson.completion.requiredBlockIds) if (!isInteractive(lesson.blocks.find((x) => x.id === r)?.type ?? '')) out.push(`${at}: required block "${r}" cannot be completed`);
    const order = lesson.blocks.map((x) => STAGES.indexOf(x.stage));
    if (order.some((s, i) => i > 0 && s < order[i - 1]!)) out.push(`${at}: blocks must follow the stage order ${STAGES.join(' > ')}`);
    for (const s of STAGES) if (!lesson.blocks.some((x) => x.stage === s)) out.push(`${at}: no "${s}" block`);
    if (lesson.completion.requiredBlockIds.length < 3) out.push(`${at}: needs at least 3 required activities`);
    if (!lesson.blocks.some((x) => x.type === 'reflection')) out.push(`${at}: needs a reflection`);
    if (!lesson.blocks.some((x) => ['simulation', 'blockly', 'python', 'promptBuilder', 'dragDrop', 'ordering', 'matching'].includes(x.type))) out.push(`${at}: needs a hands-on activity`);
    if (quiz.questions.length < 3) out.push(`${at}: quiz needs at least 3 questions`);
    if (dupes(quiz.questions.map((x) => x.id)).length) out.push(`${at}: duplicate question ids`);
    const n = wordCount(lesson.blocks);
    if (n < 500) out.push(`${at}: only ${n} words of content; at least 500 needed for a 20-minute lesson`);
    stats.words! += n; stats.quizQuestions! += quiz.questions.length;

    for (const x of quiz.questions) checkQuestion(x, `${at} quiz ${x.id}`, out);
    for (const x of lesson.blocks) {
      const w = `${at} block ${x.id}`;
      stats[x.type] = (stats[x.type] ?? 0) + 1;
      checkQuestion(x, w, out);
      if (x.type === 'image' && x.src.startsWith('art:') && !(ART_KEYS as readonly string[]).includes(x.src.slice(4))) out.push(`${w}: unknown illustration ${x.src}`);
      if (x.type === 'projectTask' && !PROJECT_SLUGS.includes(x.projectSlug)) out.push(`${w}: unknown project`);
      if (x.type === 'simulation') checkSimulation(x, w, out);
      if (x.type === 'promptBuilder') {
        const used = [...x.template.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]!);
        for (const f of x.fields) { if (!used.includes(f.id)) out.push(`${w}: field "${f.id}" is not in the template`); if (!f.options.length && f.allowOwn === false) out.push(`${w}: field "${f.id}" cannot be answered`); }
        for (const u of used) if (!x.fields.some((f) => f.id === u)) out.push(`${w}: template uses unknown field "${u}"`);
      }
      if (x.type === 'blockly') {
        const r = runProgram(x.stageConfig, x.solution);
        if (!r.success) out.push(`${w}: solution fails: ${r.message}`);
        if (x.maxBlocks && countBlocks(x.solution) > x.maxBlocks) out.push(`${w}: solution uses ${countBlocks(x.solution)} blocks, more than maxBlocks`);
      }
      if (x.type === 'python') {
        for (const t of x.tests) if (t.kind === 'source') try { new RegExp(t.pattern, 'm'); } catch { out.push(`${w}: invalid pattern`); }
        jobs.push({ at: w, solution: x.solution, starter: x.starterCode, sampleInputs: x.sampleInputs, tests: x.tests });
      }
      for (const t of [x.type === 'richText' ? x.body : null, x.type === 'story' ? x.panels.map((p) => p.text).join(' ') : null, x.type === 'reflection' ? x.question : null, x.type === 'parentDiscussion' ? x.question : null]) {
        if (!t) continue;
        const prev = seenText.get(t);
        if (prev && prev !== at) out.push(`${w}: identical text already used in ${prev}`);
        seenText.set(t, at);
      }
    }
  }
  if (opts.python !== false && jobs.length) for (const r of await runPython(jobs)) {
    for (const b of r.bad) out.push(`${r.at}: solution fails test ${b}`);
    if (r.starterPasses) out.push(`${r.at}: starter code already passes every test`);
    if (r.sampleError) out.push(`${r.at}: solution errors with sampleInputs: ${r.sampleError}`);
  }

  // Answers must not sit in the same position throughout.
  const choices = [...quizzes.flatMap((q) => q.questions), ...lessons.flatMap((l) => l.blocks)].filter((q) => q.type === 'multipleChoice');
  if (choices.length >= 12) {
    const pos = choices.map((q) => q.options.findIndex((o) => o.id === q.answer));
    for (const p of new Set(pos)) if (pos.filter((x) => x === p).length / pos.length > 0.5) out.push(`More than half of all multiple-choice answers are in position ${p + 1}; vary them`);
  }
  stats.lessons = lessons.length;
  const nums = lessons.map((l) => l.number);
  if (dupes(nums).length) out.push(`Duplicate lesson numbers: ${dupes(nums).join(', ')}`);
  if (dupes(lessons.map((l) => l.slug)).length) out.push('Duplicate lesson slugs');
  if (!opts.range) {
    if (LEVELS.length !== 4) out.push('There must be exactly 4 levels');
    for (const lv of LEVELS) { const n = lessons.filter((l) => l.levelSlug === lv.slug).length; if (n !== 25) out.push(`${lv.title} has ${n} valid lessons, expected 25`); }
    if (lessons.length !== 100) out.push(`Course has ${lessons.length} valid lessons, expected 100`);
    const have = new Set(lessons.map((l) => l.id)), qs = new Set(quizzes.map((q) => q.id));
    for (const l of lessons) {
      for (const p of l.prerequisites) if (!have.has(p)) out.push(`${l.id}: prerequisite ${p} is missing`);
      if (l.quizId && !qs.has(l.quizId)) out.push(`${l.id}: quiz ${l.quizId} is missing`);
    }
  }
  return { issues: out, stats };
}

/** Checks run before a lesson edited in the admin CMS may be published. Python solutions are not run here. */
export function publishIssues(lesson: unknown, quiz: unknown): string[] {
  const out: string[] = [];
  const l = lessonSchema.safeParse(lesson);
  const q = quiz === null ? null : quizSchema.safeParse(quiz);
  for (const r of [l, q]) if (r && !r.success) for (const i of r.error.issues) out.push(`${i.path.join('.')}: ${i.message}`);
  if (!l.success || (q && !q.success)) return out;
  const ids = l.data.blocks.map((b) => b.id);
  if (dupes(ids).length) out.push(`Duplicate block ids: ${dupes(ids).join(', ')}`);
  for (const r of l.data.completion.requiredBlockIds) { const b = l.data.blocks.find((x) => x.id === r); if (!b) out.push(`Required block "${r}" does not exist`); else if (!isInteractive(b.type)) out.push(`Required block "${r}" cannot be completed`); }
  if (!l.data.completion.requiredBlockIds.length) out.push('At least one activity must be required, so that opening the lesson does not complete it');
  if (l.data.completion.quizRequired && !q) out.push('A quiz is required but there is none');
  for (const b of l.data.blocks) {
    checkQuestion(b, `Block ${b.id}`, out);
    if (b.type === 'simulation') checkSimulation(b, `Block ${b.id}`, out);
    if (b.type === 'blockly') { const r = runProgram(b.stageConfig, b.solution); if (!r.success) out.push(`Block ${b.id}: the solution does not solve the puzzle (${r.message})`); }
    if (b.type === 'python') for (const t of b.tests) if (t.kind === 'source') try { new RegExp(t.pattern, 'm'); } catch { out.push(`Block ${b.id}: invalid pattern`); }
  }
  for (const x of q?.data?.questions ?? []) checkQuestion(x, `Question ${x.id}`, out);
  return out;
}
