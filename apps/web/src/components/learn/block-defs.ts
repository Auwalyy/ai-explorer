import * as Blockly from 'blockly/core';
import * as En from 'blockly/msg/en';
import 'blockly/blocks';
import type { Condition, Program, Statement, TOOLBOX_GROUPS } from '@aen/shared';
Blockly.setLocale(En as unknown as Record<string, string>);

const TRICKS = [['star move', 'star move'], ['lamp move', 'lamp move'], ['drum move', 'drum move']];
const st = { previousStatement: null, nextStatement: null };
if (!Blockly.Blocks.aen_start) Blockly.defineBlocksWithJsonArray([
  { type: 'aen_start', message0: 'when run starts', nextStatement: null, colour: '#b87400' },
  { type: 'aen_move', message0: 'move forward', ...st, colour: '#3d4fb8' },
  { type: 'aen_left', message0: 'turn left ↺', ...st, colour: '#3d4fb8' },
  { type: 'aen_right', message0: 'turn right ↻', ...st, colour: '#3d4fb8' },
  { type: 'aen_collect', message0: 'pick up', ...st, colour: '#3d4fb8' },
  { type: 'aen_say', message0: 'say %1', args0: [{ type: 'field_input', name: 'T', text: 'Hello' }], ...st, colour: '#1b2559' },
  { type: 'aen_repeat', message0: 'repeat %1 times', args0: [{ type: 'field_number', name: 'N', value: 3, min: 0, max: 100, precision: 1 }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...st, colour: '#0b7a55' },
  { type: 'aen_repeat_var', message0: 'repeat %1 times', args0: [{ type: 'field_variable', name: 'V', variable: 'steps' }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...st, colour: '#0b7a55' },
  { type: 'aen_until', message0: 'repeat until goal', message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...st, colour: '#0b7a55' },
  ...[['aen_if', false], ['aen_ifelse', true]].map(([type, e]) => ({ type, message0: 'if %1', args0: [{ type: 'field_dropdown', name: 'C', options: [['path ahead', 'pathAhead'], ['path to the left', 'pathLeft'], ['path to the right', 'pathRight'], ['on an item', 'onItem'], ['at the goal', 'atGoal']] }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], ...(e ? { message2: 'else %1', args2: [{ type: 'input_statement', name: 'ELSE' }] } : {}), ...st, colour: '#c2255c' })),
  { type: 'aen_set', message0: 'set %1 to %2', args0: [{ type: 'field_variable', name: 'V', variable: 'steps' }, { type: 'field_number', name: 'N', value: 0, precision: 1 }], ...st, colour: '#a8512f' },
  { type: 'aen_change', message0: 'change %1 by %2', args0: [{ type: 'field_variable', name: 'V', variable: 'steps' }, { type: 'field_number', name: 'N', value: 1, precision: 1 }], ...st, colour: '#a8512f' },
  { type: 'aen_def', message0: 'function %1', args0: [{ type: 'field_dropdown', name: 'F', options: TRICKS }], message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }], colour: '#6a3d9a' },
  { type: 'aen_call', message0: 'do %1', args0: [{ type: 'field_dropdown', name: 'F', options: TRICKS }], ...st, colour: '#6a3d9a' },
]);

type Group = (typeof TOOLBOX_GROUPS)[number];
const GROUPS: Record<Group, string[]> = { movement: ['aen_move', 'aen_left', 'aen_right', 'aen_collect'], loops: ['aen_repeat', 'aen_until'], conditions: ['aen_if', 'aen_ifelse'], variables: ['aen_set', 'aen_change', 'aen_repeat_var'], functions: ['aen_def', 'aen_call'], talk: ['aen_say'] };
export const toolbox = (groups: readonly string[]) => ({ kind: 'flyoutToolbox', contents: groups.flatMap((g) => GROUPS[g as Group] ?? []).map((type) => ({ kind: 'block', type })) });

/** Turns the workspace into the plain program that both the browser and the server run. */
export function toProgram(ws: Blockly.Workspace): { program: Program; ids: Record<string, string>; loose: number } {
  const ids: Record<string, string> = {};
  const v = (b: Blockly.Block) => (b.getField('V') as Blockly.FieldVariable).getText();
  const list = (b: Blockly.Block | null, path: string): Statement[] => {
    const out: Statement[] = [];
    for (let i = 0; b; b = b.getNextBlock()) {
      if (!b.isEnabled()) continue;
      const p = `${path}.${i++}`, block = b;
      ids[p] = b.id;
      const body = (n: string, suffix = '') => list(block.getInputTargetBlock(n), p + suffix), num = Number(b.getFieldValue('N'));
      switch (b.type) {
        case 'aen_move': out.push({ op: 'move' }); break;
        case 'aen_left': out.push({ op: 'left' }); break;
        case 'aen_right': out.push({ op: 'right' }); break;
        case 'aen_collect': out.push({ op: 'collect' }); break;
        case 'aen_say': out.push({ op: 'say', text: String(b.getFieldValue('T')).slice(0, 80) }); break;
        case 'aen_repeat': out.push({ op: 'repeat', times: num, body: body('DO') }); break;
        case 'aen_repeat_var': out.push({ op: 'repeat', times: { var: v(b) }, body: body('DO') }); break;
        case 'aen_until': out.push({ op: 'untilGoal', body: body('DO') }); break;
        case 'aen_if': out.push({ op: 'if', cond: b.getFieldValue('C') as Condition, then: body('DO', 't') }); break;
        case 'aen_ifelse': out.push({ op: 'if', cond: b.getFieldValue('C') as Condition, then: body('DO', 't'), else: body('ELSE', 'e') }); break;
        case 'aen_set': out.push({ op: 'set', name: v(b), value: num }); break;
        case 'aen_change': out.push({ op: 'change', name: v(b), by: num }); break;
        case 'aen_call': out.push({ op: 'call', name: String(b.getFieldValue('F')) }); break;
        default: i--;
      }
    }
    return out;
  };
  const top = ws.getTopBlocks(true), functions: Program['functions'] = {};
  for (const b of top) if (b.type === 'aen_def') { const n = String(b.getFieldValue('F')); functions[n] ??= list(b.getInputTargetBlock('DO'), `f:${n}`); }
  return { program: { main: list(top.find((b) => b.type === 'aen_start')?.getNextBlock() ?? null, 'm'), functions }, ids, loose: top.filter((b) => b.type !== 'aen_start' && b.type !== 'aen_def').length };
}
export const START = { blocks: { languageVersion: 0, blocks: [{ type: 'aen_start', x: 24, y: 24, deletable: false }] } };
export const theme = Blockly.Theme.defineTheme('aen', { name: 'aen', base: Blockly.Themes.Zelos, fontStyle: { family: 'Gabarito Variable, sans-serif', weight: '600', size: 13 }, componentStyles: { workspaceBackgroundColour: '#f6f8fe', flyoutBackgroundColour: '#eef2fc', flyoutOpacity: 1, scrollbarColour: '#b7c3e8' } });
export { Blockly };
