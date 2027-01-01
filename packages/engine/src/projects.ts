import { z } from 'zod';
import type { ProjectSlug } from '@aen/shared';
import { programSchema, stageSchema } from '@aen/shared';
import { words } from './grading';
import { runProgram } from './interpreter';

const line = z.string().max(200).default('');
export const storybookData = z.object({
  hero: line, heroTrait: line, setting: line, goal: line, moral: line,
  chapters: z.array(z.object({ title: line, text: z.string().max(5000).default(''), scene: z.string().max(40).default('village') })).max(12).default([]),
});
export const logicGameData = z.object({
  character: z.string().max(40).default('lamp'),
  stageId: z.string().max(40).default('first-steps'),
  stage: stageSchema.optional(),
  workspace: z.record(z.string(), z.unknown()).default({}),
  program: programSchema.default({ main: [], functions: {} }),
  notes: z.string().max(2000).default(''),
});
export const pythonAppData = z.object({
  template: z.string().max(40).default('blank'),
  code: z.string().max(20_000).default(''),
  inputs: z.string().max(2000).default(''),
  explanation: z.string().max(3000).default(''),
  lastRunOk: z.boolean().default(false),
});
export const AGENT_TOOLS = [
  { id: 'notebook', name: 'Notebook', does: 'Writes and reads its own notes', risk: 'low' },
  { id: 'library', name: 'Library search', does: 'Looks things up in a prepared fact library', risk: 'low' },
  { id: 'calculator', name: 'Calculator', does: 'Works out sums', risk: 'low' },
  { id: 'calendar', name: 'Class calendar', does: 'Reads and suggests dates', risk: 'medium' },
  { id: 'messenger', name: 'Message sender', does: 'Drafts and sends messages to people', risk: 'high' },
  { id: 'shop', name: 'Shop', does: 'Spends money on supplies', risk: 'high' },
] as const;
export const agentData = z.object({
  goal: z.string().max(400).default(''),
  problem: z.string().max(1000).default(''),
  tools: z.array(z.enum(['notebook', 'library', 'calculator', 'calendar', 'messenger', 'shop'])).max(6).default([]),
  steps: z.array(z.object({ text: z.string().max(200).default(''), tool: z.string().max(40).default('notebook'), approval: z.boolean().default(false) })).max(10).default([]),
  rules: z.array(z.string().max(200)).max(8).default([]),
  stopAfter: z.number().int().min(1).max(20).default(10),
  review: z.string().max(2000).default(''),
});
export const projectData = { 'ai-storybook': storybookData, 'logic-game': logicGameData, 'python-app': pythonAppData, 'mini-ai-agent': agentData } as const;
export type ProjectData<K extends ProjectSlug = ProjectSlug> = z.infer<(typeof projectData)[K]>;

export interface AgentLogEntry { step: number; text: string; status: 'done' | 'waiting' | 'blocked' | 'stopped'; note: string }
/** Pretend agent run. Nothing leaves the page: every tool only writes a line in this log. */
export function runAgent(d: ProjectData<'mini-ai-agent'>, approvals: Record<number, boolean> = {}): AgentLogEntry[] {
  const log: AgentLogEntry[] = [];
  for (const [i, s] of d.steps.entries()) {
    const step = i + 1;
    if (step > d.stopAfter) { log.push({ step, text: s.text, status: 'stopped', note: `Step limit of ${d.stopAfter} reached, so the agent stopped.` }); break; }
    const tool = AGENT_TOOLS.find((t) => t.id === s.tool);
    if (!tool || !d.tools.some((t) => t === s.tool)) { log.push({ step, text: s.text, status: 'blocked', note: `The agent is not allowed to use "${tool?.name ?? s.tool}". Give permission or change the step.` }); break; }
    if (s.approval) {
      if (approvals[i] === undefined) { log.push({ step, text: s.text, status: 'waiting', note: 'Paused. A person must approve this step.' }); break; }
      if (!approvals[i]) { log.push({ step, text: s.text, status: 'stopped', note: 'A person said no, so the agent stopped.' }); break; }
    }
    log.push({ step, text: s.text, status: 'done', note: `Pretended to use ${tool.name}.${!s.approval && tool.risk === 'high' ? ' Warning: this is a high-risk tool and nobody checked it.' : ''}` });
  }
  return log;
}

/** Things still needed before a project counts as complete. Empty means ready. */
export function projectGaps(slug: ProjectSlug, raw: unknown): string[] {
  const p = projectData[slug].safeParse(raw);
  if (!p.success) return ['Some of this project could not be read. Save it again.'];
  const gaps: string[] = [];
  const need = (ok: boolean, msg: string) => { if (!ok) gaps.push(msg); };
  switch (slug) {
    case 'ai-storybook': {
      const d = p.data as ProjectData<'ai-storybook'>;
      need(!!d.hero.trim() && !!d.setting.trim() && !!d.goal.trim(), 'Choose a hero, a setting and a goal.');
      need(d.chapters.filter((c) => c.title.trim() && words(c.text) >= 20).length >= 3, 'Write at least three chapters, each with a title and 20 words or more.');
      break;
    }
    case 'logic-game': {
      const d = p.data as ProjectData<'logic-game'>;
      need(!!d.stage && runProgram(d.stage, d.program).success, 'Get your character to the goal.');
      need(words(d.notes) >= 8, 'Explain in your notes how your logic works (8 words or more).');
      break;
    }
    case 'python-app': {
      const d = p.data as ProjectData<'python-app'>;
      need(d.code.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#')).length >= 5, 'Write at least five lines of code.');
      need(d.lastRunOk, 'Run your app without errors.');
      need(words(d.explanation) >= 15, 'Explain what your app does (15 words or more).');
      break;
    }
    case 'mini-ai-agent': {
      const d = p.data as ProjectData<'mini-ai-agent'>;
      need(!!d.goal.trim() && !!d.problem.trim(), 'Describe the problem and the goal.');
      need(d.steps.filter((s) => s.text.trim()).length >= 3, 'Plan at least three steps.');
      need(d.rules.filter((r) => r.trim()).length >= 2, 'Add at least two safety rules.');
      need(d.steps.every((s) => AGENT_TOOLS.find((t) => t.id === s.tool)?.risk !== 'high' || s.approval), 'Ask for human approval on every step that sends messages or spends money.');
      const all = Object.fromEntries(d.steps.map((_, i) => [i, true]));
      need(d.steps.length > 0 && runAgent(d, all).every((l) => l.status === 'done'), 'Fix the plan so that every step can run.');
      need(words(d.review) >= 15, 'Review your agent: what worked and what could go wrong? (15 words or more)');
    }
  }
  return gaps;
}
